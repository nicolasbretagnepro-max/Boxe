/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Numéro de version = date de construction. Il est écrit dans version.json pour que l'app
// installée sache qu'une nouvelle version est en ligne.
const BUILD = new Date().toISOString().slice(0, 16).replace('T', ' ')

const versionFile = (): Plugin => ({
  name: 'version-file',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ v: BUILD }) })
  },
})

// base relative : fonctionne sur GitHub Pages (/Boxe/) comme en local
export default defineConfig({
  base: './',
  plugins: [react(), versionFile()],
  define: { __BUILD__: JSON.stringify(BUILD) },
  test: { environment: 'jsdom' },
})
