// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';
import keystatic from '@keystatic/astro';

export default defineConfig({
  site: 'https://archype.noeyg.workers.dev',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
  // Pages stay static; only Keystatic's admin and API routes run on demand.
  output: 'static',
  adapter: cloudflare({ imageService: 'passthrough' }),
  integrations: [react(), keystatic()],
});
