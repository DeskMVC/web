import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import { siteOrigin } from './site.config.mjs'
import { publishSiteIndexes } from './scripts/build-chat-context.mjs'

export default defineConfig({
  site: siteOrigin,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  redirects: { '/plugins/db-dynamodb': '/docs/dynamodb-with-electron' },
  integrations: [
    react(),
    {
      name: 'publish-site-indexes',
      hooks: {
        'astro:build:done': async ({ dir, logger }) => {
          const count = await publishSiteIndexes(dir)
          logger.info(`Published discovery files and chat context for ${count} pages.`)
        },
      },
    },
  ],
})
