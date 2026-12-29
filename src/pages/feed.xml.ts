import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '@/lib/posts';
import { site } from '@/lib/site';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: site.title,
    description: site.description,
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description ?? post.data.subtitle,
      link: post.url,
      pubDate: post.date,
      categories: post.data.tags,
      // Rendered at build time from our own Markdown; feed readers need absolute URLs
      content: post.rendered?.html.replaceAll(/(src|href)="\/(?!\/)/g, `$1="${context.site}`),
    })),
  });
}
