import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'github-pages-files',
      generateBundle() {
        for (const fileName of ['CNAME', '.nojekyll', 'LICENSE']) {
          const source = readFileSync(new URL(fileName, import.meta.url))
          this.emitFile({ type: 'asset', fileName, source })
        }
      },
    },
  ],
})
