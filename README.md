# AbhiTronix Verse

The source of [abhitronix.github.io](https://abhitronix.github.io): open-source projects, robotics posts and a gallery by [Abhishek Thakur](https://github.com/abhiTronix).

[![Deploy site](https://github.com/abhiTronix/abhitronix.github.io/actions/workflows/deploy_site.yml/badge.svg)](https://github.com/abhiTronix/abhitronix.github.io/actions/workflows/deploy_site.yml)

Built with [Astro](https://astro.build), [Tailwind CSS](https://tailwindcss.com) and [shadcn/ui](https://ui.shadcn.com), and published as static files on GitHub Pages. The background of the home page is a [Lorenz attractor](https://en.wikipedia.org/wiki/Lorenz_system), computed live in your browser and drawn with WebGL.

## Run it

You need Node.js 22.23.4 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # checks types, then writes dist/
```

## Test it

```sh
npx playwright install chromium   # once
npm run build && npm test
```

The tests open every page on a phone and a desktop screen. They check old addresses and heading links, accessibility in both themes, widths from 320 to 1920 pixels, and use without scripts. The deploy workflow runs them first and publishes nothing if one fails.

## Change it

| To change | Edit |
|---|---|
| A post | `src/content/blog/YYYY-MM-DD-name.md`; the file name sets the address |
| Projects timeline | `src/lib/projects.ts` |
| Gallery | add `src/assets/gallery/71.webp` and a title in `src/data/gallery-images.json` |
| Menu and profile links | `src/lib/site.ts` |
| Colours and type | `src/styles/global.css` |
| Home page background | `src/scripts/attractor.ts` |

Every post needs a `scene` in its front matter: the curve drawn in its header. The choices are in `src/lib/curves.ts`.

`npm run stats` refreshes the pinned repositories, stars and download counts on the home page. The deploy workflow also does this every Monday. `node scripts/brand.mjs` redraws the logo files and the sharing picture.

## Do not move these files

The [VidGear](https://github.com/abhiTronix/vidgear) and [DeFFcode](https://github.com/abhiTronix/deffcode) projects load them from this site:

- `public/img/vidgear/orange_img.png` and `public/img/deffcode/orange_img.png`
- everything in `public/html/`

Their docs are published at `/vidgear/`, `/deffcode/` and `/fast-mcp-gears/` on the same domain, so this site must never use those paths.

## License

Code is under the [Apache License 2.0](LICENSE). Copyright 2018-2026 Abhishek Thakur.

Fonts: [Host Grotesk](https://github.com/Element-Type/HostGrotesk) and [STIX Two Text](https://github.com/stipub/stixfonts), both under the SIL Open Font License 1.1. Icons: [Lucide](https://lucide.dev), ISC License.
