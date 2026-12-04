# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS with three.js via import map. No build step; deployable to GitHub Pages as-is. Chosen by the user after being offered Vite and Next.js (delegated: simplest path that still supports the 3D hero).

## Users

People who land on the GitHub Pages site or the repo: friends, Rocket League community members, and anyone evaluating Kingx92's record. They arrive on mobile or desktop, usually from a shared link, with no prior context beyond the name.

## Product Purpose

A one-page public profile that presents Kingx92's real Rocket League record: rank, lifetime stats, peak ratings, and extra modes. Success means a visitor understands who Kingx92 is and how good he is within seconds, without needing to read a bio.

## Positioning

It is a record, not a streamer page: no live status, no schedule, no donations. The claim is the account itself — Grand Champion in 2v2, 11,394 wins since 2019 — presented as a technical dossier with the Dominus as the only ornament.

## Operating Context

Hosted as a static repository on GitHub Pages. Data is read from Tracker Network's public profile for `epic/kingx92` on 3 December 2026 and updated manually when it changes. The 3D model is a CC-BY fan model stored in the repo with attribution.

## Capabilities and Constraints

- Single page, Spanish, no backend, no forms, no analytics.
- Sections: hero with 3D Dominus, profile, lifetime record, ranks and peaks, extra modes, footer/data provenance.
- No social links, no photo, no live/stream sections (explicitly excluded by the user).
- 3D model requires MeshoptDecoder; 402 KB; must degrade gracefully without WebGL.
- Motion must respect `prefers-reduced-motion`.
- Name: Kingx92. Country: Peru, South America. Playing since 2019.

## Brand Commitments

- Name `KINGX92` used as the wordmark.
- Matte blue palette derived from the Dominus paint; chrome/silver as the only metal.
- No Twitch purple or Kick green.
- Tone: direct, factual, no hype.

## Evidence on Hand

Real Tracker Network data (3 Dec 2026): 11,394 wins; 31,002 goals; 13,109 assists; 21,918 saves; 4,949 MVPs; 67,914 shots; 2v2 1,447 MMR (peak 1,521); 3v3 1,296 (peak 1,314); 1v1 943 (peak 943); extra-mode ranks. Model `assets/kingx92.glb` by Jako, CC-BY 4.0. No photo, no social accounts, no testimonials. Do not invent any.

## Product Principles

1. The numbers are the personality; do not pad them with adjectives.
2. Only publish facts that can be traced to Tracker Network or the model's license.
3. One focal object (the Dominus) and one reading path, top to bottom.
4. Motion clarifies sequence, never delays reading.
5. If a feature would require a streamer persona, leave it out.

## Accessibility & Inclusion

Semantic landmarks, skip link, visible keyboard focus, AA contrast, text alternatives for the canvas, and a reduced-motion path that still shows the car.
