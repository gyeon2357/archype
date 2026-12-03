import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const link = z.object({
  label: z.string(),
  url: z.string(),
});

const artists = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/artists' }),
  schema: z.object({
    name: z.string(),
    no: z.number(),
    roles: z.array(z.string()).default([]),
    genres: z.array(z.string()).default([]),
    since: z.string().optional(),
    base: z.string().optional(),
    extra: z
      .array(z.object({ label: z.string().optional(), value: z.string().optional() }))
      .default([]),
    links: z.array(link).default([]),
    profileImage: z.string().optional(),
    profileCaption: z.string().optional(),
    gallery: z
      .array(
        z.object({
          image: z.string().optional(),
          caption: z.string().optional(),
        })
      )
      .default([]),
  }),
});

const works = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/works' }),
  schema: z.object({
    title: z.string(),
    artists: z
      .array(z.object({ artist: z.string().optional() }))
      .default([]),
    type: z.string().optional(),
    year: z.string().optional(),
    image: z.string().optional(),
    imageCaption: z.string().optional(),
  }),
});

const home = defineCollection({
  loader: glob({ pattern: 'index.md', base: './content/home' }),
  schema: z.object({
    title: z.string().optional(),
    image: z.string().optional(),
    imageCaption: z.string().optional(),
  }),
});

const contact = defineCollection({
  loader: glob({ pattern: 'index.md', base: './content/contact' }),
  schema: z.object({
    title: z.string().optional(),
  }),
});

export const collections = { artists, works, home, contact };
