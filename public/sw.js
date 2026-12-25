// Cache simple : l'app marche sans réseau une fois ouverte une première fois.
const CACHE = 'boxe-v7'

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(['./', './index.html', './manifest.webmanifest', './garde-192.png'])
    // le code de l'app a été chargé avant ce cache : sans lui, la première coupure de réseau donnerait une page blanche
    const page = await (await c.match('./index.html')).text()
    await c.addAll([...page.matchAll(/(?:src|href)="(\.?\/?[^":]*assets\/[^"]+)"/g)].map(x => x[1]))
  }))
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
    }).catch(() => caches.match('./index.html', { ignoreVary: true })))
    return
  }
  // vignettes : celle du cache s'affiche tout de suite, la nouvelle la remplace pour la fois suivante
  // (leur nom ne change pas quand la vidéo est refaite)
  if (url.pathname.endsWith('.jpg')) {
    const neuve = fetch(req, { cache: 'no-cache' }).then(async r => {
      if (r.ok) await (await caches.open(CACHE)).put(req, r.clone())
      return r
    })
    e.waitUntil(neuve.catch(() => {}))
    e.respondWith(caches.match(req, { ignoreVary: true }).then(hit => hit || neuve))
    return
  }
  // fichiers (JS, CSS, polices) : cache d'abord
  e.respondWith(caches.match(req, { ignoreVary: true }).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') {
      const copy = r.clone()
      caches.open(CACHE).then(c => c.put(req, copy))
    }
    return r
  })))
})
