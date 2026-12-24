import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(), {
    name: 'hub-release',
    generateBundle() {
      const sha = process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA
      if (sha && /^[a-f0-9]{40}$/.test(sha)) {
        this.emitFile({ type: 'asset', fileName: 'release.txt', source: sha })
      }
    },
  }],
  // Keep asset URLs relative so the build can live under a GitHub Pages project path.
  base: './',
})
