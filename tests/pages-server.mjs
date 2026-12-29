// Serves dist/ the way GitHub Pages does: case-sensitive paths, directory indexes, 404.html, no rewrites.
import { createReadStream, readdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';

const root = join(import.meta.dirname, '../dist');
const files = new Set(readdirSync(root, { recursive: true }).map(String).filter((f) => statSync(join(root, f)).isFile()));
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4',
};
createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(1);
  if (path && !path.endsWith('/') && !files.has(path) && files.has(`${path}/index.html`)) return res.writeHead(301, { Location: `/${path}/` }).end();
  const file = files.has(path) ? path : `${path}index.html`;
  const found = (path === '' || path.endsWith('/') || files.has(path)) && files.has(file);
  const send = found ? file : '404.html';
  res.writeHead(found ? 200 : 404, { 'Content-Type': types[extname(send)] ?? 'application/octet-stream' });
  createReadStream(join(root, send)).pipe(res);
}).listen(4173);
