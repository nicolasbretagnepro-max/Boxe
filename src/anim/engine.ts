/** Moteur d'animation par images clés : on décrit des poses, le moteur interpole. */

export type Num = Record<string, number>

export interface Key<P extends Num> {
  /** durée du passage vers cette pose (ms) */
  go: number
  /** temps d'arrêt sur cette pose (ms) */
  hold?: number
  /** changements par rapport à la pose précédente */
  set: Partial<P>
  /** légende affichée pendant le passage et l'arrêt */
  label?: string
  /** point à mettre en évidence (nom défini par la vue) */
  focus?: string
  /** courbe : 'io' doux (défaut), 'out' explosif puis freine (coups) */
  e?: 'io' | 'out'
}

export interface Timeline<P extends Num> {
  start: P
  keys: Key<P>[]
}

export interface Frame<P extends Num> {
  pose: P
  /** pose au début de l'image clé en cours (pour montrer d'où l'on vient) */
  from: P
  label?: string
  focus?: string
  /** index de l'image clé en cours (pour la pastille 1, 2, 3…) */
  step: number
  total: number
}

export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

/** Poses complètes après chaque image clé */
function resolve<P extends Num>(tl: Timeline<P>): P[] {
  const out: P[] = []
  let cur = { ...tl.start }
  for (const k of tl.keys) {
    cur = { ...cur, ...k.set } as P
    out.push(cur)
  }
  return out
}

export function duration<P extends Num>(tl: Timeline<P>) {
  return tl.keys.reduce((a, k) => a + k.go + (k.hold ?? 0), 0)
}

/** Pose à l'instant t (ms), en boucle */
export function frameAt<P extends Num>(tl: Timeline<P>, t: number): Frame<P> {
  const poses = resolve(tl)
  const total = duration(tl)
  let rest = ((t % total) + total) % total
  let prev = tl.start
  for (let i = 0; i < tl.keys.length; i++) {
    const k = tl.keys[i]
    const target = poses[i]
    if (rest < k.go) {
      const e = (k.e === 'out' ? easeOut : ease)(rest / k.go)
      const pose = {} as Num
      for (const key of Object.keys(target)) {
        const a = prev[key] ?? target[key]
        pose[key] = a + (target[key] - a) * e
      }
      return { pose: pose as P, from: prev, label: k.label, focus: k.focus, step: i, total: tl.keys.length }
    }
    rest -= k.go
    if (rest < (k.hold ?? 0)) return { pose: target, from: prev, label: k.label, focus: k.focus, step: i, total: tl.keys.length }
    rest -= k.hold ?? 0
    prev = target
  }
  const last = tl.keys.length - 1
  return { pose: poses[last], from: poses[last - 1] ?? tl.start, label: tl.keys[last]?.label, focus: tl.keys[last]?.focus, step: last, total: tl.keys.length }
}

/* ---------- Géométrie ---------- */

export type Pt = [number, number]

/** Cinématique inverse à deux segments : position du genou ou du coude.
 *  side = +1 ou -1 choisit de quel côté plie l'articulation. */
export function ik(a: Pt, b: Pt, l1: number, l2: number, side: 1 | -1): Pt {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  let d = Math.hypot(dx, dy)
  const max = l1 + l2 - 0.5
  if (d > max) d = max
  if (d < 1) d = 1
  const cos = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
  const ang = Math.atan2(dy, dx) + side * Math.acos(Math.max(-1, Math.min(1, cos)))
  return [a[0] + l1 * Math.cos(ang), a[1] + l1 * Math.sin(ang)]
}

/** Point au bout d'un segment de longueur l partant de a vers b (limité à l) */
export function reach(a: Pt, b: Pt, l: number): Pt {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const d = Math.hypot(dx, dy)
  if (d <= l) return b
  return [a[0] + (dx / d) * l, a[1] + (dy / d) * l]
}

export const rot = (p: Pt, deg: number, o: Pt = [0, 0]): Pt => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r)
  const x = p[0] - o[0], y = p[1] - o[1]
  return [o[0] + x * c - y * s, o[1] + x * s + y * c]
}

/** Cinématique inverse : des deux positions possibles du coude ou du genou, garde la plus proche de hint */
export function ikHint(a: Pt, b: Pt, l1: number, l2: number, hint: Pt): Pt {
  const p1 = ik(a, b, l1, l2, 1), p2 = ik(a, b, l1, l2, -1)
  const d1 = Math.hypot(p1[0] - hint[0], p1[1] - hint[1]), d2 = Math.hypot(p2[0] - hint[0], p2[1] - hint[1])
  return d1 <= d2 ? p1 : p2
}
