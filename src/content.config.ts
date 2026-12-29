import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const scenes = ['eye', 'sketch', 'brain', 'jaw', 'print', 'cores', 'faces'] as const;

const blog = defineCollection({
  loader: glob({
    pattern: '*.md',
    base: './src/content/blog',
    // Keep the Jekyll URLs. Astro's default id lowercases the slug, and GitHub Pages is case sensitive.
    generateId: ({ entry }) => {
      const match = entry.match(/^(\d{4})-(\d{1,2})-(\d{1,2})-(.+)\.md$/);
      if (!match) throw new Error(`Post file name must look like 2026-01-31-my-post.md: ${entry}`);
      const [, y, m, d, slug] = match;
      return `${y}/${m.padStart(2, '0')}/${d.padStart(2, '0')}/${slug}`;
    },
  }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    description: z.string().optional(),
    scene: z.enum(scenes),
    tags: z.array(z.string()).min(1),
  }),
});

export const collections = { blog };
