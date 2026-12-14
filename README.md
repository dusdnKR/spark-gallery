<div align="center">

# Spark Gallery

**15 interactive art experiments to spark your imagination through play**

*Created for the Codex Community Hackathon*

**[Open Spark Gallery — live interactive demo](https://play-form-dusdn.roomyclover9.chatgpt.site)**

[![Demo](https://img.shields.io/badge/Demo-Spark%20Gallery-0A66C2?style=flat-square)](https://play-form-dusdn.roomyclover9.chatgpt.site)&nbsp;
![Hackathon](https://img.shields.io/badge/Codex-Community%20Hackathon-412991?style=flat-square)&nbsp;
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)&nbsp;
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)&nbsp;
[![License](https://img.shields.io/badge/Code%20license-MIT-green?style=flat-square)](LICENSE)

</div>

<table align="center">
<tr><td>

https://github.com/user-attachments/assets/9a265c59-527a-4591-be0f-2074d7bdd31b

</td></tr>
</table>

---

## Overview

Digital art invites more than a passing glance. A small gesture can change a scene: a brush through hair, a ripple across a pond, or a trail drawn through snow.

**Spark Gallery** is a browser-based collection of 15 playable art experiments built for the Codex Community Hackathon. React and TypeScript organize the gallery, while Canvas 2D and Three.js animate scenes that respond to pointer input. Each scene loads when opened; no account, backend, or API key is required.

## Features

- A circular gallery with drag, scroll, and arrow-key navigation, plus a grid view.
- Painting, particles, reflections, shadows, and playful physics across 15 scenes.
- Direct links to individual scenes through hash routes, such as `/#/waterlilies`.
- In-app artwork credits and separate licensing records for external assets.

<table width="100%">
<thead>
<tr><th>Experiment</th><th width="10000">Interaction</th></tr>
</thead>
<tbody>
<tr><td>A&nbsp;little&nbsp;breeze</td><td>Move through an almond blossom scene.</td></tr>
<tr><td>Good&nbsp;hair&nbsp;day</td><td>Brush the character&#x27;s hair and change its outfit color.</td></tr>
<tr><td>After&nbsp;dark</td><td>Mix and launch fireworks.</td></tr>
<tr><td>A&nbsp;winter&nbsp;pause</td><td>Leave marks in the snow.</td></tr>
<tr><td>Leave&nbsp;a&nbsp;trace</td><td>Draw on a foggy mirror.</td></tr>
<tr><td>Same,&nbsp;but&nbsp;different</td><td>Interact with a Three.js lava scene.</td></tr>
<tr><td>Make&nbsp;some&nbsp;room</td><td>Move through a crowd.</td></tr>
<tr><td>A&nbsp;chance&nbsp;of&nbsp;colour</td><td>Pour colored paint over an umbrella.</td></tr>
<tr><td>Venus,&nbsp;Water&nbsp;&amp;&nbsp;Oil</td><td>Tilt a vessel containing a painted Venus.</td></tr>
<tr><td>Bremen&nbsp;Shadow&nbsp;Play</td><td>Arrange figures in a shadow scene.</td></tr>
<tr><td>Impossible&nbsp;Stairs</td><td>Explore a Penrose staircase animation.</td></tr>
<tr><td>Goldfish&nbsp;Bowl</td><td>Feed swimming goldfish.</td></tr>
<tr><td>Four&nbsp;Hourglasses</td><td>Flip hourglasses and watch the sand fall.</td></tr>
<tr><td>Crumpled&nbsp;Paper</td><td>Hold to crumple and throw a sheet of paper.</td></tr>
<tr><td>Water&nbsp;Lilies</td><td>Move lilies across a painted pond.</td></tr>
</tbody>
</table>

## Repository layout

```text
spark-gallery/
├── src/                    # Application source
│   ├── App.tsx             # Gallery navigation and scene routes
│   ├── scenes/             # Fifteen interactive art scenes
│   ├── components/         # Icons and artwork loading states
│   ├── lib/                # Shared canvas helpers
│   ├── design/             # Design tokens
│   └── gallery.css         # Gallery and scene styles
├── public/                 # Static artwork and browser credits
├── scripts/                # Scene and artwork regression checks
├── .github/workflows/      # Build and regression checks
├── ASSETS.md               # Asset provenance and license terms
├── asset-manifest.json     # Artwork integrity hashes
└── vite.config.ts          # Development and production build settings
```

## Getting started

### Installation

Use Node.js 22.12 or later. Run the following commands from the repository root:

```bash
npm ci
```

### Development

```bash
npm run dev
```

Open the local URL printed by Vite. Drag or scroll to browse, use the arrow keys to rotate the gallery, or select the grid button to see all scenes. Select an artwork to open it; the home button or Escape returns to the gallery.

### Production build

```bash
npm run build
npm run preview
```

The build writes the static site to `dist/`. Deploy its contents at a domain root. GitHub Pages project subpaths require changes to both Vite's base path and the root-relative asset and credits URLs. The demo linked above is hosted separately from this repository.

### Checks

```bash
npm test
```

The checks cover snow-mark rendering, delayed artwork loading and unmount behavior, and the umbrella's collision silhouette. GitHub Actions runs these checks and the TypeScript/Vite build on pushes and pull requests.

## Acknowledgment

Concept inspiration: [Form Follows Function](https://fff.cmiscm.com/) by Jongmin Kim. Spark Gallery is an independent learning project and is not affiliated with or endorsed by the original creator.

The Troll illustration adapts *Wall of Trolls* by Phil! Gold under CC BY-SA 2.0. Painting fragments, generated layers, and the externally loaded Pretendard font are documented in [asset provenance and license terms](ASSETS.md). No third-party source files are vendored.

## License

Project-authored code, the original umbrella SVG, and project-held rights in generated layers are available under [MIT](LICENSE). The Troll illustration uses CC BY-SA 2.0; painting reproductions, the external font, and dependencies have separate terms and rights notes in [ASSETS.md](ASSETS.md).
