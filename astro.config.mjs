// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';
import keystatic from '@keystatic/astro';
import { remarkEmbed } from './src/lib/remarkEmbed.mjs';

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
  markdown: {
    remarkPlugins: [remarkEmbed],
  },
  vite: {
    define: {
      // Public by design: it ends up in the admin bundle either way.
      'import.meta.env.PUBLIC_KEYSTATIC_GITHUB_APP_SLUG':
        JSON.stringify('archype-keystatic'),

      // Build variables, not Worker secrets: a deploy rewrites the Worker's
      // own variables from the wrangler file, so anything set in the
      // dashboard is gone by the time a request arrives. These names are
      // referenced only by the Keystatic API route, so they land in the
      // server bundle alone, which is never served as a static asset.
      __KEYSTATIC_CLIENT_ID__: JSON.stringify(
        process.env.KEYSTATIC_GITHUB_CLIENT_ID ?? ''
      ),
      __KEYSTATIC_CLIENT_SECRET__: JSON.stringify(
        process.env.KEYSTATIC_GITHUB_CLIENT_SECRET ?? ''
      ),
      __KEYSTATIC_SECRET__: JSON.stringify(process.env.KEYSTATIC_SECRET ?? ''),
    },
  },
});
