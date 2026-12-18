import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Four pages in one build: the home page, /naughtylist, /disclosed-alternatives and the originator subdomain.
// vercel.json maps each path (and the originator subdomain) to its page.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        naughtyList: resolve(import.meta.dirname, 'naughtylist/index.html'),
        disclosedAlternatives: resolve(import.meta.dirname, 'disclosed-alternatives/index.html'),
        originator: resolve(import.meta.dirname, 'originator/index.html'),
      },
    },
  },
})
