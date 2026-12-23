// Production v2 : mannequin articulé, DA Nuit, titre seul
import { JAB, C12B, repeat } from './clips.js'
import { DA2, frameOverlay } from './da2.js'
import { tmap } from './video.js'

const D = DA2.nuit
const T = (title, num) => c => frameOverlay(c, D, title, num)
const C34 = [-3.7, 1.3, 4.3], TG = [0.1, 1.02, 0.3]
const BLUE = 0x8fd3ff, CORAL = 0xff6b4a
// orbite autour du mannequin (angle 0 = de face)
const orbit = (deg, r = 5.6, y = 1.35, c = [0, 1.0, 0.1]) => [c[0] + r * Math.sin(deg * Math.PI / 180), y, c[2] + r * Math.cos(deg * Math.PI / 180)]

export const garde = {
  name: 'garde', me: {},
  shots: [
    { dur: 5, anim: () => 0, cam: [-75, -50, -25, 0, 20].map((a, i) => [i * 1.25, orbit(a), [0, 1.0, 0.1], 26]),
      overlay: T('La garde', 'POSITION') },
  ],
}

export const jab = {
  name: 'jab', me: JAB,
  shots: [
    { dur: 2.3, bob: false, anim: tmap([[0, 0.05], [2.3, 0.62]]), cam: [[0, C34, TG, 26], [2.3, [-3.3, 1.3, 4.6], TG, 26]],
      trails: [{ joint: 'LG', from: 0.1, to: 0.27, until: 0.45, color: BLUE }], overlay: T('Le jab', 'COUP N° 1') },
    { dur: 1.9, bob: false, anim: tmap([[0, 0.05], [1.9, 0.6]]), cam: [[0, [-5.6, 1.3, 0.8], [0, 1.05, 0.38], 26]],
      trails: [{ joint: 'LG', from: 0.1, to: 0.27, until: 0.45, color: BLUE }], overlay: T('Le jab', 'COUP N° 1') },
    { dur: 1.2, me: repeat(JAB, [0, 0.58]), anim: u => 0.05 + u, cam: [[0, C34, TG, 26]], overlay: T('Le jab', 'COUP N° 1') },
  ],
}

export const undeux = {
  name: 'undeux', me: C12B,
  shots: [
    { dur: 3.4, bob: false, anim: tmap([[0, 0.05], [3.4, 1.2]]), cam: [[0, C34, [0.1, 1.0, 0.15], 27], [3.4, [-3.4, 1.35, 4.5], [0.1, 1.0, 0.1], 27]],
      trails: [{ joint: 'LG', from: 0.1, to: 0.27, until: 0.5, color: BLUE }, { joint: 'RG', from: 0.37, to: 0.52, until: 0.8, color: CORAL }],
      overlay: T('Le 1-2 + pas arrière', 'ENCHAÎNEMENT') },
    { dur: 1.25, anim: u => 0.05 + u, cam: [[0, C34, [0.1, 1.0, 0.15], 27]], overlay: T('Le 1-2 + pas arrière', 'ENCHAÎNEMENT') },
  ],
}
