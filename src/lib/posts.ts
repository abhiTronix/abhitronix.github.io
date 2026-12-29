import { getCollection } from 'astro:content';

/** All posts, newest first. The date comes from the file name, as in Jekyll. */
export async function getPosts() {
  const posts = (await getCollection('blog')).map((post) => ({
    ...post,
    url: `/${post.id}/`,
    date: new Date(`${post.id.slice(0, 10).replaceAll('/', '-')}T00:00:00Z`),
    minutes: Math.max(1, Math.round((post.body ?? '').replace(/<[^>]+>|\]\([^)]*\)/g, ' ').split(/\s+/).length / 220)),
  }));
  return posts.sort((a, b) => b.date.getTime() - a.date.getTime());
}

export type Post = Awaited<ReturnType<typeof getPosts>>[number];

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Same encoding as Jekyll's url_encode, so old /archive/?tag=… links still match. */
export const tagUrl = (tag: string) => `/archive/?tag=${encodeURIComponent(tag).replaceAll('%20', '+')}`;
