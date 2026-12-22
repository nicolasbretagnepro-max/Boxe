import { ik, reach, type Pt, type Timeline } from './engine'

/** Vue de profil d'un boxeur droitier (garde orthodoxe), tourné vers la droite.
 *  Côté gauche (avant) en rouge, côté droit (arrière) en gris. */
export type SidePose = {
  hx: number; hy: number // hanches
  ff: number; bf: number // x des chevilles avant / arrière
  bh: number // talon arrière décollé (0 à 1)
  lean: number // inclinaison du buste (degrés, vers l'avant)
  lfx: number; lfy: number // poing avant, par rapport à l'épaule
  rfx: number; rfy: number // poing arrière, par rapport à l'épaule
  tgt: number // cible (post-it) visible 0 à 1
  tx: number // position x de la cible
}

const GROUND = 188
const THIGH = 44, SHIN = 44, TORSO = 62, UPPER = 31, FORE = 31

export const GUARD: SidePose = { hx: 150, hy: 106, ff: 172, bf: 120, bh: 0.5, lean: 8, lfx: 21, lfy: -20, rfx: 13, rfy: -24, tgt: 0, tx: 236 }

export function sideGeometry(p: SidePose) {
  const hip: Pt = [p.hx, p.hy]
  const r = (p.lean * Math.PI) / 180
  const sh: Pt = [hip[0] + Math.sin(r) * TORSO, hip[1] - Math.cos(r) * TORSO]
  const head: Pt = [sh[0] + Math.sin(r) * 21 + 3, sh[1] - Math.cos(r) * 21]
  const fa: Pt = [p.ff, GROUND - 4]
  const ba: Pt = [p.bf, GROUND - 4 - p.bh * 6]
  const fk = ik(hip, fa, THIGH, SHIN, -1)
  const bk = ik(hip, ba, THIGH, SHIN, -1)
  const lsh: Pt = [sh[0] + 2, sh[1] + 2]
  const rsh: Pt = [sh[0] - 5, sh[1] + 1]
  const lf = reach(lsh, [lsh[0] + p.lfx, lsh[1] + p.lfy], UPPER + FORE - 1)
  const rf = reach(rsh, [rsh[0] + p.rfx, rsh[1] + p.rfy], UPPER + FORE - 1)
  const le = ik(lsh, lf, UPPER, FORE, 1)
  const re = ik(rsh, rf, UPPER, FORE, 1)
  const ftoe: Pt = [fa[0] + 17, GROUND - 1]
  const btoe: Pt = [ba[0] + 15, GROUND - 1]
  return { hip, sh, head, fa, ba, fk, bk, lsh, rsh, lf, rf, le, re, ftoe, btoe }
}

const L = (a: Pt, b: Pt) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`
const LL = (a: Pt, b: Pt, c: Pt) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${c[0].toFixed(1)} ${c[1].toFixed(1)}`

export function SideFigure({ p, focus }: { p: SidePose; focus?: string }) {
  const g = sideGeometry(p)
  const fp: Record<string, Pt[]> = {
    lead: [g.lf], rear: [g.rf], hands: [g.lf, g.rf], chin: [[g.head[0] + 6, g.head[1] + 10]],
    elbows: [g.le], feet: [g.fa, g.ba], front: [g.fa], back: [g.ba], heel: [g.ba],
  }
  return (
    <g>
      <line x1="12" y1={GROUND} x2="308" y2={GROUND} className="a-ground" />
      {p.tgt > 0.01 && (
        <g opacity={p.tgt}>
          <rect x={p.tx - 2} y={g.head[1] - 14} width="6" height="28" rx="2" className="a-target" />
          <text x={p.tx + 10} y={g.head[1] + 4} className="a-lbl">cible</text>
        </g>
      )}
      {/* côté arrière, derrière */}
      <path d={LL(g.hip, g.bk, g.ba)} className="a-limb rear" />
      <path d={L(g.ba, g.btoe)} className="a-foot rear" />
      <path d={LL(g.rsh, g.re, g.rf)} className="a-limb rear" />
      <circle cx={g.rf[0]} cy={g.rf[1]} r="9" className="a-glove rear" />
      {/* corps */}
      <path d={L(g.hip, g.sh)} className="a-torso" />
      <circle cx={g.head[0]} cy={g.head[1]} r="13" className="a-head" />
      {/* côté avant, devant */}
      <path d={LL(g.hip, g.fk, g.fa)} className="a-limb lead" />
      <path d={L(g.fa, g.ftoe)} className="a-foot lead" />
      <path d={LL(g.lsh, g.le, g.lf)} className="a-limb lead" />
      <circle cx={g.lf[0]} cy={g.lf[1]} r="9.5" className="a-glove lead" />
      {focus && fp[focus]?.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r="17" className="a-focus" />)}
    </g>
  )
}

/* ---------- Animations de profil ---------- */

const G = GUARD
const JAB = { lfx: 62, lfy: -21, lean: 12 }
const HOME = { lfx: G.lfx, lfy: G.lfy, lean: G.lean }

export const SIDE: Record<string, Timeline<SidePose>> = {
  garde: {
    start: G,
    keys: [
      { go: 500, hold: 1100, set: { hy: 108 }, label: 'Pieds largeur d’épaules, talon arrière décollé', focus: 'feet' },
      { go: 500, hold: 1100, set: { hy: 106 }, label: 'Poings aux pommettes', focus: 'hands' },
      { go: 500, hold: 1100, set: { hy: 108 }, label: 'Coudes collés aux côtes', focus: 'elbows' },
      { go: 500, hold: 1100, set: { hy: 106 }, label: 'Menton baissé, épaules relâchées', focus: 'chin' },
    ],
  },
  pas: {
    start: G,
    keys: [
      { go: 450, hold: 250, set: { ff: G.ff + 28, hx: G.hx + 14 }, label: '1 · Le pied avant glisse', focus: 'front' },
      { go: 450, hold: 700, set: { bf: G.bf + 28, hx: G.hx + 28 }, label: '2 · L’arrière suit, même écart', focus: 'back' },
      { go: 450, hold: 250, set: { bf: G.bf, hx: G.hx + 14 }, label: '1 · Pour reculer : le pied arrière part', focus: 'back' },
      { go: 450, hold: 900, set: { ff: G.ff, hx: G.hx }, label: '2 · L’avant suit', focus: 'front' },
    ],
  },
  jab: {
    start: { ...G, tgt: 1 },
    keys: [
      { go: 600, hold: 500, set: {}, label: 'Main droite collée à la joue', focus: 'rear' },
      { go: 220, hold: 350, set: JAB, label: 'Tout droit, paume vers le sol', focus: 'lead' },
      { go: 220, hold: 700, set: HOME, label: 'Retour aussi vite, même chemin', focus: 'lead' },
      { go: 220, hold: 250, set: JAB },
      { go: 220, hold: 900, set: HOME, label: 'La droite n’a pas bougé', focus: 'rear' },
    ],
  },
  jabav: {
    start: { ...G, tgt: 1, tx: 262 },
    keys: [
      { go: 600, hold: 400, set: {}, label: 'Cible hors de portée' },
      { go: 300, hold: 350, set: { ...JAB, ff: G.ff + 26, hx: G.hx + 12 }, label: '1 · Le poing part, le pied avant glisse', focus: 'lead' },
      { go: 300, hold: 300, set: { ...HOME, bf: G.bf + 26, hx: G.hx + 26 }, label: '2 · Le pied arrière suit', focus: 'back' },
      { go: 550, hold: 900, set: { ff: G.ff, bf: G.bf, hx: G.hx }, label: 'Reviens à ta place en pas glissés' },
    ],
  },
  jabrec: {
    start: { ...G, tgt: 1, tx: 236 },
    keys: [
      { go: 500, hold: 300, set: {}, label: 'Il avance sur toi' },
      { go: 280, hold: 200, set: { bf: G.bf - 26, hx: G.hx - 12 }, label: '1 · Le pied arrière recule', focus: 'back' },
      { go: 280, hold: 400, set: { ...JAB, lfx: 58, ff: G.ff - 26, hx: G.hx - 26 }, label: '2 · Jab pendant que l’avant suit', focus: 'lead' },
      { go: 250, hold: 500, set: HOME, label: 'Même écart de pieds' },
      { go: 550, hold: 700, set: { ff: G.ff, bf: G.bf, hx: G.hx } },
    ],
  },
  djab: {
    start: { ...G, tgt: 1 },
    keys: [
      { go: 500, hold: 300, set: {} },
      { go: 170, hold: 120, set: { lfx: 44, lean: 10 }, label: '1 · Jab court : il mesure', focus: 'lead' },
      { go: 140, hold: 60, set: { lfx: 30 }, label: 'Retour à mi-chemin seulement' },
      { go: 200, hold: 450, set: JAB, label: '2 · Jab complet : il touche', focus: 'lead' },
      { go: 220, hold: 900, set: HOME, label: '« ta-TAM »' },
    ],
  },
}
