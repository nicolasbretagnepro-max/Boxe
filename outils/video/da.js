// Trois directions artistiques pour les vidéos de l'app
import * as THREE from 'three'
import * as S from './stage.js'

function tex(draw) {
  const c = document.createElement('canvas'); c.width = c.height = 1024
  draw(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}
const radial = (a, b, c) => tex(x => {
  const g = x.createRadialGradient(512, 512, 30, 512, 512, 512)
  g.addColorStop(0, a); g.addColorStop(0.6, b); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024)
})

export const DA = {
  // A — studio clair : mannequin blanc mat, gants sable / terracotta
  studio: {
    bg: 0xe9e5df, fog: [7, 16], exposure: 1.0,
    floor: radial('#f1eee9', '#e6e1da', '#e9e5df'),
    hemi: [0xffffff, 0xcfc8bf, 1.3], key: [0xfff6ea, 2.0], rim: [0xffffff, 0.3], fill: [0xffffff, 0.6],
    me: { skin: 0xece8e1, shorts: 0xece8e1, band: 0xd9d3ca, joint: 0xb9b2a8, joints: true, glove: 0xd8c09a, gloveR: 0xd2643c, cuff: 0xf7f4ef, shoe: 0xece8e1 },
    trail: 0xd2643c, title: { color: '#1d1b18', accent: '#d2643c' },
  },
  // B — plan technique : fond bleu nuit, sol quadrillé, mannequin gris acier, traits fins
  plan: {
    bg: 0x0f1a2b, fog: [7, 15], exposure: 1.05,
    floor: tex(x => {
      x.fillStyle = '#13213a'; x.fillRect(0, 0, 1024, 1024)
      x.strokeStyle = 'rgba(140,190,255,.16)'; x.lineWidth = 2
      for (let i = 0; i <= 1024; i += 34) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1024); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(1024, i); x.stroke() }
      const g = x.createRadialGradient(512, 512, 60, 512, 512, 512); g.addColorStop(0, 'rgba(15,26,43,0)'); g.addColorStop(1, 'rgba(15,26,43,1)'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024)
    }),
    hemi: [0xbcd4ff, 0x0b1220, 0.9], key: [0xe8f0ff, 2.1], rim: [0x5fb4ff, 1.6], fill: [0x9db4ff, 0.4],
    me: { skin: 0x9aa7b8, shorts: 0x9aa7b8, band: 0x6f7d90, joint: 0x5d6b80, joints: true, glove: 0x39c2e0, gloveR: 0xff9f2e, cuff: 0xdde6f2, shoe: 0x9aa7b8 },
    trail: 0xff9f2e, title: { color: '#eaf2ff', accent: '#ff9f2e' },
  },
  // C — manuel illustré : papier crème, rendu à plat façon dessin
  papier: {
    bg: 0xf3ead8, fog: [8, 18], exposure: 1.0, toon: true,
    floor: tex(x => {
      x.fillStyle = '#efe4cf'; x.fillRect(0, 0, 1024, 1024)
      for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(120,90,50,${Math.random() * 0.05})`; x.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2) }
    }),
    hemi: [0xffffff, 0xd9ccb2, 1.2], key: [0xffffff, 1.9], rim: [0xffffff, 0.0], fill: [0xffffff, 0.4],
    me: { skin: 0xf7f1e6, shorts: 0x2d3a4f, band: 0x2d3a4f, joint: 0xf7f1e6, joints: false, glove: 0xe8b83a, gloveR: 0xd8483a, cuff: 0xfffaf0, shoe: 0x2d3a4f },
    trail: 0xd8483a, title: { color: '#2d3a4f', accent: '#d8483a' },
  },
}

const grad = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t })()

export function applyDA(name) {
  const d = DA[name]
  S.scene.background = new THREE.Color(d.bg); S.scene.fog = new THREE.Fog(d.bg, ...d.fog)
  S.gl.toneMappingExposure = d.exposure
  S.floor.material.map = d.floor; S.floor.material.needsUpdate = true
  S.hemi.color.set(d.hemi[0]); S.hemi.groundColor.set(d.hemi[1]); S.hemi.intensity = d.hemi[2]
  for (const [l, v] of [[S.key, d.key], [S.rim, d.rim], [S.fill, d.fill]]) { l.color.set(v[0]); l.intensity = v[1] }
  const st = { ...d.me }
  if (d.toon) for (const k of ['skin', 'shorts', 'band', 'joint', 'glove', 'gloveR', 'cuff', 'shoe']) st[k] = new THREE.MeshToonMaterial({ color: d.me[k], gradientMap: grad })
  S.me.restyle(st)
  return d
}
