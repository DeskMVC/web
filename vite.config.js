import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'publish-license',
      generateBundle() {
        const source = readFileSync(new URL('LICENSE', import.meta.url))
        this.emitFile({ type: 'asset', fileName: 'LICENSE', source })
      },
    },
  ],
})
