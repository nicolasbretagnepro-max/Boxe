// Directions artistiques soignées (v2)
import * as THREE from 'three'
import * as S from './stage.js'

function tex(draw) {
  const c = document.createElement('canvas'); c.width = c.height = 1024
  draw(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}
const pool = (center, edge, r = 0.42) => tex(x => {
  const g = x.createRadialGradient(512, 512, 0, 512, 512, 512)
  g.addColorStop(0, center); g.addColorStop(r, center); g.addColorStop(1, edge); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024)
})
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, metalness: 0, ...o })

export const DA2 = {
  atelier: {
    name: 'Atelier', bg: '#d8cdbd', floor: pool('#e4dbcf', '#d8cdbd', 0.25), fog: [5, 13], exposure: 0.8, env: 0.55, ao: true,
    hemi: [0xfff8ef, 0x9c8c76, 0.3], key: [0xfff2e2, 3.4, [-3, 4.5, 2.5]], rim: [0xffffff, 0.9, [2.5, 3, -3]], fill: [0xe9eeff, 0.35, [3, 1.5, 3]],
    me: () => ({
      skin: phys(0xf3eee6, { roughness: 0.62, sheen: 0.4, sheenColor: 0xffffff }),
      joint: phys(0xbfb3a1, { roughness: 0.5 }), joints: true,
      shorts: phys(0xf3eee6, { roughness: 0.62 }), band: phys(0xf3eee6, { roughness: 0.62 }),
      glove: phys(0x2f5d50, { roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 }),
      gloveR: phys(0xc4553b, { roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 }),
      cuff: phys(0xfaf7f2), shoe: phys(0xf3eee6),
    }),
    trail: 0xc4553b, ink: '#1f2a26', accent: '#c4553b', vignette: 'rgba(80,60,40,.18)',
  },
  nuit: {
    name: 'Nuit', bg: '#0e1418', floor: pool('#2a333a', '#0e1418', 0.12), fog: [5, 11], exposure: 1.1, env: 0.35, ao: true,
    hemi: [0x9fb6c8, 0x050708, 0.45], key: [0xfff1e0, 3.6, [-1.5, 6, 2.5]], rim: [0x6fc3ff, 2.6, [2.8, 2.6, -3]], fill: [0xff8a6a, 0.6, [3, 1.2, 2.5]],
    me: () => ({
      skin: phys(0x5a626c, { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.5, sheenColor: 0x9fb6c8 }),
      joint: phys(0x2b3036, { roughness: 0.4 }), joints: true,
      shorts: phys(0x5a626c, { roughness: 0.42 }), band: phys(0x5a626c, { roughness: 0.42 }),
      glove: phys(0x8fd3ff, { roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
      gloveR: phys(0xff6b4a, { roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
      cuff: phys(0xe9eef2), shoe: phys(0x4b525b),
    }),
    trail: 0xff6b4a, ink: '#f2f5f7', accent: '#ff6b4a', vignette: 'rgba(0,0,0,.55)',
  },
  ceramique: {
    name: 'Céramique', bg: '#c7d2c3', floor: pool('#d6dfd2', '#c7d2c3', 0.25), fog: [5, 13], exposure: 0.8, env: 0.8, ao: true,
    hemi: [0xffffff, 0x8a9886, 0.28], key: [0xffffff, 3.2, [-3, 4.5, 2.5]], rim: [0xffffff, 1.0, [2.5, 3, -3]], fill: [0xfff4e6, 0.4, [3, 1.5, 3]],
    me: () => ({
      skin: phys(0xfbfaf7, { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.12 }),
      joint: phys(0xb9c4b5, { roughness: 0.3, clearcoat: 1 }), joints: true,
      shorts: phys(0xfbfaf7, { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.12 }), band: phys(0xfbfaf7, { roughness: 0.25, clearcoat: 1 }),
      glove: phys(0xf0c463, { roughness: 0.35, clearcoat: 0.6 }),
      gloveR: phys(0x23355a, { roughness: 0.35, clearcoat: 0.6 }),
      cuff: phys(0xffffff), shoe: phys(0xfbfaf7),
    }),
    trail: 0x23355a, ink: '#23355a', accent: '#d9a63a', vignette: 'rgba(40,60,40,.14)',
  },
}

export function applyDA2(name) {
  const d = DA2[name]
  S.scene.background = new THREE.Color(d.bg); S.scene.fog = new THREE.Fog(d.bg, ...d.fog)
  S.gl.toneMappingExposure = d.exposure
  S.floor.material.map = d.floor; S.floor.material.needsUpdate = true
  S.hemi.color.set(d.hemi[0]); S.hemi.groundColor.set(d.hemi[1]); S.hemi.intensity = d.hemi[2]
  for (const [l, v] of [[S.key, d.key], [S.rim, d.rim], [S.fill, d.fill]]) { l.color.set(v[0]); l.intensity = v[1]; l.position.set(...v[2]) }
  S.me.restyle(d.me())
  S.enableQuality(d.ao, d.env)
  return d
}

/** titre éditorial + vignettage */
export function frameOverlay(c, d, title, num) {
  const W = c.canvas.width, H = c.canvas.height
  const g = c.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.5, H * 0.75)
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, d.vignette); c.fillStyle = g; c.fillRect(0, 0, W, H)
  c.save()
  c.fillStyle = d.accent; c.font = '600 26px DM'; c.letterSpacing = '6px'
  c.fillText(num, 56, 104)
  c.fillStyle = d.ink; c.font = '700 64px DM'; c.letterSpacing = '1px'
  c.fillText(title, 52, 172)
  c.fillStyle = d.accent; c.fillRect(56, 196, 64, 5)
  c.restore()
}

/** adversaire : même mannequin, brun sombre et gants gris, pour ne pas confondre les gants */
export const OPPM = () => ({
  skin: phys(0x6b4a3c, { roughness: 0.5 }), joint: phys(0x2a1d18, { roughness: 0.4 }),
  glove: phys(0xc9ccd1, { roughness: 0.4 }), gloveR: phys(0xc9ccd1, { roughness: 0.4 }), cuff: phys(0x8a8d92),
})
