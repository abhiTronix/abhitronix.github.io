import { expect, test } from '@playwright/test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import sharp from 'sharp';
import github from '../src/data/github.json' with { type: 'json' };
import liveAnchors from './live-anchors.json' with { type: 'json' };

test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'URL checks do not depend on the device'));

// Loaded by the VidGear and DeFFcode READMEs, docs and test scripts. Never move or delete these.
const hotlinks = [
  '/img/vidgear/orange_img.png',
  '/img/deffcode/orange_img.png',
  '/html/Big_Buck_Bunny_1080_10s_1MB.mp4',
  ...['normal.mp4', 'black.mp4', 'noise.mp4', 'cuts_black.mp4', 'one_frame.mp4', 'three_frames.mp4', 'tiny_16x16.mp4',
    'tiny_64x64.mp4', 'odd_420.mkv', 'odd_444.mp4', 'size_change.ts', 'vfr.mp4', 'rotated.mp4', 'interlaced.mp4',
    'anamorphic.mp4', 'ten_bit422.mkv', 'gray.mkv', 'anim.gif', 'corrupt.ts', 'truncated.ts', 'raw.h264',
  ].map((f) => `/html/vidstab_tests/${f}`),
];
// Docs of other repos on this domain. Newly pinned ones turn up by themselves when the numbers are refreshed.
const siblings = new Set(['vidgear', 'deffcode', 'fast-mcp-gears', 'Orthotile']);
for (const { homepageUrl } of github.pinned) {
  const dir = homepageUrl?.match(/^https:\/\/abhitronix\.github\.io\/([^/]+)/)?.[1];
  if (dir) siblings.add(dir);
}
const pages = ['/', '/about/', '/archive/', '/archive/?tag=Artificial+Intelligence', '/portfolio/', '/gallery/', '/page2/', '/2019/01/15/VC4CL-1/', '/offline.html'];
const files = ['/feed.xml', '/sitemap.xml', '/robots.txt', '/sw.js', '/pwa/manifest.json', '/google554610f2f14e1c1c.html'];

test('every address from the old site still works', async ({ request }) => {
  const bad: string[] = [];
  for (const url of [...hotlinks, ...pages, ...files, ...Object.keys(liveAnchors)]) {
    const res = await request.get(url);
    if (res.status() !== 200) bad.push(`${res.status()} ${url}`);
  }
  expect(bad).toEqual([]);
});

test('files other projects download are unchanged', async ({ request }) => {
  for (const url of hotlinks) {
    const served = await (await request.get(url)).body();
    expect(served.equals(readFileSync(`public${url}`)), url).toBe(true);
  }
});

test('old heading links still land', async ({ request }) => {
  const lost: string[] = [];
  for (const [url, ids] of Object.entries(liveAnchors)) {
    const html = await (await request.get(url)).text();
    for (const id of ids) if (!html.includes(`id="${id}"`)) lost.push(url + '#' + id);
  }
  expect(lost).toEqual([]);
});

test('no page links to a missing file, page or heading', async ({ request }) => {
  const queue = ['/', '/404.html', ...Object.keys(liveAnchors)];
  const html = new Map<string, string>();
  const broken = new Set<string>();
  while (queue.length) {
    const page = queue.pop()!;
    if (html.has(page)) continue;
    html.set(page, await (await request.get(page)).text());
    for (const [, raw] of html.get(page)!.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(raw.replaceAll('&amp;', '&'), `https://abhitronix.github.io${page}`);
      if (url.host !== 'abhitronix.github.io' || siblings.has(url.pathname.split('/')[1])) continue;
      const res = await request.get(url.pathname);
      if (res.status() !== 200) broken.add(`${page} -> ${raw}`);
      else if (res.headers()['content-type'].startsWith('text/html')) {
        if (!html.has(url.pathname)) queue.push(url.pathname);
        if (url.hash && !(await res.text()).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`)) broken.add(`${page} -> ${raw}`);
      }
    }
  }
  expect([...broken]).toEqual([]);
});

test('other repos own these paths', () => {
  for (const dir of siblings) expect(existsSync(`dist/${dir}`), dir).toBe(false);
});

test('published pictures carry no camera metadata such as GPS', async () => {
  const pictures = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(jpe?g|webp|avif)$/i.test(f));
  expect(pictures.length).toBeGreaterThan(50);
  const tagged = [];
  for (const f of pictures) if ((await sharp(`dist/${f}`).metadata()).exif) tagged.push(f);
  expect(tagged).toEqual([]);
});
