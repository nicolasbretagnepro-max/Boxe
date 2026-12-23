// Production v2 : mannequin articulé, DA Nuit, titre seul
import { JAB, JABS, C12B2, repeat } from './clips.js'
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
  name: 'jab', me: JABS,
  shots: [
    { dur: 2.4, bob: false, anim: tmap([[0, 0.05], [2.4, 0.62]]), cam: [[0, orbit(-40), TG, 26], [2.4, orbit(-25), TG, 26]], overlay: T('Le jab', 'COUP N° 1') },
    { dur: 2.0, bob: false, anim: tmap([[0, 0.05], [2.0, 0.6]]), cam: [[0, orbit(-95, 5.6, 1.3, [0, 1.0, 0.2]), [0, 1.02, 0.22], 26]], overlay: T('Le jab', 'COUP N° 1') },
    { dur: 1.2, me: repeat(JAB, [0, 0.58]), anim: u => 0.05 + u, cam: [[0, C34, TG, 26]], overlay: T('Le jab', 'COUP N° 1') },
  ],
}

export const undeux = {
  name: 'undeux', me: C12B2,
  shots: [
    { dur: 3.5, bob: false, anim: tmap([[0, 0.05], [3.5, 1.08]]), cam: [[0, orbit(-40, 5.6, 1.35, [0, 1.0, 0.1]), [0.1, 1.0, 0.1], 27], [1.6, orbit(-40, 5.6, 1.35, [0, 1.0, 0.1]), [0.1, 1.0, 0.1], 27], [3.0, orbit(-95, 5.8, 1.3, [0, 1.0, -0.05]), [0, 1.0, -0.05], 27], [3.5, orbit(-95, 5.8, 1.3, [0, 1.0, -0.05]), [0, 1.0, -0.05], 27]],
      overlay: T('Le 1-2 + pas arrière', 'ENCHAÎNEMENT') },
    { dur: 1.1, anim: u => 0.05 + u, cam: [[0, orbit(-95, 5.8, 1.3, [0, 1.0, -0.05]), [0, 1.0, -0.05], 27]], overlay: T('Le 1-2 + pas arrière', 'ENCHAÎNEMENT') },
  ],
}
