# Spark Gallery

15 interactive art experiments to spark your imagination through play.

Built with React, TypeScript and Canvas/WebGL. Drag, brush, tilt, feed and paint to discover what a small gesture can create.

[Explore Spark Gallery](https://play-form-dusdn.roomyclover9.chatgpt.site)

## GitHub repository

- **Name:** `spark-gallery`
- **Description:** 15 interactive art experiments to spark your imagination through play.
- **Topics:** `interactive-art`, `creative-coding`, `digital-art`, `web-experiments`, `react`, `typescript`, `canvas`, `threejs`, `vite`, `hackathon`

## Run

Use Node.js 22 or later.

```sh
npm ci
npm run dev
npm run build
```

`dist/` is the static site output. The app currently assumes a domain-root deployment; GitHub repository Pages subpaths need asset/base-path changes before hosting there. Publishing the source repository does not itself host the site.

## Controls

Drag or scroll the gallery, or use the arrow keys. The grid button changes the view. Home or Escape returns to the gallery. Each scene responds to pointer input; artwork credits are linked from the footer.

## Source history and credits

This repository starts from a new, sanitized snapshot dated 2026-12-14. It contains no previous development history, original FFF umbrella image, old restoration, deployment archives, Notion briefs, certificates, screenshots, local account metadata or hosting credentials. The standalone umbrella is an independently constructed SVG.

Concept inspiration: [Form Follows Function](https://fff.cmiscm.com/) by Jongmin Kim. This is an independent learning project, not an official or endorsed version. Original expression and third-party rights remain with their owners.

The existing Troll illustration is intentionally retained, credited and separately licensed CC BY-SA 2.0. The photograph's licence is confirmed; clearance of any underlying doll/character design is not established. Noncommercial use and eye mosaics are not automatic rights clearance. This export is technically cleaned for sharing, not a legal guarantee that every possible claim is resolved. See ASSETS.md and RELEASE-NOTES.md before publishing.

## Licence

Project code and original Rainwalker SVG: MIT (LICENSE). Other assets have the separate terms in ASSETS.md; do not describe the entire repository as exclusively MIT. Dependencies retain their own licences.

## Checks

```sh
node scripts/check-snow-marks.mjs
node scripts/check-artwork-loading.mjs
node scripts/check-rainwalker.mjs
```
