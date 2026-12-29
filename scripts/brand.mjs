// Redraws the logo files, the still background and the sharing picture from the same maths as the site.
// Run `npm run build && node tests/pages-server.mjs` first: the sharing picture is a photo of the home page.
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { markPath, trace } from '../src/lib/lorenz.ts';

const out = (file) => new URL(`../public/${file}`, import.meta.url);
const stops = '<stop stop-color="#ffb347"/><stop offset="1" stop-color="#6fc3ff"/>';
const icon = ({ corner = 7, scale = 0.86, width = 2.6 } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="4" x2="28" y1="0" y2="0">${stops}</linearGradient>
<rect width="32" height="32" rx="${corner}" fill="#07080b"/>
<path transform="translate(16 16) scale(${scale}) translate(-16 -16)" d="${markPath}" fill="none" stroke="url(#g)" stroke-width="${width}" stroke-linejoin="round"/>
</svg>
`;
const png = (svg, size) => sharp(Buffer.from(svg), { density: 2400 }).resize(size).png({ compressionLevel: 9 }).toBuffer();

mkdirSync(out('pwa/icons'), { recursive: true });
writeFileSync(out('favicon.svg'), icon({ scale: 0.95 }));
writeFileSync(out('apple-touch-icon.png'), await png(icon({ corner: 0 }), 180));
writeFileSync(out('pwa/icons/192.png'), await png(icon(), 192));
writeFileSync(out('pwa/icons/512.png'), await png(icon(), 512));
writeFileSync(out('pwa/icons/maskable.png'), await png(icon({ corner: 0, scale: 0.64 }), 512));

// An .ico file is a 22-byte header in front of a PNG
const small = await png(icon({ scale: 1, width: 3 }), 32);
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(1, 4);
head.set([32, 32], 6);
head.writeUInt16LE(1, 10);
head.writeUInt16LE(32, 12);
head.writeUInt32LE(small.length, 14);
head.writeUInt32LE(22, 18);
writeFileSync(out('favicon.ico'), Buffer.concat([head, small]));

// Shown where WebGL or scripts are missing
const [c, s] = [Math.cos(-0.7), Math.sin(-0.7)];
const still = trace([1, 1, 20], 3000, 0.012)
  .slice(200)
  .map(([x, y, z]) => `${(920 + (c * x - s * y) * 16).toFixed()} ${(396 - (z - 25) * 16).toFixed()}`);
writeFileSync(
  out('lorenz.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="600" x2="1240" y1="0" y2="0">${stops}</linearGradient>
<path d="M${still.join('L')}" fill="none" stroke="url(#g)" stroke-opacity=".55" stroke-width="1.2"/>
</svg>
`,
);

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await page.goto('http://localhost:4173/');
await page.addStyleTag({
  content: 'header nav, header button, .hero a, .hero > .wrap:last-of-type { display: none !important } .site-header { border: 0 !important } .hero h1 { font-size: 72px !important } .hero .wrap { padding-bottom: 32px !important } .wrap { width: 1060px !important }',
});
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
writeFileSync(out('og.png'), await sharp(await page.screenshot()).png({ palette: true, quality: 90 }).toBuffer());
await browser.close();
