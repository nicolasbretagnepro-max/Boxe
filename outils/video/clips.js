import { GUARD as G } from './rig.js'
// Jab (vitesse réelle, en secondes)
export const JAB = {
  lg: [[0, G.lg], [0.1, G.lg], [0.27, [0.0, 0.11, 0.78], 'o'], [0.34, [0.0, 0.11, 0.78]], [0.58, G.lg]],
  lroll: [[0.1, 0], [0.27, 1, 'o'], [0.34, 1], [0.54, 0]],
  lsh: [[0.1, 0], [0.27, 1, 'o'], [0.34, 1], [0.56, 0]],
  le: [[0.1, G.le], [0.22, [0.05, -1, 0.1]], [0.4, [0.05, -1, 0.1]], [0.58, G.le]],
  cyaw: [[0.1, G.cyaw], [0.27, -0.32, 'o'], [0.34, -0.32], [0.58, G.cyaw]],
  pyaw: [[0.1, G.pyaw], [0.27, -0.66, 'o'], [0.34, -0.66], [0.58, G.pyaw]],
  hdx: [[0.1, 0], [0.27, -0.025], [0.34, -0.025], [0.58, 0]],
  hpitch: [[0.1, G.hpitch], [0.27, 0.26], [0.34, 0.26], [0.58, G.hpitch]],
  hz: [[0.1, 0], [0.27, 0.03], [0.34, 0.03], [0.58, 0]],
  rg: [[0, G.rg], [0.27, [-0.07, 0.15, 0.2]], [0.5, [-0.07, 0.15, 0.2]], [0.6, G.rg]],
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
