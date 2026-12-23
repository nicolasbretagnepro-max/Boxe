import { GUARD as G } from './rig.js'
// Jab (vitesse réelle, en secondes)
export const JAB = {
  lg: [[0, G.lg], [0.1, G.lg], [0.27, [0.0, 0.2, 0.8], 'o'], [0.34, [0.0, 0.2, 0.8]], [0.58, G.lg]],
  lroll: [[0.1, 0], [0.27, 1, 'o'], [0.34, 1], [0.54, 0]],
  lsh: [[0.1, 0], [0.27, 1, 'o'], [0.34, 1], [0.56, 0]],
  le: [[0.1, G.le], [0.22, [0.05, -1, 0.1]], [0.4, [0.05, -1, 0.1]], [0.58, G.le]],
  cyaw: [[0.1, G.cyaw], [0.27, -0.32, 'o'], [0.34, -0.32], [0.58, G.cyaw]],
  pyaw: [[0.1, G.pyaw], [0.27, -0.66, 'o'], [0.34, -0.66], [0.58, G.pyaw]],
  hdx: [[0.1, 0], [0.27, -0.025], [0.34, -0.025], [0.58, 0]],
  hpitch: [[0.1, G.hpitch], [0.27, 0.26], [0.34, 0.26], [0.58, G.hpitch]],
  hz: [[0.1, 0], [0.27, 0.03], [0.34, 0.03], [0.58, 0]],
  rg: [[0, G.rg], [0.6, G.rg]],
}
/** répète un enchaînement à plusieurs instants (les pistes reviennent toutes en garde) */
export function repeat(clip, offs) {
  const out = {}
  for (const k in clip) out[k] = offs.flatMap(o => clip[k].map(([t, ...r]) => [t + o, ...r]))
  return out
}

// ---------- Esquive, pas, pivot, crochet au corps (exercice du 21/12) ----------
const rot = (p, c, th) => { const dx = p[0] - c[0], dz = p[1] - c[1], r = Math.hypot(dx, dz), a = Math.atan2(dx, dz) + th; return [c[0] + r * Math.sin(a), c[1] + r * Math.cos(a)] }
const L1 = [0.28, 0.45], TH = -0.7
const LF0 = G.lf, RF0 = G.rf
const LF1 = [L1[0], L1[1], G.lf[2], 0]
const RF1 = [-0.02, 0.0, G.rf[2], 0.3]
const HIP1 = [0.12, 0.22]
const RF2xz = rot(RF1, L1, TH), HIP2 = rot(HIP1, L1, TH)
const RF2 = [RF2xz[0], RF2xz[1], G.rf[2] + TH, 0.3]
const LF2 = [L1[0], L1[1], G.lf[2] + TH, 0]
const RF3 = [RF2[0], RF2[1], RF2[2] + 0.45, 0.95]
export const ESQ_FEET = { LF0, RF0, LF1, RF1, LF2, RF2, L1, TH }
// cible du crochet : flanc droit de l'adversaire (repère du monde)
export const FLANK = [0.2, 1.12, 0.74]
export const ESQ_ME = {
  roll: [[0.17, 0], [0.34, 0.38], [0.44, 0.38], [0.7, 0.12], [1.1, 0.05], [1.5, 0]],
  hdx: [[0.17, 0], [0.34, 0.05], [0.7, 0.01], [1.5, 0]],
  hy: [[0.17, G.hy], [0.34, 0.82], [0.7, 0.84], [0.95, 0.83], [1.08, 0.79], [1.5, G.hy]],
  lean: [[0.17, G.lean], [0.34, 0.24], [0.7, 0.18], [0.95, 0.2], [1.08, 0.32], [1.5, G.lean]],
  lf: [[0.44, LF0], [0.58, LF1], [0.72, LF1], [0.92, LF2]],
  rf: [[0.54, RF0], [0.7, RF1], [0.72, RF1], [0.92, RF2], [0.95, RF2], [1.08, RF3, 'o'], [1.15, RF3], [1.45, RF2]],
  hx: [[0.44, G.hx], [0.66, HIP1[0]], [0.72, HIP1[0]], [0.92, HIP2[0]]],
  hz: [[0.44, G.hz], [0.66, HIP1[1]], [0.72, HIP1[1]], [0.92, HIP2[1]]],
  pyaw: [[0.72, G.pyaw], [0.92, G.pyaw + TH], [0.95, G.pyaw + TH], [1.08, G.pyaw + TH + 0.5, 'o'], [1.15, G.pyaw + TH + 0.5], [1.45, G.pyaw + TH]],
  cyaw: [[0.95, G.cyaw], [1.08, 0.4, 'o'], [1.15, 0.4], [1.45, G.cyaw]],
  ayaw: [[0.72, 0], [0.92, -0.2]],
  rg: [[0.95, G.rg], [1.04, [-0.3, -0.12, 0.2]], [1.45, G.rg, 'io', [-0.22, -0.1, 0.15]]],
  rgw: [[0, FLANK]],
  rw: [[0.97, 0], [1.08, 1, 'o'], [1.15, 1], [1.3, 0]],
  re: [[0.95, G.re], [1.02, [-1, 0.05, 0]], [1.15, [-1, 0.05, 0]], [1.45, G.re]],
}
// adversaire (son propre repère : il regarde vers +z, placé en face)
export const ESQ_OPP = {
  rg: [[0.13, G.rg], [0.34, [0.06, 0.12, 0.6], 'o'], [0.42, [0.06, 0.12, 0.6]], [0.68, G.rg]],
  rgw: [[0, [0.12, 1.5, 0.98]]],
  rw: [[0.16, 0], [0.34, 1, 'o'], [0.42, 1], [0.6, 0]],
  rroll: [[0.13, 0], [0.34, 1, 'o'], [0.42, 1], [0.66, 0]],
  rsh: [[0.13, 0], [0.34, 1, 'o'], [0.42, 1], [0.66, 0]],
  pyaw: [[0.13, G.pyaw], [0.34, -0.2, 'o'], [0.42, -0.2], [0.68, G.pyaw]],
  cyaw: [[0.13, G.cyaw], [0.34, 0.05, 'o'], [0.42, 0.05], [0.68, G.cyaw]],
  rf: [[0.13, G.rf], [0.34, [G.rf[0], G.rf[1], G.rf[2] + 0.4, 0.85], 'o'], [0.42, [G.rf[0], G.rf[1], G.rf[2] + 0.4, 0.85]], [0.68, G.rf]],
  hz: [[0.13, 0], [0.34, 0.14], [0.42, 0.14], [0.68, 0.1]],
  lean: [[0.13, G.lean], [0.34, 0.24], [0.42, 0.24], [0.68, G.lean]],
}

// Direct (2) : talon, puis hanche, puis bras (le bras part en dernier)
const RFP = [G.rf[0] + 0.01, G.rf[1] + 0.01, G.rf[2] + 0.55, 0.95]
export const DIRECT = {
  rf: [[0.1, G.rf], [0.24, RFP, 'o'], [0.4, RFP], [0.62, G.rf]],
  pyaw: [[0.12, G.pyaw], [0.27, -0.05, 'o'], [0.4, -0.05], [0.62, G.pyaw]],
  cyaw: [[0.14, G.cyaw], [0.3, 0.22, 'o'], [0.4, 0.22], [0.62, G.cyaw]],
  hx: [[0.12, G.hx], [0.28, 0.02], [0.4, 0.02], [0.62, G.hx]],
  hz: [[0.12, 0], [0.28, 0.07], [0.4, 0.07], [0.62, 0]],
  hy: [[0.12, G.hy], [0.28, 0.86], [0.4, 0.86], [0.62, G.hy]],
  lean: [[0.12, G.lean], [0.3, 0.2], [0.4, 0.2], [0.62, G.lean]],
  rg: [[0.17, G.rg], [0.32, [0.02, 0.12, 0.8], 'o'], [0.4, [0.02, 0.12, 0.8]], [0.6, G.rg]],
  re: [[0.17, G.re], [0.28, [-0.05, -1, 0.1]], [0.42, [-0.05, -1, 0.1]], [0.6, G.re]],
  rroll: [[0.17, 0], [0.32, 1, 'o'], [0.4, 1], [0.58, 0]],
  rsh: [[0.17, 0], [0.32, 1, 'o'], [0.4, 1], [0.6, 0]],
  lg: [[0, G.lg], [0.3, [0.07, 0.16, 0.24]], [0.42, [0.07, 0.16, 0.24]], [0.6, G.lg]],
  lf: [[0.12, G.lf], [0.28, [G.lf[0], G.lf[1], G.lf[2] - 0.05, 0]], [0.42, [G.lf[0], G.lf[1], G.lf[2] - 0.05, 0]], [0.62, G.lf]],
}

// 1-2 puis pas arrière (le 2 part pendant que le 1 revient)
const LJ = [0.0, 0.2, 0.8], RD = [0.02, 0.19, 0.82]
const RFB = [G.rf[0], G.rf[1] - 0.25, G.rf[2], G.rf[3]], LFB = [G.lf[0], G.lf[1] - 0.25, G.lf[2], 0]
const LFT = [G.lf[0], G.lf[1], G.lf[2] - 0.05, 0]
export const C12B = {
  lg: [[0.1, G.lg], [0.27, LJ, 'o'], [0.32, LJ], [0.5, G.lg]],
  lroll: [[0.1, 0], [0.27, 1, 'o'], [0.32, 1], [0.48, 0]],
  lsh: [[0.1, 0], [0.27, 1, 'o'], [0.32, 1], [0.5, 0]],
  le: [[0.1, G.le], [0.22, [0.05, -1, 0.1]], [0.36, [0.05, -1, 0.1]], [0.5, G.le]],
  rg: [[0.37, G.rg], [0.52, RD, 'o'], [0.58, RD], [0.78, G.rg]],
  rroll: [[0.37, 0], [0.52, 1, 'o'], [0.58, 1], [0.76, 0]],
  rsh: [[0.37, 0], [0.52, 1, 'o'], [0.58, 1], [0.78, 0]],
  re: [[0.37, G.re], [0.48, [-0.05, -1, 0.1]], [0.6, [-0.05, -1, 0.1]], [0.78, G.re]],
  pyaw: [[0.1, G.pyaw], [0.27, -0.66, 'o'], [0.32, -0.66], [0.47, -0.05, 'o'], [0.58, -0.05], [0.8, G.pyaw]],
  cyaw: [[0.1, G.cyaw], [0.27, -0.32, 'o'], [0.32, -0.3], [0.5, 0.22, 'o'], [0.58, 0.22], [0.8, G.cyaw]],
  hz: [[0.1, 0], [0.27, 0.03], [0.32, 0.03], [0.47, 0.07], [0.58, 0.07], [0.8, 0], [0.85, 0], [1.13, -0.25]],
  hx: [[0.32, G.hx], [0.47, 0.02], [0.58, 0.02], [0.8, G.hx]],
  hy: [[0.32, G.hy], [0.47, 0.86], [0.58, 0.86], [0.8, G.hy]],
  lean: [[0.32, G.lean], [0.5, 0.2], [0.58, 0.2], [0.8, G.lean]],
  hpitch: [[0.1, G.hpitch], [0.27, 0.26], [0.5, 0.26], [0.8, G.hpitch]],
  rf: [[0.3, G.rf], [0.44, RFP, 'o'], [0.58, RFP], [0.8, G.rf], [0.85, G.rf], [1.0, RFB]],
  lf: [[0.32, G.lf], [0.47, LFT], [0.58, LFT], [0.8, G.lf], [0.98, G.lf], [1.13, LFB]],
}

// Jab avec petit pas glissé avant : le pied avant glisse pendant que le poing part, le pied arrière suit
const STEPJ = 0.12
export const JABS = {
  ...JAB,
  lf: [[0.1, G.lf], [0.27, [G.lf[0], G.lf[1] + STEPJ, G.lf[2], 0], 'o']],
  rf: [[0.3, G.rf], [0.46, [G.rf[0], G.rf[1] + STEPJ, G.rf[2], G.rf[3]]]],
  hz: [[0.1, 0], [0.27, 0.07, 'o'], [0.46, STEPJ]],
}
// 1-2 puis sortie en pas arrière, enchaînée dès que le 2 revient
const STEPB = 0.3
const RFB2 = [G.rf[0], G.rf[1] - STEPB, G.rf[2], G.rf[3]], LFB2 = [G.lf[0], G.lf[1] - STEPB, G.lf[2], 0]
const LGC = [-0.03, 0.25, 0.22]
export const C12B2 = {
  ...C12B,
  lg: [[0.1, G.lg], [0.27, LJ, 'o'], [0.32, LJ], [0.5, LGC], [0.64, LGC], [0.82, G.lg]],
  rg: [[0.42, G.rg], [0.57, RD, 'o'], [0.63, RD], [0.82, G.rg]],
  rroll: [[0.42, 0], [0.57, 1, 'o'], [0.63, 1], [0.8, 0]],
  rsh: [[0.42, 0], [0.57, 1, 'o'], [0.63, 1], [0.82, 0]],
  re: [[0.42, G.re], [0.52, [-0.05, -1, 0.1]], [0.64, [-0.05, -1, 0.1]], [0.82, G.re]],
  pyaw: [[0.1, G.pyaw], [0.27, -0.66, 'o'], [0.34, -0.66], [0.5, -0.05, 'o'], [0.63, -0.05], [0.84, G.pyaw]],
  cyaw: [[0.1, G.cyaw], [0.27, -0.32, 'o'], [0.34, -0.3], [0.54, 0.22, 'o'], [0.63, 0.22], [0.84, G.cyaw]],
  hx: [[0.34, G.hx], [0.5, 0.02], [0.63, 0.02], [0.84, G.hx]],
  hy: [[0.34, G.hy], [0.5, 0.86], [0.63, 0.86], [0.84, G.hy]],
  lean: [[0.34, G.lean], [0.54, 0.2], [0.63, 0.2], [0.84, G.lean]],
  hz: [[0.1, 0], [0.27, 0.03], [0.34, 0.03], [0.5, 0.07], [0.63, 0.07], [0.74, 0.02], [1.02, -STEPB]],
  rf: [[0.32, G.rf], [0.46, RFP, 'o'], [0.63, RFP], [0.72, G.rf], [0.88, RFB2]],
  lf: [[0.34, G.lf], [0.5, LFT], [0.63, LFT], [0.72, G.lf], [0.84, G.lf], [1.02, LFB2]],
}

/** décale un enchaînement dans le temps et vers l'avant (pieds + bassin) */
export function shift(clip, dt, dz) {
  const out = {}
  for (const k in clip) out[k] = clip[k].map(([t, v, ...r]) => {
    let nv = v
    if ((k === 'lf' || k === 'rf') && dz) nv = [v[0], v[1] + dz, v[2], v[3]]
    if (k === 'hz' && dz) nv = v + dz
    return [t + dt, nv, ...r]
  })
  return out
}
export function concat(a, b) {
  const out = { ...a }
  for (const k in b) out[k] = [...(a[k] ?? []), ...b[k]]
  return out
}
export const JABS2 = concat(JABS, shift(JABS, 0.58, STEPJ))

// ---------- Lot 2 ----------
// Direct sur place : talon, hanche, puis bras
const LGD = [-0.03, 0.25, 0.22]
export const DIRECT2 = {
  rf: [[0.06, G.rf], [0.2, RFP, 'o'], [0.36, RFP], [0.56, G.rf]],
  pyaw: [[0.08, G.pyaw], [0.24, -0.05, 'o'], [0.36, -0.05], [0.58, G.pyaw]],
  cyaw: [[0.1, G.cyaw], [0.28, 0.22, 'o'], [0.36, 0.22], [0.58, G.cyaw]],
  hx: [[0.08, G.hx], [0.24, 0.02], [0.36, 0.02], [0.58, G.hx]],
  hz: [[0.08, 0], [0.24, 0.07], [0.36, 0.07], [0.58, 0]],
  hy: [[0.08, G.hy], [0.24, 0.86], [0.36, 0.86], [0.58, G.hy]],
  lean: [[0.08, G.lean], [0.28, 0.2], [0.36, 0.2], [0.58, G.lean]],
  rg: [[0.16, G.rg], [0.31, RD, 'o'], [0.37, RD], [0.56, G.rg]],
  re: [[0.16, G.re], [0.26, [-0.05, -1, 0.1]], [0.38, [-0.05, -1, 0.1]], [0.56, G.re]],
  rroll: [[0.16, 0], [0.31, 1, 'o'], [0.37, 1], [0.54, 0]],
  rsh: [[0.16, 0], [0.31, 1, 'o'], [0.37, 1], [0.56, 0]],
  lg: [[0.1, G.lg], [0.28, LGD], [0.38, LGD], [0.56, G.lg]],
  lf: [[0.08, G.lf], [0.24, LFT], [0.36, LFT], [0.58, G.lf]],
}
// Crochet avant à la tête : pied avant qui pivote, hanche à droite, coude à hauteur du poing
const HK = [-0.01, 0.2, 0.53], HKC = [0.34, 0.22, 0.3]
const LFH = [G.lf[0], G.lf[1], G.lf[2] - 0.6, 0.55]
export const HOOK3 = {
  lf: [[0.08, G.lf], [0.24, LFH, 'o'], [0.34, LFH], [0.56, G.lf]],
  pyaw: [[0.08, G.pyaw], [0.24, -1.0, 'o'], [0.34, -1.0], [0.56, G.pyaw]],
  cyaw: [[0.1, G.cyaw], [0.27, -0.45, 'o'], [0.34, -0.45], [0.56, G.cyaw]],
  hx: [[0.08, G.hx], [0.24, -0.04], [0.34, -0.04], [0.56, G.hx]],
  lg: [[0.12, G.lg], [0.28, HK, 'o', HKC], [0.34, HK], [0.56, G.lg, 'io', HKC]],
  le: [[0.12, G.le], [0.22, [1, 0.25, -0.3]], [0.36, [1, 0.25, -0.3]], [0.56, G.le]],
  lsh: [[0.12, 0], [0.28, 0.8], [0.34, 0.8], [0.56, 0]],
  hpitch: [[0.1, G.hpitch], [0.27, 0.26], [0.34, 0.26], [0.56, G.hpitch]],
}
// Esquive à gauche : genoux fléchis, poids sur la jambe avant, tête au-dessus du genou gauche
export const SLIPL = {
  hy: [[0.1, G.hy], [0.3, 0.8], [0.45, 0.8], [0.68, G.hy]],
  hx: [[0.1, G.hx], [0.3, 0.05], [0.45, 0.05], [0.68, G.hx]],
  roll: [[0.1, 0], [0.3, 0.3], [0.45, 0.3], [0.68, 0]],
  lean: [[0.1, G.lean], [0.3, 0.2], [0.45, 0.2], [0.68, G.lean]],
}
// Esquive à gauche v2 : épaules qui tournent un peu à droite (charge le contre du droit),
// genoux fléchis, poids sur la jambe avant, tête au-dessus du genou gauche
export const SLIPL2 = {
  hy: [[0.08, G.hy], [0.26, 0.81], [0.44, 0.81], [0.66, G.hy]],
  hx: [[0.08, G.hx], [0.26, 0.1], [0.44, 0.1], [0.66, G.hx]],
  hz: [[0.08, 0], [0.26, 0.05], [0.44, 0.05], [0.66, 0]],
  roll: [[0.08, 0], [0.26, 0.4], [0.44, 0.4], [0.66, 0]],
  lean: [[0.08, G.lean], [0.26, 0.26], [0.44, 0.26], [0.66, G.lean]],
  cyaw: [[0.08, G.cyaw], [0.26, -0.38], [0.44, -0.38], [0.66, G.cyaw]],
  pyaw: [[0.08, G.pyaw], [0.26, -0.68], [0.44, -0.68], [0.66, G.pyaw]],
  rf: [[0.08, G.rf], [0.26, [G.rf[0], G.rf[1], G.rf[2], 0.7]], [0.44, [G.rf[0], G.rf[1], G.rf[2], 0.7]], [0.66, G.rf]],
}

// ---------- Lot 3 ----------
// Uppercut arrière : charge, talon + hanche qui montent, bras plié paume vers soi
const UPD = [-0.07, 0.06, 0.12], UPE = [-0.02, 0.17, 0.3]
export const UPPER6 = {
  hy: [[0.06, G.hy], [0.18, 0.83], [0.32, 0.9, 'o'], [0.4, 0.9], [0.58, G.hy]],
  rg: [[0.06, G.rg], [0.18, UPD], [0.32, UPE, 'o'], [0.4, UPE], [0.58, G.rg]],
  re: [[0.06, G.re], [0.2, [-0.15, -1, 0.1]], [0.4, [-0.15, -1, 0.1]], [0.58, G.re]],
  rroll: [[0.18, 0], [0.32, -0.9], [0.4, -0.9], [0.56, 0]],
  rf: [[0.16, G.rf], [0.3, RFP, 'o'], [0.4, RFP], [0.58, G.rf]],
  pyaw: [[0.18, G.pyaw], [0.31, -0.2, 'o'], [0.4, -0.2], [0.58, G.pyaw]],
  cyaw: [[0.2, G.cyaw], [0.33, 0.12, 'o'], [0.4, 0.12], [0.58, G.cyaw]],
  hz: [[0.06, 0], [0.18, -0.03], [0.32, 0.05], [0.4, 0.05], [0.58, 0]],
  lean: [[0.06, G.lean], [0.18, 0.2], [0.32, 0.12], [0.4, 0.12], [0.58, G.lean]],
  lg: [[0.1, G.lg], [0.3, LGD], [0.4, LGD], [0.56, G.lg]],
}
// Pas glissé avant puis arrière
const SP = 0.25
export const PASG = {
  lf: [[0.1, G.lf], [0.28, [G.lf[0], G.lf[1] + SP, G.lf[2], 0]], [0.62, [G.lf[0], G.lf[1] + SP, G.lf[2], 0]], [0.8, G.lf]],
  rf: [[0.2, G.rf], [0.38, [G.rf[0], G.rf[1] + SP, G.rf[2], G.rf[3]]], [0.52, [G.rf[0], G.rf[1] + SP, G.rf[2], G.rf[3]]], [0.7, G.rf]],
  hz: [[0.1, 0], [0.38, SP], [0.52, SP], [0.8, 0]],
}
// Esquive à droite : poids sur la jambe arrière, épaules un peu vers la gauche, tête au-dessus du genou droit
export const SLIPR = {
  hy: [[0.08, G.hy], [0.26, 0.81], [0.44, 0.81], [0.66, G.hy]],
  hx: [[0.08, G.hx], [0.26, -0.1], [0.44, -0.1], [0.66, G.hx]],
  hz: [[0.08, 0], [0.26, -0.08], [0.44, -0.08], [0.66, 0]],
  roll: [[0.08, 0], [0.26, -0.4], [0.44, -0.4], [0.66, 0]],
  lean: [[0.08, G.lean], [0.26, 0.08], [0.44, 0.08], [0.66, G.lean]],
  cyaw: [[0.08, G.cyaw], [0.26, 0.15], [0.44, 0.15], [0.66, G.cyaw]],
  pyaw: [[0.08, G.pyaw], [0.26, -0.5], [0.44, -0.5], [0.66, G.pyaw]],
  lg: [[0.08, G.lg], [0.26, [0.05, 0.24, 0.17]], [0.44, [0.05, 0.24, 0.17]], [0.66, G.lg]],
}

// Uppercut arrière v2 : le poing descend aux côtes paume vers le ciel, puis MONTE paume vers soi ;
// le corps reste bas (pas de bond), la force vient du talon et de la hanche
const U0 = [-0.11, -0.1, 0.18], U1 = [-0.03, 0.25, 0.34], UC = [-0.03, -0.13, 0.4]
export const UPPER6B = {
  hy: [[0.04, G.hy], [0.2, 0.815], [0.36, 0.83], [0.44, 0.83], [0.66, G.hy]],
  hx: [[0.04, G.hx], [0.2, -0.05], [0.36, 0.03], [0.44, 0.03], [0.66, G.hx]],
  hz: [[0.04, 0], [0.2, -0.02], [0.36, 0.07], [0.44, 0.07], [0.66, 0]],
  roll: [[0.04, 0], [0.2, -0.1], [0.36, 0.04], [0.44, 0.04], [0.66, 0]],
  lean: [[0.04, G.lean], [0.2, 0.2], [0.36, 0.16], [0.44, 0.16], [0.66, G.lean]],
  rf: [[0.18, G.rf], [0.31, RFP, 'o'], [0.44, RFP], [0.66, G.rf]],
  pyaw: [[0.04, G.pyaw], [0.2, -0.68], [0.34, -0.05, 'o'], [0.44, -0.05], [0.66, G.pyaw]],
  cyaw: [[0.04, G.cyaw], [0.2, -0.16], [0.36, 0.25, 'o'], [0.44, 0.25], [0.66, G.cyaw]],
  rg: [[0.04, G.rg], [0.2, U0], [0.37, U1, 'o', UC], [0.44, U1], [0.66, G.rg]],
  re: [[0.04, G.re], [0.2, [-0.25, -1, -0.5]], [0.36, [-0.12, -1, 0]], [0.44, [-0.12, -1, 0]], [0.66, G.re]],
  rroll: [[0.04, 0], [0.18, 1], [0.46, 1], [0.64, 0]],
  lg: [[0.1, G.lg], [0.32, LGD], [0.44, LGD], [0.66, G.lg]],
}
