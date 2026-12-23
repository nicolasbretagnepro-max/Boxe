// Production v2 : mannequin articulé, DA Nuit, titre seul
import { JAB, JABS, JABS2, C12B2, repeat, concat, shift } from './clips.js'
import { DA2, frameOverlay } from './da2.js'
import { GUARD } from './rig.js'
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
    { dur: 1.2, me: JABS2, anim: u => 0.05 + u, cam: [[0, C34, TG, 26]], overlay: T('Le jab', 'COUP N° 1') },
  ],
}

export const undeux = {
  name: 'undeux', me: C12B2,
  shots: [
    { dur: 3.5, bob: false, anim: tmap([[0, 0.05], [3.5, 1.08]]), cam: [[0, orbit(-40, 5.6, 1.35, [0, 1.0, 0.1]), [0.1, 1.0, 0.1], 27], [1.6, orbit(-40, 5.6, 1.35, [0, 1.0, 0.1]), [0.1, 1.0, 0.1], 27], [3.0, orbit(-95, 5.8, 1.3, [0, 1.0, -0.05]), [0, 1.0, -0.05], 27], [3.5, orbit(-95, 5.8, 1.3, [0, 1.0, -0.05]), [0, 1.0, -0.05], 27]],
      overlay: T('Le 1-2 + pas arrière', 'ENCHAÎNEMENT') },
    { dur: 1.1, anim: u => 0.05 + u, cam: [[0, orbit(-85, 6.6, 1.3, [0, 1.0, 0.18]), [0, 1.0, 0.18], 27]], overlay: T('Le 1-2 + pas arrière', 'ENCHAÎNEMENT') },
  ],
}

import { DIRECT2, HOOK3, SLIPL } from './clips.js'
export const direct = {
  name: 'direct', me: DIRECT2,
  shots: [
    { dur: 2.4, bob: false, anim: tmap([[0, 0.02], [2.4, 0.58]]), cam: [[0, orbit(-40), TG, 26], [2.4, orbit(-30), TG, 26]], overlay: T('Le direct', 'COUP N° 2') },
    { dur: 2.2, bob: false, anim: tmap([[0, 0.02], [2.2, 0.58]]), cam: [[0, orbit(-95, 5.6, 1.3, [0, 1.0, 0.2]), [0, 1.02, 0.22], 26]], overlay: T('Le direct', 'COUP N° 2') },
    { dur: 1.2, me: concat(DIRECT2, shift(DIRECT2, 0.58, 0)), anim: u => 0.03 + u, cam: [[0, orbit(-40), TG, 26]], overlay: T('Le direct', 'COUP N° 2') },
  ],
}
export const crochet = {
  name: 'crochet', me: HOOK3,
  shots: [
    { dur: 2.4, bob: false, anim: tmap([[0, 0.04], [2.4, 0.58]]), cam: [[0, orbit(-10), TG, 26], [2.4, orbit(0), TG, 26]], overlay: T('Le crochet avant', 'COUP N° 3') },
    { dur: 2.2, bob: false, anim: tmap([[0, 0.04], [2.2, 0.58]]), cam: [[0, orbit(150, 5.6, 2.2, [0, 1.0, 0.1]), [0, 1.1, 0.15], 26]], overlay: T('Le crochet avant', 'COUP N° 3') },
    { dur: 1.2, me: concat(HOOK3, shift(HOOK3, 0.56, 0)), anim: u => 0.05 + u, cam: [[0, orbit(-10), TG, 26]], overlay: T('Le crochet avant', 'COUP N° 3') },
  ],
}
// gant adverse translucide : arrive sur la position initiale de la tête
export const GHOST = { from: [0.12, 1.56, 0.95], to: [-0.03, 1.6, 0.12], t0: 0.14, t1: 0.34, back: 0.55 }
export const esquive = {
  name: 'esquive', me: SLIPL, ghost: GHOST,
  shots: [
    { dur: 2.6, bob: false, anim: tmap([[0, 0.04], [2.6, 0.7]]), cam: [[0, orbit(10, 5.6, 1.5), [0, 1.15, 0.1], 26], [2.6, orbit(0, 5.6, 1.5), [0, 1.15, 0.1], 26]], overlay: T('L’esquive à gauche', 'DÉFENSE') },
    { dur: 2.2, bob: false, anim: tmap([[0, 0.04], [2.2, 0.7]]), cam: [[0, orbit(180, 5.4, 1.9, [0, 1.0, 0.1]), [0, 1.2, 0.2], 26]], overlay: T('L’esquive à gauche', 'DÉFENSE') },
    { dur: 0.9, anim: u => 0.04 + u, cam: [[0, orbit(10, 5.6, 1.5), [0, 1.15, 0.1], 26]], overlay: T('L’esquive à gauche', 'DÉFENSE') },
  ],
}

import { SLIPL2 } from './clips.js'
export const GHOST2 = { from: [0.14, 1.6, 1.0], to: [-0.03, 1.62, 0.08], t0: 0.12, t1: 0.3, back: 0.5, head: [-0.03, 1.618, 0.051] }
export const esquive2 = {
  name: 'esquive2', me: SLIPL3, ghost: GHOST2,
  shots: [
    { dur: 2.6, bob: false, anim: tmap([[0, 0.02], [2.6, 0.66]]), cam: [[0, orbit(8, 5.4, 1.65, [0.05, 1.0, 0.1]), [0.05, 1.05, 0.12], 29]], overlay: T('L’esquive à gauche', 'DÉFENSE') },
    { dur: 2.4, bob: false, anim: tmap([[0, 0.02], [2.4, 0.66]]), cam: [[0, [0.08, 6.4, -0.6], [0.08, 1.0, 0.18], 19]], overlay: T('L’esquive à gauche', 'DÉFENSE') },
    { dur: 0.9, anim: u => 0.02 + u, cam: [[0, orbit(-30), [0.1, 1.02, 0.3], 26]], overlay: T('L’esquive à gauche', 'DÉFENSE') },
  ],
}

import { UPPER6B, PASG, SLIPR } from './clips.js'
export const uppercut = {
  name: 'uppercut', me: UPPER6B,
  shots: [
    { dur: 3.0, bob: false, anim: tmap([[0, 0.02], [3.0, 0.66]]), cam: [[0, orbit(-95, 5.6, 1.3, [0, 1.0, 0.2]), [0, 1.02, 0.2], 26]], overlay: T('L’uppercut arrière', 'COUP N° 6') },
    { dur: 2.6, bob: false, anim: tmap([[0, 0.02], [2.6, 0.66]]), cam: [[0, orbit(-35), TG, 26], [2.6, orbit(-20), TG, 26]], overlay: T('L’uppercut arrière', 'COUP N° 6') },
    { dur: 1.3, me: concat(UPPER6B, shift(UPPER6B, 0.64, 0)), anim: u => 0.02 + u, cam: [[0, orbit(-60), TG, 26]], overlay: T('L’uppercut arrière', 'COUP N° 6') },
  ],
}
const FEET0 = S => { S.footprint([GUARD.lf[0], GUARD.lf[1], GUARD.lf[2]], 0xffffff, 0.28); S.footprint([GUARD.rf[0], GUARD.rf[1], GUARD.rf[2]], 0xffffff, 0.28) }
export const pas = {
  name: 'pas', me: PASG,
  shots: [
    { dur: 3.0, bob: false, anim: tmap([[0, 0.05], [3.0, 0.85]]), cam: [[0, orbit(-95, 6.0, 1.3, [0, 1.0, 0.1]), [0, 0.95, 0.12], 27]], helpers: FEET0, overlay: T('Le pas glissé', 'DÉPLACEMENT') },
    { dur: 2.6, bob: false, anim: tmap([[0, 0.05], [2.6, 0.85]]), cam: [[0, [0.0, 6.6, -0.9], [0.0, 0.4, 0.12], 20]], helpers: FEET0, overlay: T('Le pas glissé', 'DÉPLACEMENT') },
    { dur: 0.9, anim: u => 0.05 + u, cam: [[0, orbit(-40), TG, 26]], overlay: T('Le pas glissé', 'DÉPLACEMENT') },
  ],
}
export const GHOSTR = { from: [-0.16, 1.6, 1.0], to: [-0.03, 1.62, 0.08], t0: 0.12, t1: 0.3, back: 0.5, head: [-0.03, 1.618, 0.051] }
export const esquiveD = {
  name: 'esquiveD', me: SLIPR3, ghost: GHOSTR,
  shots: [
    { dur: 2.6, bob: false, anim: tmap([[0, 0.02], [2.6, 0.66]]), cam: [[0, orbit(-8, 5.4, 1.65, [-0.05, 1.0, 0.0]), [-0.05, 1.05, 0.02], 29]], overlay: T('L’esquive à droite', 'DÉFENSE') },
    { dur: 2.4, bob: false, anim: tmap([[0, 0.02], [2.4, 0.66]]), cam: [[0, [-0.08, 6.4, -0.75], [-0.08, 1.0, 0.1], 19]], overlay: T('L’esquive à droite', 'DÉFENSE') },
    { dur: 0.9, anim: u => 0.02 + u, cam: [[0, orbit(-30), [0.05, 1.02, 0.25], 26]], overlay: T('L’esquive à droite', 'DÉFENSE') },
  ],
}

import { LATERAL, DJAB, JABREC2 } from './clips.js'
const PROF_ = (z = 0.1) => [[0, orbit(-95, 6.0, 1.3, [0, 1.0, z]), [0, 0.98, z + 0.05], 27]]
const FEETF = S => { S.footprint([...GUARD.lf.slice(0, 3)], 0xffffff, 0.28); S.footprint([...GUARD.rf.slice(0, 3)], 0xffffff, 0.28) }
export const lateral = {
  name: 'lateral', me: LATERAL,
  shots: [
    { dur: 3.4, bob: false, anim: tmap([[0, 0.05], [3.4, 1.0]]), cam: [[0, orbit(0, 6.2, 1.4, [0.12, 1, 0]), [0.12, 0.98, 0], 27]], helpers: FEETF, overlay: T('Le pas latéral', 'DÉPLACEMENT') },
    { dur: 2.8, bob: false, anim: tmap([[0, 0.05], [2.8, 1.0]]), cam: [[0, [0.12, 6.6, -0.9], [0.12, 0.4, 0.0], 20]], helpers: FEETF, overlay: T('Le pas latéral', 'DÉPLACEMENT') },
    { dur: 1.0, anim: u => 0.03 + u, cam: [[0, orbit(-25, 6.2, 1.4, [0.12, 1, 0]), [0.12, 0.98, 0], 27]], overlay: T('Le pas latéral', 'DÉPLACEMENT') },
  ],
}
export const djab = {
  name: 'djab', me: DJAB,
  shots: [
    { dur: 3.0, bob: false, anim: tmap([[0, 0.05], [3.0, 0.86]]), cam: PROF_(0.28), helpers: FEETF, overlay: T('Le double jab', 'ENCHAÎNEMENT 1-1') },
    { dur: 2.6, bob: false, anim: tmap([[0, 0.05], [2.6, 0.86]]), cam: [[0, orbit(-35, 6.0), [0.1, 1.0, 0.3], 27], [2.6, orbit(-20, 6.0), [0.1, 1.0, 0.3], 27]], overlay: T('Le double jab', 'ENCHAÎNEMENT 1-1') },
    { dur: 0.95, anim: u => 0.02 + u, cam: [[0, orbit(-55, 6.2), [0.05, 1.0, 0.3], 27]], overlay: T('Le double jab', 'ENCHAÎNEMENT 1-1') },
  ],
}
export const jabrec = {
  name: 'jabrec', me: JABREC2,
  shots: [
    { dur: 3.0, bob: false, anim: tmap([[0, 0.04], [3.0, 0.6]]), cam: PROF_(0.1), helpers: FEETF, overlay: T('Le jab en reculant', 'COUP N° 1') },
    { dur: 2.4, bob: false, anim: tmap([[0, 0.04], [2.4, 0.6]]), cam: [[0, orbit(-40, 6.0), [0.1, 1.0, 0.1], 27], [2.4, orbit(-55, 6.0), [0.1, 1.0, 0.1], 27]], helpers: FEETF, overlay: T('Le jab en reculant', 'COUP N° 1') },
    { dur: 1.2, me: concat(JABREC2, shift(JABREC2, 0.58, -0.2)), anim: u => 0.03 + u, cam: [[0, orbit(-75, 6.4), [0, 1.0, -0.05], 27]], overlay: T('Le jab en reculant', 'COUP N° 1') },
  ],
}

import { HOOK4, UPPER5, PIVOT, PIVOT2, JABPIV, ESQ2, ESQ2_OPP } from './clips.js'
export const crochet4 = {
  name: 'crochet4', me: HOOK4,
  shots: [
    { dur: 2.6, bob: false, anim: tmap([[0, 0.02], [2.6, 0.6]]), cam: [[0, orbit(-25, 5.8), TG, 26], [2.6, orbit(-10, 5.8), TG, 26]], overlay: T('Le crochet arrière', 'COUP N° 4') },
    { dur: 2.4, bob: false, anim: tmap([[0, 0.02], [2.4, 0.6]]), cam: [[0, [-0.9, 5.4, 3.0], [0.05, 1.05, 0.15], 25]], overlay: T('Le crochet arrière', 'COUP N° 4') },
    { dur: 1.2, me: concat(HOOK4, shift(HOOK4, 0.58, 0)), anim: u => 0.02 + u, cam: [[0, orbit(-45, 5.8), TG, 26]], overlay: T('Le crochet arrière', 'COUP N° 4') },
  ],
}
export const uppercut5 = {
  name: 'uppercut5', me: UPPER5,
  shots: [
    { dur: 3.0, bob: false, anim: tmap([[0, 0.02], [3.0, 0.66]]), cam: [[0, orbit(82, 5.7, 1.3, [0, 1, 0.15]), [0, 1.02, 0.15], 26]], overlay: T('L’uppercut avant', 'COUP N° 5') },
    { dur: 2.6, bob: false, anim: tmap([[0, 0.02], [2.6, 0.66]]), cam: [[0, orbit(35, 5.7), [0, 1.02, 0.15], 26], [2.6, orbit(20, 5.7), [0, 1.02, 0.15], 26]], overlay: T('L’uppercut avant', 'COUP N° 5') },
    { dur: 1.3, me: concat(UPPER5, shift(UPPER5, 0.64, 0)), anim: u => 0.02 + u, cam: [[0, orbit(60, 5.7), [0, 1.02, 0.15], 26]], overlay: T('L’uppercut avant', 'COUP N° 5') },
  ],
}
const PTOP = [[0, [0.1, 6.8, -0.75], [0.1, 0.5, 0.0], 20]]
export const pivot = {
  name: 'pivot', me: PIVOT,
  shots: [
    { dur: 2.6, bob: false, anim: tmap([[0, 0.05], [0.3, 0.12], [2.1, 0.46], [2.6, 0.5]]), cam: PTOP, helpers: FEETF, overlay: T('Le pivot', 'DÉPLACEMENT') },
    { dur: 2.6, bob: false, anim: tmap([[0, 0.05], [0.3, 0.12], [2.1, 0.46], [2.6, 0.5]]), cam: [[0, orbit(-30, 6.0, 1.4), [0.08, 0.98, 0.05], 27]], helpers: FEETF, overlay: T('Le pivot', 'DÉPLACEMENT') },
    { dur: 1.3, me: PIVOT2, anim: u => 0.02 + u, cam: [[0, orbit(-30, 6.0, 1.4), [0.08, 0.98, 0.05], 27]], overlay: T('Le pivot', 'DÉPLACEMENT') },
  ],
}
export const jabpivot = {
  name: 'jabpivot', me: JABPIV,
  shots: [
    { dur: 3.6, bob: false, anim: tmap([[0, 0.04], [1.7, 0.58], [3.3, 0.94], [3.6, 0.98]]), cam: [[0, orbit(-60, 6.2, 1.4), [0.08, 0.98, 0.15], 27]], helpers: FEETF, overlay: T('Jab + pivot', 'ENCHAÎNEMENT') },
    { dur: 3.2, bob: false, anim: tmap([[0, 0.04], [1.4, 0.58], [2.9, 0.94], [3.2, 0.98]]), cam: [[0, [0.1, 7.2, -0.6], [0.1, 0.5, 0.15], 20]], helpers: FEETF, overlay: T('Jab + pivot', 'ENCHAÎNEMENT') },
    { dur: 1.1, anim: u => 0.02 + u, cam: [[0, orbit(-60, 6.2, 1.4), [0.08, 0.98, 0.15], 27]], overlay: T('Jab + pivot', 'ENCHAÎNEMENT') },
  ],
}
const TE2 = T('Contre au corps', 'ESQUIVE · PAS · PIVOT · CROCHET')
export const esq21 = {
  name: 'esq21', me: ESQ2, opp: ESQ2_OPP, oppAt: [0, 0, 1.0],
  shots: [
    { dur: 4.6, bob: false, anim: tmap([[0, 0.02], [1.4, 0.33], [2.9, 0.66], [3.5, 0.82], [3.9, 0.9], [4.6, 1.18]]), cam: [[0, [4.9, 1.7, 1.6], [0.05, 1.05, 0.52], 32]], overlay: TE2 },
    { dur: 4.0, bob: false, anim: tmap([[0, 0.02], [1.2, 0.33], [2.6, 0.66], [3.1, 0.82], [3.4, 0.9], [4.0, 1.18]]), cam: [[0, [0.12, 7.4, -0.6], [0.12, 1.0, 0.5], 22]], overlay: TE2 },
    { dur: 1.3, bob: false, anim: u => 0.02 + u, cam: [[0, [4.9, 1.7, 1.6], [0.05, 1.05, 0.52], 32]], overlay: TE2 },
  ],
}

import { BLOCK, BLOCK_OPP, BLOCK_D, PARRY, PARRY_OPP, PULL, PULL_OPP } from './clips.js'
const slow = (d, t1 = 0.64) => tmap([[0, 0.03], [d, t1]])
export const blocage = {
  name: 'blocage', me: BLOCK, opp: BLOCK_OPP, oppAt: [0, 0, BLOCK_D],
  shots: [
    { dur: 3.2, bob: false, anim: slow(3.2), cam: [[0, [-5.2, 1.6, -0.3], [-0.05, 1.03, 0.34], 30]], overlay: T('Le blocage', 'DÉFENSE') },
    { dur: 2.8, bob: false, anim: slow(2.8), cam: [[0, [0.05, 6.4, -0.55], [0.05, 1.1, 0.45], 24]], overlay: T('Le blocage', 'DÉFENSE') },
    { dur: 0.8, bob: false, anim: u => 0.02 + u, cam: [[0, [-4.6, 1.6, -2.4], [-0.05, 1.03, 0.34], 30]], overlay: T('Le blocage', 'DÉFENSE') },
  ],
}
export const parade = {
  name: 'parade', me: PARRY, opp: PARRY_OPP, oppAt: [0, 0, 0.97],
  shots: [
    { dur: 3.2, bob: false, anim: slow(3.2, 0.6), cam: [[0, [-5.6, 1.6, -0.2], [-0.05, 1.03, 0.44], 32]], overlay: T('La parade', 'DÉFENSE') },
    { dur: 2.8, bob: false, anim: slow(2.8, 0.6), cam: [[0, [0.05, 7.0, -0.45], [0.05, 1.1, 0.55], 24]], overlay: T('La parade', 'DÉFENSE') },
    { dur: 0.8, bob: false, anim: u => 0.02 + u, cam: [[0, [-4.6, 1.7, -2.6], [-0.05, 1.03, 0.44], 32]], overlay: T('La parade', 'DÉFENSE') },
  ],
}
export const retrait = {
  name: 'retrait', me: PULL, opp: PULL_OPP, oppAt: [0, 0, 0.91],
  shots: [
    { dur: 3.2, bob: false, anim: slow(3.2), cam: [[0, [-5.6, 1.5, 0.2], [-0.05, 1.03, 0.4], 32]], overlay: T('Le retrait', 'DÉFENSE') },
    { dur: 2.6, bob: false, anim: slow(2.6), cam: [[0, [5.2, 1.7, -1.6], [0, 1.02, 0.42], 32]], overlay: T('Le retrait', 'DÉFENSE') },
    { dur: 0.8, bob: false, anim: u => 0.02 + u, cam: [[0, [-5.6, 1.5, 0.2], [-0.05, 1.03, 0.4], 32]], overlay: T('Le retrait', 'DÉFENSE') },
  ],
}

import { ROLL, ROLL_OPP, ROLL_D, BODY3, BODY3_OPP, BODY_D, C123 } from './clips.js'
export const rouler = {
  name: 'rouler', me: ROLL, opp: ROLL_OPP, oppAt: [0, 0, ROLL_D],
  shots: [
    { dur: 3.6, bob: false, anim: slow(3.6, 0.76), cam: [[0, [-1.6, 1.75, -5.2], [-0.02, 1.0, 0.3], 28]], overlay: T('Rouler', 'DÉFENSE') },
    { dur: 3.0, bob: false, anim: slow(3.0, 0.76), cam: [[0, [-5.2, 1.5, -0.3], [-0.05, 1.0, 0.34], 30]], overlay: T('Rouler', 'DÉFENSE') },
    { dur: 0.95, bob: false, anim: u => 0.0 + u, cam: [[0, [-1.6, 1.75, -5.2], [-0.02, 1.0, 0.3], 28]], overlay: T('Rouler', 'DÉFENSE') },
  ],
}
export const corps3 = {
  name: 'corps3', me: BODY3, opp: BODY3_OPP, oppAt: [0, 0, BODY_D],
  shots: [
    { dur: 3.4, bob: false, anim: slow(3.4, 0.7), cam: [[0, [5.0, 1.45, 0.0], [0.05, 1.0, 0.36], 31]], overlay: T('Crochet au corps', 'COUP N° 3') },
    { dur: 2.8, bob: false, anim: slow(2.8, 0.7), cam: [[0, [2.9, 1.8, -4.2], [0.05, 1.0, 0.3], 29]], overlay: T('Crochet au corps', 'COUP N° 3') },
    { dur: 0.9, bob: false, anim: u => 0.0 + u, cam: [[0, [5.0, 1.45, 0.0], [0.05, 1.0, 0.36], 31]], overlay: T('Crochet au corps', 'COUP N° 3') },
  ],
}
export const c123 = {
  name: 'c123', me: C123,
  shots: [
    { dur: 3.8, bob: false, anim: tmap([[0, 0.05], [3.8, 1.1]]), cam: [[0, orbit(-40, 5.6, 1.35, [0, 1.0, 0.1]), [0.05, 1.0, 0.1], 28], [2.0, orbit(-35, 5.6, 1.35, [0, 1.0, 0.1]), [0.05, 1.0, 0.1], 28], [2.7, orbit(0, 5.6, 1.35, [0, 1.0, 0.1]), [0.0, 1.0, 0.1], 28], [3.8, orbit(0, 5.6, 1.35, [0, 1.0, 0.1]), [0.0, 1.0, 0.1], 28]], overlay: T('Le 1-2-3', 'ENCHAÎNEMENT') },
    { dur: 3.2, bob: false, anim: tmap([[0, 0.05], [3.2, 1.1]]), cam: [[0, orbit(150, 5.6, 2.1, [0, 1.0, 0.1]), [0, 1.0, 0.12], 28]], overlay: T('Le 1-2-3', 'ENCHAÎNEMENT') },
    { dur: 1.3, anim: u => 0.02 + u, cam: [[0, orbit(-20, 6.2, 1.35, [0, 1.0, 0.1]), [0.05, 1.0, 0.1], 28]], overlay: T('Le 1-2-3', 'ENCHAÎNEMENT') },
  ],
}

import { SLIPL3, SLIPR3, C12PIV, ROLL32, ROLL32_OPP, R32_D, C1632 } from './clips.js'
export const c12piv = {
  name: 'c12piv', me: C12PIV,
  shots: [
    { dur: 4.2, bob: false, anim: tmap([[0, 0.06], [2.3, 0.86], [3.9, 1.25], [4.2, 1.28]]), cam: [[0, orbit(-60, 6.2, 1.4), [0.08, 0.98, 0.15], 27]], helpers: FEETF, overlay: T('1-2 + pivot', 'ENCHAÎNEMENT') },
    { dur: 3.6, bob: false, anim: tmap([[0, 0.06], [1.8, 0.86], [3.3, 1.25], [3.6, 1.28]]), cam: [[0, [0.1, 7.2, -0.6], [0.1, 0.5, 0.15], 20]], helpers: FEETF, overlay: T('1-2 + pivot', 'ENCHAÎNEMENT') },
    { dur: 1.4, bob: false, anim: u => 0.04 + u, cam: [[0, orbit(-60, 6.2, 1.4), [0.08, 0.98, 0.15], 27]], overlay: T('1-2 + pivot', 'ENCHAÎNEMENT') },
  ],
}
export const rouler32 = {
  name: 'rouler32', me: ROLL32, opp: ROLL32_OPP, oppAt: [0, 0, R32_D],
  shots: [
    { dur: 4.6, bob: false, anim: tmap([[0, 0.03], [4.6, 1.24]]), cam: [[0, [5.2, 1.5, -0.6], [0.02, 1.0, 0.36], 31]], overlay: T('Rouler, 3, 2', 'ENCHAÎNEMENT') },
    { dur: 4.0, bob: false, anim: tmap([[0, 0.03], [4.0, 1.24]]), cam: [[0, [1.9, 1.8, -5.1], [0.02, 1.0, 0.32], 29]], overlay: T('Rouler, 3, 2', 'ENCHAÎNEMENT') },
    { dur: 1.4, bob: false, anim: u => 0.0 + u, cam: [[0, [5.2, 1.5, -0.6], [0.02, 1.0, 0.36], 31]], overlay: T('Rouler, 3, 2', 'ENCHAÎNEMENT') },
  ],
}
export const c1632 = {
  name: 'c1632', me: C1632,
  shots: [
    { dur: 5.0, bob: false, anim: tmap([[0, 0.05], [5.0, 1.42]]), cam: [[0, orbit(-40, 5.8, 1.35, [0, 1.0, 0.15]), [0.03, 1.0, 0.15], 28], [2.2, orbit(-35, 5.8, 1.35, [0, 1.0, 0.15]), [0.03, 1.0, 0.15], 28], [2.9, orbit(-5, 5.8, 1.35, [0, 1.0, 0.15]), [0, 1.0, 0.15], 28], [3.3, orbit(-5, 5.8, 1.35, [0, 1.0, 0.15]), [0, 1.0, 0.15], 28], [4.1, orbit(-40, 5.8, 1.35, [0, 1.0, 0.15]), [0.03, 1.0, 0.15], 28], [5.0, orbit(-40, 5.8, 1.35, [0, 1.0, 0.15]), [0.03, 1.0, 0.15], 28]], overlay: T('Le 1-6-3-2', 'ENCHAÎNEMENT') },
    { dur: 4.2, bob: false, anim: tmap([[0, 0.05], [4.2, 1.42]]), cam: [[0, orbit(-95, 6.0, 1.3, [0, 1.0, 0.25]), [0, 1.0, 0.25], 28]], overlay: T('Le 1-6-3-2', 'ENCHAÎNEMENT') },
    { dur: 1.6, bob: false, anim: u => 0.02 + u, cam: [[0, orbit(-35, 6.2, 1.35, [0, 1.0, 0.15]), [0.03, 1.0, 0.15], 28]], overlay: T('Le 1-6-3-2', 'ENCHAÎNEMENT') },
  ],
}

import { C112, C121, JABC, JABC_D, PARRY2, PARRY2_OPP, FEINT2, FEINT2_OPP, DEF_D } from './clips.js'
const combo = (name, me, titre, over, fin, d1, d2, z, extra = {}) => ({
  name, me, ...extra,
  shots: [
    { dur: d1, bob: false, anim: tmap([[0, 0.05], [d1, fin]]), cam: [[0, orbit(-95, 6.2, 1.3, [0, 1.0, z]), [0, 0.98, z + 0.05], 30]], overlay: T(titre, over) },
    { dur: d2, bob: false, anim: tmap([[0, 0.05], [d2, fin]]), cam: [[0, orbit(-38, 6.0, 1.4, [0, 1.0, z]), [0.03, 0.98, z], 28]], overlay: T(titre, over) },
    { dur: 1.4, bob: false, anim: u => 0.02 + u, cam: [[0, orbit(-60, 6.2, 1.4, [0, 1.0, z]), [0.03, 0.98, z], 29]], overlay: T(titre, over) },
  ],
})
export const c112 = combo('c112', C112, 'Le 1-1-2', 'ENCHAÎNEMENT', 1.12, 4.2, 3.6, 0.25)
export const c121 = combo('c121', C121, 'Le 1-2-1', 'ENCHAÎNEMENT', 1.14, 4.2, 3.6, 0.1)
const face2 = (name, me, opp, d, titre, over, fin, d1, d2) => ({
  name, me, opp, oppAt: [0, 0, d],
  shots: [
    { dur: d1, bob: false, anim: slow(d1, fin), cam: [[0, [-5.6, 1.6, 0.1], [-0.02, 1.02, 0.45], 32]], overlay: T(titre, over) },
    { dur: d2, bob: false, anim: slow(d2, fin), cam: [[0, [-3.6, 1.8, -4.2], [0, 1.02, 0.42], 31]], overlay: T(titre, over) },
    { dur: 1.1, bob: false, anim: u => 0.02 + u, cam: [[0, [-5.6, 1.6, 0.1], [-0.02, 1.02, 0.45], 32]], overlay: T(titre, over) },
  ],
})
export const jabcorps = face2('jabcorps', JABC, {}, JABC_D, 'Le jab au corps', 'COUP N° 1', 0.64, 3.0, 2.6)
jabcorps.shots[0].cam = [[0, [5.6, 1.5, 0.1], [0, 1.0, 0.47], 36]]
jabcorps.shots[1].cam = [[0, [3.4, 1.7, -4.4], [0, 1.0, 0.42], 33]]
jabcorps.shots[2].cam = jabcorps.shots[0].cam
export const parade2 = face2('parade2', PARRY2, PARRY2_OPP, DEF_D, 'Parade, direct', 'DÉFENSE ET RIPOSTE', 0.86, 3.8, 3.4)
export const feinte2 = face2('feinte2', FEINT2, FEINT2_OPP, 0.92, 'Feinte, direct', 'ENCHAÎNEMENT', 0.88, 3.8, 3.4)
