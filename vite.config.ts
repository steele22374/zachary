import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Keep asset URLs relative so the build can live under a GitHub Pages project path.
  base: './',
})
