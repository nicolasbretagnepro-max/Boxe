// Cache simple : l'app marche sans réseau une fois ouverte une première fois.
const CACHE = 'boxe-v3'

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.webmanifest', './icon.svg'])))
  self.skipWaiting()
})

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))))
  self.clients.claim()
})

self.addEventListener('fetch', e => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  const sameOrigin = url.origin === location.origin
  const fonts = url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com')
  if (!sameOrigin && !fonts) return
  // le numéro de version doit toujours venir du réseau
  if (url.pathname.endsWith('/version.json')) return
  // vidéos : lecture directe depuis le réseau (pas de cache, lecture par morceaux)
  if (url.pathname.endsWith('.mp4')) return

  // pages : réseau d'abord (mises à jour), cache si hors ligne
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => {
      const copy = r.clone()
      caches.open(CACHE).then(c => c.put('./index.html', copy))
      return r
    }).catch(() => caches.match('./index.html')))
    return
  }
  // fichiers (JS, CSS, polices) : cache d'abord
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') {
      const copy = r.clone()
      caches.open(CACHE).then(c => c.put(req, copy))
    }
    return r
  })))
})
