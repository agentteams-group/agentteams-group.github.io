import { cpSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import { legacyDocs } from './src/lib/legacy-docs.mjs';
import sitemap from '@astrojs/sitemap';

// Older clients still request the squad catalog and its files under /skills/.
const legacySquads = {
  name: 'legacy-squads',
  hooks: {
    'astro:server:setup'({ server }) {
      server.middlewares.use((req, _res, next) => {
        req.url = req.url?.replace(/^\/skills\//, '/examples/');
        next();
      });
    },
    'astro:build:done'({ dir }) {
      cpSync('public/examples', new URL('skills/', dir), { recursive: true });
    },
  },
};

export default defineConfig({
  site: 'https://agentteams.cloud',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [legacySquads, sitemap({ filter: (page) => !page.endsWith('/404/') && !(new URL(page).pathname in legacyDocs) })],
});
