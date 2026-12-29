# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro 7, Tailwind CSS 4 and shadcn/ui, published as static files on GitHub Pages.

## Users

Developers who arrive from GitHub, PyPI, search or the project docs and want to see what else Abhishek Thakur (@abhiTronix) builds and whether to use it. *Inferred:* also recruiters, collaborators and possible sponsors who want to judge the work quickly. Second audience: readers of the 2018-2019 robotics posts, who arrive from search.

## Product Purpose

A personal site that promotes his open-source projects, links to his profiles and shows what he has achieved. Success is a visitor opening a project, its docs or a profile. The blog is separate, in its own tab.

## Positioning

One person's video-processing toolchain, from decoding (DeFFcode) to capture and streaming (VidGear) to tools for AI agents (fast-mcp-gears), by someone who also built a life-sized talking humanoid.

## Operating Context

- Shares its origin with the project docs at `/vidgear/`, `/deffcode/` and `/fast-mcp-gears/`.
- READMEs and test scripts of those projects load files from this site.
- Projects shown are the repositories pinned on GitHub; stars and downloads refresh weekly.

## Capabilities and Constraints

- Static files only; no server and no forms.
- Posts ship no React. Every page must be readable before scripts load.
- Every old address must keep working.

## Brand Commitments

- Names: "AbhiTronix Verse" for the site, "abhiTronix" for the handle, "Abhishek Thakur" for the person.
- The old logo, brain icon and stock backgrounds are retired. New logo and assets, open-licensed only.
- Photos of his own work and his profile photo stay.
- Animations are smooth and really eye-catching.
- VidGear and DeFFcode have logos of their own.

## Evidence on Hand

- `src/data/github.json`: pinned projects, stars, forks, downloads. On 2026-12-29: VidGear 3,747 stars and 1,128,546 PyPI downloads; DeFFcode 223 and 336,658; Raspberry Pi toolchains 672 stars and 116,303 SourceForge downloads.
- 70 photos and 17 videos of Manav the humanoid; `src/assets/portfolio` for other projects.
- 13 posts in `src/content/blog`.
- VidGear and DeFFcode are archived on Zenodo with DOIs.
- Absent, never to be invented: testimonials, employers, awards, user counts, client names.

## Product Principles

- Projects first; everything else supports them.
- Show the work doing its job instead of describing it.
- Every number has a source.
- Fast on a phone, complete without scripts.

## Accessibility & Inclusion

WCAG 2.2 AA. Reduced-motion versions of all animation. Works from 320 px wide, by touch, mouse and keyboard.
