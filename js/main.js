import { initScene } from "./scene.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = new Intl.NumberFormat("de-DE");

/* Bar solid after the hero starts scrolling */
const bar = document.querySelector("[data-bar]");
const onScroll = () => bar.classList.toggle("is-solid", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Reveals */
const reveals = document.querySelectorAll("[data-reveal]");
if (reduce || !("IntersectionObserver" in window)) {
  reveals.forEach((el) => el.classList.add("is-in"));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
  );
  reveals.forEach((el) => io.observe(el));
}

/* Counters */
function countUp(el) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target)) return;
  if (reduce) {
    el.textContent = fmt.format(target);
    return;
  }
  const duration = 1100;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt.format(Math.round(target * eased));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const counters = document.querySelectorAll("[data-count]");
if ("IntersectionObserver" in window) {
  const co = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        countUp(entry.target);
        co.unobserve(entry.target);
      }
    },
    { threshold: 0.6 }
  );
  counters.forEach((el) => co.observe(el));
} else {
  counters.forEach((el) => (el.textContent = fmt.format(Number(el.dataset.count))));
}

/* Rank bars */
const ranks = document.querySelectorAll(".rank");
const fill = (rank) => {
  const value = Number(rank.style.getPropertyValue("--mmr"));
  const scale = Number(rank.style.getPropertyValue("--max")) || 1600;
  rank.querySelector(".rank__fill").style.width = `${(value / scale) * 100}%`;
};

if (reduce) {
  ranks.forEach(fill);
} else if ("IntersectionObserver" in window) {
  const ro = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        fill(entry.target);
        ro.unobserve(entry.target);
      }
    },
    { threshold: 0.5 }
  );
  ranks.forEach((el) => ro.observe(el));
} else {
  ranks.forEach(fill);
}

/* Stats externos (los escribe la GitHub Action) */
const applyStats = (stats) => {
  for (const [key, value] of Object.entries(stats.career || {})) {
    if (!Number.isFinite(value)) continue;
    document.querySelectorAll(`[data-stat="${key}"]`).forEach((el) => {
      el.dataset.count = value;
      el.textContent = fmt.format(value);
    });
  }

  for (const [mode, rank] of Object.entries(stats.ranks || {})) {
    const el = document.querySelector(`.rank[data-rank="${mode}"]`);
    if (!el || !rank) continue;

    if (Number.isFinite(rank.mmr)) {
      el.style.setProperty("--mmr", rank.mmr);
      const num = el.querySelector(".rank__mmr");
      num.dataset.count = rank.mmr;
      num.textContent = fmt.format(rank.mmr);
      if (el.querySelector(".rank__fill").style.width) fill(el);
    }

    if (Number.isFinite(rank.peak)) {
      el.style.setProperty("--peak", rank.peak);
      el.querySelector("[data-peak]").textContent = fmt.format(rank.peak);
    }

    if (Number.isFinite(rank.peakSeason)) {
      el.querySelector("[data-peak-season]").textContent = `Temporada ${rank.peakSeason}`;
    }
  }

  for (const [mode, mmr] of Object.entries(stats.modes || {})) {
    if (!Number.isFinite(mmr)) continue;
    const el = document.querySelector(`[data-mode="${mode}"] .mode__mmr`);
    if (el) el.textContent = fmt.format(mmr);
  }

  const date = new Date(stats.updated);
  const dateEl = document.querySelector("[data-stats-date]");
  if (dateEl && !Number.isNaN(date.getTime())) {
    dateEl.textContent = new Intl.DateTimeFormat("es-PE", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date).replace(/\./g, "");
  }
};

fetch("data/stats.json", { cache: "no-cache" })
  .then((res) => (res.ok ? res.json() : null))
  .then((stats) => {
    if (stats) applyStats(stats);
  })
  .catch(() => {});

/* 3D */
const canvas = document.getElementById("scene");
const sceneHost = document.querySelector("[data-scene]");
if (canvas && sceneHost) initScene(canvas, sceneHost, { reduce });
