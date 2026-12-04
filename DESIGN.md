# Design

## World

**Garaje nocturno.** A single car under a strip light in a dark bay, with the record laid out like a service dossier. Matte blue, silver hairlines, no gloss except the car's paint. The page is a wall, not a feed.

## Palette

| Token | Value | Use |
|---|---|---|
| `--noche` | `#050b16` | page base |
| `--noche-2` | `#08111e` | alternating section |
| `--azul-mate` | `#1b3f7a` | surfaces, bars |
| `--azul-brillo` | `#4f8ad8` | accents, peak markers |
| `--plata` | `#a9b6c6` | secondary text, rules |
| `--hueso` | `#eef3f8` | primary text |
| `--linea` | `rgba(169,182,198,.18)` | hairlines |

Text contrast targets: hueso on noche ≈ 15:1; plata on noche ≈ 7:1. Accent blue only for graphics and large labels.

## Type

- Display: **Bricolage Grotesque** 200–800, self-hosted. Headings 700–800, tracking −0.03em, max 6rem.
- Body: **Instrument Sans** 400–700. Measure 65–75ch, 1.6 line-height.
- Data: **JetBrains Mono** 400–600, tabular numbers, used only for figures and provenance.

## Structure

1. Thin top bar: `KINGX92` + `PERÚ · SUDAMÉRICA`.
2. Hero: wordmark behind the 3D Dominus, one sentence, two facts, scroll cue.
3. Profile: definition list (Epic, region, since) beside a short paragraph.
4. Record: two-column ledger of six lifetime figures with dotted leaders.
5. Ranks: three rows, MMR, peak marker on a 0–1600 scale.
6. Extra modes: six compact rows.
7. Footer: provenance, model credit, unofficial notice.

## Motion

One authored moment: the car and wordmark settle in on load. Then section headings unmask as they enter, figures count once, rank bars grow once, and the hero copy parallaxes slightly. Nothing repeats per section. Everything collapses to a static frame under `prefers-reduced-motion`.

## Components

- Rules, not cards. Borders are 1px hairlines; radius 0 except the small chip.
- Ledger rows: label left, dotted leader, figure right.
- Rank bar: 2px track, peak tick, filled portion in azul-mate.
- Buttons: none beyond the scroll cue and header anchor.

## Browser surfaces

Themed selection (`azul-mate`), focus-visible outline in `azul-brillo`, dark scrollbar, tabular numerals in data, underline offset on links.

## Content rules

Spanish, present tense, no exclamation marks. Figures formatted `es-PE` (11.394). Never mention streaming, donations, or schedules.
