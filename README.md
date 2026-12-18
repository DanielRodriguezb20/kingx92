# Kingx92

Página de perfil de **Kingx92**, jugador de Rocket League (Epic Games, Perú).
Una sola página estática con el Dominus en 3D, el récord de por vida y los rangos.

## Estructura

```
index.html            página completa
css/styles.css        estilos y animaciones
js/main.js            header, reveals, contadores, barras y carga de datos
js/scene.js           escena three.js y carga del modelo
data/stats.json       estadísticas actualizables
tools/fetch-stats.mjs trae los datos con Firecrawl
.github/workflows/stats.yml  acción diaria
assets/kingx92.glb    Dominus optimizado (meshopt + WebP, 402 KB)
assets/fonts/         Bricolage Grotesque, Instrument Sans, JetBrains Mono
```

Sin build: se abre con cualquier servidor estático.

## Ver en local

```bash
npx serve .
# o
python -m http.server 8000
```

Abre `http://localhost:3000` (o `:8000`). No lo abras con `file://`: el modelo y los módulos necesitan HTTP.

## Publicar en GitHub Pages

1. Crea el repo y sube el contenido (incluido `.nojekyll`).
2. Settings → Pages → Source: **Deploy from a branch** → `main` / `/root`.
3. La página queda en `https://<usuario>.github.io/<repo>/`.

Las rutas son relativas, así que funciona en la raíz o en un subdirectorio.

## Actualizar los datos

Los números de la página se leen de `data/stats.json` al cargar. Si el archivo
no existe o falla la petición, quedan los valores escritos en el HTML.

La GitHub Action `.github/workflows/stats.yml` corre todos los días, scrapea
Tracker Network con Firecrawl y commitea `data/stats.json` si cambió. Tracker
bloquea bots, por eso no se puede llamar desde el navegador ni con `curl`.

El scrape pide el HTML crudo con el proxy **stealth** de Firecrawl y espera a
que el perfil termine de cargar. Sin eso Tracker devuelve su CAPTCHA y todo sale
en cero. Cuesta ~1 crédito por ejecución; si el HTML no trae los totales, el
script falla sin tocar `data/stats.json`.

### Configurarla una vez

1. Crea una clave gratuita en [firecrawl.dev](https://firecrawl.dev).
2. En GitHub: Settings → Secrets and variables → Actions → **New repository secret**.
   Nombre: `FIRECRAWL_API_KEY`. Valor: tu clave.
3. Actions → **Actualizar estadísticas** → **Run workflow** para probarla.
4. Si el commit falla por permisos: Settings → Actions → General →
   Workflow permissions → **Read and write permissions**.

En local:

```bash
FIRECRAWL_API_KEY=tu_clave node tools/fetch-stats.mjs
```

### Si Tracker bloquea el scrape (CAPTCHA)

Actualización manual desde tu navegador:

1. Abre en Chrome
   https://rocketleague.tracker.network/rocket-league/profile/epic/kingx92/overview
   y espera a que carguen los números (si sale "Human Check", resuélvelo y recarga).
2. `Ctrl+S` → tipo **Página web, completa** → guarda como `kingx92.html`.
3. Desde la carpeta del proyecto:

```bash
node tools/fetch-stats.mjs C:/Users/tu_usuario/Downloads/kingx92.html
git add data/stats.json && git commit -m "chore: actualizar estadísticas" && git push
```

La página publicada se actualiza sola en ~1 minuto tras el push.

### Qué actualiza y qué no

- Sí: victorias, goles, asistencias, salvadas, MVPs, tiros; MMR actual, pico y
  temporada del pico en 2v2, 3v3 y 1v1; MMR de los modos extra; fecha del footer.
- No: los nombres de rango (“Grand Champion I · Div I”, “Rango actual”) ni el
  claim del hero. Si subes o bajas de división, edítalos a mano.
- Los totales de carrera nunca bajan: si el scrape devuelve una cifra menor, se
  ignora y queda la anterior.
- Si Cloudflare cambia y el scrape falla, la Action se marca en rojo y la página
  conserva los últimos datos buenos.

Los workflows programados se pausan tras 60 días sin actividad en el repo;
basta con ejecutar la Action a mano para reactivarla.

Los datos salen de [Tracker Network](https://rocketleague.tracker.network/rocket-league/profile/epic/kingx92/overview).

## Créditos

Modelo 3D: «Dominus – Rocket League Car» por **Jako**, licencia **CC-BY 4.0**.
https://sketchfab.com/3d-models/dominus-rocket-league-car-f592f249a65f41cd81a0e5aa3d418cb2

Rocket League y Dominus son marcas de Psyonix LLC / Epic Games. Página no oficial.
