/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite'
// @ts-expect-error pas de types Node dans ce projet
import { cpSync, readdirSync, rmSync } from 'node:fs'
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

/**
 * Contenu de l'app Android autonome : polices dans l'APK, rien qui vienne d'Internet,
 * et sans les fichiers qui ne servent qu'au site.
 */
const androidAutonome = (): Plugin => ({
  name: 'android-autonome',
  transformIndexHtml: html => html
    .replace(/\s*<link rel="(preconnect|manifest|apple-touch-icon|icon)"[^>]*>/g, '')
    .replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/, '<link rel="stylesheet" href="./polices/polices.css" />'),
  closeBundle() {
    for (const f of ['sw.js', 'manifest.webmanifest', 'version.json', ...readdirSync('dist-android').filter((x: string) => x.startsWith('garde-'))]) rmSync('dist-android/' + f, { force: true })
    cpSync('android/autonome/polices', 'dist-android/polices', { recursive: true })
  },
})

// Espace insécable avant « : ; ! ? » » et après « « » dans tous les textes : la ponctuation ne passe jamais seule à la ligne.
// Dans le code, cet espace vaut un espace ordinaire.
const insecables = (): Plugin => ({
  name: 'espaces-insecables',
  apply: 'build',
  enforce: 'pre',
  transform(code, id) {
    if (!/\/src\/.*\.tsx?$/.test(id) || /\.test\.tsx?$/.test(id)) return
    return { code: code.replace(/(?<=\S) (?=[:;!?»])/g, '\u00a0').replace(/« /g, '«\u00a0'), map: null }
  },
})

// base relative : fonctionne sur GitHub Pages (/Boxe/) comme en local
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [insecables(), react(), versionFile(), ...(mode === 'android' ? [androidAutonome()] : [])],
  build: mode === 'android' ? { outDir: 'dist-android' } : {},
  define: { __BUILD__: JSON.stringify(BUILD) },
  test: { environment: 'jsdom' },
}))
