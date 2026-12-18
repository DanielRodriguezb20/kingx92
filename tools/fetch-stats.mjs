// Trae las estadísticas de Tracker Network con Firecrawl y actualiza data/stats.json.
// Lo ejecuta .github/workflows/stats.yml; también se puede correr a mano:
//   FIRECRAWL_API_KEY=... node tools/fetch-stats.mjs
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PROFILE_URL =
  "https://rocketleague.tracker.network/rocket-league/profile/epic/kingx92/overview";
const OUTPUT = join(dirname(fileURLToPath(import.meta.url)), "..", "data", "stats.json");
const API_KEY = process.env.FIRECRAWL_API_KEY;
const CAREER = { Wins: "wins", Goals: "goals", Assists: "assists", Saves: "saves", MVPs: "mvps", Shots: "shots" };
const RANKS = {
  "Ranked Duel 1v1": "1v1",
  "Ranked Doubles 2v2": "2v2",
  "Ranked Standard 3v3": "3v3",
};
const MODES = {
  Heatseeker: "heatseeker",
  Hoops: "hoops",
  Rumble: "rumble",
  "Ranked 4v4 Quads": "quads",
  Snowday: "snowday",
  Dropshot: "dropshot",
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const num = (value) => Number(String(value ?? "").replace(/[^\d]/g, ""));

const clean = (html) =>
  html.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

async function scrape() {
  if (!API_KEY) {
    throw new Error(
      "Falta FIRECRAWL_API_KEY. Crea una clave en https://firecrawl.dev y guárdala como secreto del repo."
    );
  }

  const res = await fetch("https://api.firecrawl.dev/v2/scrape", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      url: PROFILE_URL,
      // Tracker pide un CAPTCHA a los bots: hace falta el proxy stealth
      // y darle tiempo a que termine de compilar el perfil.
      formats: ["rawHtml"],
      onlyMainContent: false,
      maxAge: 0,
      proxy: "stealth",
      waitFor: 30000,
      timeout: 120000,
      actions: [
        { type: "wait", milliseconds: 8000 },
        { type: "scroll", direction: "down" },
        { type: "wait", milliseconds: 4000 },
        { type: "scroll", direction: "down" },
        { type: "wait", milliseconds: 4000 },
      ],
    }),
  });

  const body = await res.json().catch(() => null);

  if (!res.ok || body?.success === false) {
    const message = body?.error || `HTTP ${res.status}`;
    const error = new Error(message);
    if ([401, 402, 403].includes(res.status)) error.fatal = true;
    throw error;
  }

  const html = body?.data?.rawHtml || body?.data?.html;
  if (!html || typeof html !== "string") throw new Error("Firecrawl no devolvió HTML.");
  return { html, credits: body?.data?.metadata?.creditsUsed };
}

// La página a veces responde a medio cargar: reintenta hasta tener los datos.
async function fetchStats() {
  let last = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const { html, credits } = await scrape();
      const career = parseCareer(html);
      const playlists = parsePlaylists(html);
      console.log(`Intento ${attempt}: ${html.length} caracteres, ${credits ?? "?"} créditos.`);

      if (career.wins && playlists.ranks["2v2"]?.mmr) {
        return { career, ...playlists };
      }
      last = clean(html).slice(0, 200);
      console.warn("El HTML vino sin datos (CAPTCHA o carga a medias).");
    } catch (error) {
      if (error.fatal) throw error;
      last = error.message;
      console.warn(`Intento ${attempt} fallido: ${error.message}`);
    }
    if (attempt < 3) await sleep(20000);
  }
  throw new Error(`No se pudo leer el perfil tras 3 intentos. Último resultado: ${last}`);
}

function parseCareer(html) {
  const start = html.indexOf("Lifetime </h3>");
  if (start < 0) return {};

  const section = html.slice(start, html.indexOf("</section>", start));
  const cells = [...section.matchAll(/class="truncate">([^<]+?)\s*(?:<!---->)?<\/span>/g)].map(
    (match) => match[1].trim()
  );

  const career = {};
  // Van en pares: nombre, valor, nombre, valor…
  for (let i = 0; i < cells.length - 1; i += 2) {
    const key = CAREER[cells[i]];
    const value = num(cells[i + 1]);
    if (key && value > 0) career[key] = value;
  }
  return career;
}

function parsePlaylists(html) {
  const ranks = {};
  const modes = {};
  const peakSeasons = {};

  const rows = html
    .split("<tr ")
    .slice(1)
    .map((row) => row.slice(0, row.indexOf("</tr>")))
    .filter((row) => row.includes('class="row'));

  for (const row of rows) {
    const name = (row.match(/<span class="truncate">([^<]+)<\/span>/) || [])[1]?.trim();
    const values = [...row.matchAll(/<span[^>]*class="truncate">([\d,]+)\s*<!----><\/span>/g)].map(
      (match) => num(match[1])
    );
    const [current, peak] = values;

    if (RANKS[name]) {
      ranks[RANKS[name]] = { mmr: current, peak };
    } else if (MODES[name]) {
      modes[MODES[name]] = current;
    }
  }

  // La tarjeta "All-Time Best" es la única que trae la temporada del pico.
  const cardStart = html.indexOf("All-Time Best");
  if (cardStart >= 0) {
    for (const block of html.slice(cardStart).split(/<h4[^>]*>/).slice(1)) {
      const name = block.slice(0, block.indexOf("</h4>")).trim();
      const mode = RANKS[name];
      if (!mode) continue;

      const best = block.slice(block.indexOf('caption">All-Time Best'));
      const peak = num((best.match(/<span[^>]*class="">([\d,]+)\s*<!---->/) || [])[1]);
      const season = num((best.match(/Season (\d+)/) || [])[1]);
      if (peak && season) peakSeasons[mode] = { peak, season };
    }
  }

  return { ranks, modes, peakSeasons };
}

function merge(previous, { career, ranks, modes, peakSeasons }) {
  const next = structuredClone(previous);
  let changed = false;

  for (const key of Object.values(CAREER)) {
    const value = career[key];
    if (!value) continue;
    if (value < (previous.career?.[key] ?? 0)) {
      console.warn(`Ignoro ${key}=${value}: es menor que el total guardado.`);
      continue;
    }
    if (next.career[key] !== value) {
      next.career[key] = value;
      changed = true;
    }
  }

  for (const [mode, data] of Object.entries(ranks)) {
    if (!data.mmr || data.mmr > 3000) continue;
    const saved = (next.ranks[mode] ??= {});
    if (saved.mmr !== data.mmr) {
      saved.mmr = data.mmr;
      changed = true;
    }

    const best = peakSeasons[mode];
    if (best && best.peak > (saved.peak ?? 0) && best.peak <= 3000) {
      saved.peak = best.peak;
      saved.peakSeason = best.season;
      changed = true;
    } else if (data.peak > (saved.peak ?? 0) && data.peak <= 3000) {
      saved.peak = data.peak;
      changed = true;
    }
  }

  for (const [mode, mmr] of Object.entries(modes)) {
    if (!mmr || mmr > 3000) continue;
    if (next.modes[mode] !== mmr) {
      next.modes[mode] = mmr;
      changed = true;
    }
  }

  return { next, changed };
}

const localFile = process.argv[2];
const previous = JSON.parse(await readFile(OUTPUT, "utf8"));
let parsed;
try {
  if (localFile) {
    // Uso: node tools/fetch-stats.mjs kingx92.html
    // (página del perfil guardada desde el navegador con Ctrl+S)
    const html = await readFile(localFile, "utf8");
    const career = parseCareer(html);
    const playlists = parsePlaylists(html);
    if (!career.wins || !playlists.ranks["2v2"]?.mmr) {
      throw new Error("El archivo no trae los datos del perfil (¿se guardó antes de que cargara?).");
    }
    parsed = { career, ...playlists };
  } else {
    parsed = await fetchStats();
  }
} catch (error) {
  console.error(`No se pudieron traer las estadísticas: ${error.message}`);
  process.exit(1);
}

const { next, changed } = merge(previous, parsed);
if (!changed) {
  console.log("Sin cambios: data/stats.json queda igual.");
  process.exit(0);
}

next.updated = new Date().toISOString();
await writeFile(OUTPUT, `${JSON.stringify(next, null, 2)}\n`, "utf8");
console.log(`data/stats.json actualizado (${next.updated}).`);
