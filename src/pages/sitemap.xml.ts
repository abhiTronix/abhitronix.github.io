import type { APIContext } from 'astro';
import { getPosts } from '@/lib/posts';
import { site } from '@/lib/site';

// Hand-rolled because @astrojs/sitemap cannot write to /sitemap.xml, the address search engines know
export async function GET({ site: origin }: APIContext) {
  const urls = [
    ...site.nav.map(({ href }) => ({ href, lastmod: '' })),
    ...(await getPosts()).map((p) => ({ href: p.url, lastmod: `<lastmod>${p.date.toISOString().slice(0, 10)}</lastmod>` })),
  ];
  const body = urls.map(({ href, lastmod }) => `<url><loc>${new URL(href, origin)}</loc>${lastmod}</url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
