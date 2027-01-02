<div align="center">

[![AbhiTronix Verse: open-source tools for machines that see](public/og.png)](https://abhitronix.github.io)

# AbhiTronix Verse

Projects, robotics posts and a gallery by [Abhishek Thakur](https://github.com/abhiTronix), creator of [VidGear](https://github.com/abhiTronix/vidgear) and [DeFFcode](https://github.com/abhiTronix/deffcode).

[![Deploy site](https://github.com/abhiTronix/abhitronix.github.io/actions/workflows/deploy_site.yml/badge.svg)](https://github.com/abhiTronix/abhitronix.github.io/actions/workflows/deploy_site.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)

**[Visit the site](https://abhitronix.github.io)**

</div>

## What is on it

- **Home:** pinned GitHub projects, download numbers and recent posts, over a [Lorenz attractor](https://en.wikipedia.org/wiki/Lorenz_system) that your browser computes live.
- **Blog:** how a life-sized talking humanoid head was built, from the eyes to the jaw. Each post opens with a curve drawn from its own equation.
- **Projects:** a timeline since 2017.
- **Gallery:** 70 photos of the build and 31 videos of robots, drones and vision projects.
- **Profile:** work, skills, education and awards.

It works on phones and desktops, in dark and light, by keyboard, with reduced motion and without scripts.

## Run it

You need Node.js 22.23.4 or newer.

```sh
git clone https://github.com/abhiTronix/abhitronix.github.io.git
cd abhitronix.github.io
npm install
npm run dev
```

Then open http://localhost:4321.

| Command | What it does |
|---|---|
| `npm run dev` | Starts a local server that reloads as you edit |
| `npm run build` | Checks types and writes the site to `dist/` |
| `npm test` | Tests the built site in a real browser |
| `npm run stats` | Refreshes pinned repositories, stars and downloads; needs a signed-in `gh` or `GITHUB_TOKEN` |

## Edit it

| To change | Edit |
|---|---|
| Posts | `src/content/blog/YYYY-MM-DD-name.md` |
| About page | `src/content/about.md` |
| Profile page | `src/pages/profile.astro` |
| Projects timeline | `src/lib/projects.ts` |
| Gallery | Add `src/assets/gallery/71.webp` and its title in `src/data/gallery-images.json` |
| Menu and profile links | `src/lib/site.ts` |
| Colours, type and spacing | `src/styles/global.css` |

A post's file name sets its address: `2026-01-31-my-post.md` becomes `/2026/01/31/my-post/`. It starts like this:

```yaml
---
title: "My post"
subtitle: "One line about it"
scene: eye # curve in the header: eye, sketch, brain, jaw, print or faces
tags:
  - Humanoid
---
```

Remove location data from photos before you add them. A test fails if any picture still carries camera metadata.

## Test and deploy

```sh
npx playwright install chromium # first time only
npm run build && npm test
```

The tests open every page on a phone and a desktop screen. They check old addresses and heading links, accessibility in both themes, widths from 320 to 1920 pixels, the animation controls, the gallery and use without scripts.

Every push to `master` builds the site, runs the tests, and publishes to GitHub Pages only if they all pass. The same run happens every day to refresh the pinned projects and download counts. Star counts also update in the browser on every visit. Pull requests are tested but not published.

<!--
## Files other projects depend on

VidGear and DeFFcode load these from this site, so never move, rename or delete them:

- `public/img/vidgear/orange_img.png`
- `public/img/deffcode/orange_img.png`
- everything in `public/html/`

The docs of four projects share this domain at `/vidgear/`, `/deffcode/`, `/fast-mcp-gears/` and `/Orthotile/`. Do not add pages at those addresses.
-->

## Built with

[Astro](https://astro.build), [Tailwind CSS](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com) and WebGL. Fonts are [Host Grotesk](https://github.com/Element-Type/HostGrotesk) and [STIX Two Text](https://github.com/stipub/stixfonts), both under the SIL Open Font License 1.1. Icons are from [Lucide](https://lucide.dev), under the ISC License.

## License

[Apache License 2.0](LICENSE). Copyright 2018-2026 Abhishek Thakur.
