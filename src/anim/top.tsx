import { rot, type Pt, type Timeline } from './engine'

/** Vue de dessus, l'adversaire est en haut. Pied gauche (avant) en rouge, pied droit en gris.
 *  Tout est décrit dans le repère de la garde, ancrée sur le pied avant. */
export type TopPose = {
  ax: number; ay: number; r: number // ancre (pied avant) et orientation de la garde
  fdx: number; fdy: number // décalage du pied avant
  bdx: number; bdy: number // décalage du pied arrière
  bx: number // décalage latéral du buste (esquive)
  lf: number // jab : 0 garde, 1 bras tendu
  rf: number // direct : 0 à 1
  rh: number // crochet arrière : 0 à 1
  ghost: number // trace de la position de départ
  opp: number // adversaire visible 0 à 1
  o2: number // direct de l'adversaire 0 à 1
}

export const TOP0: TopPose = { ax: 118, ay: 118, r: 0, fdx: 0, fdy: 0, bdx: 0, bdy: 0, bx: 0, lf: 0, rf: 0, rh: 0, ghost: 0, opp: 0, o2: 0 }

const BACK: Pt = [40, 52]
const BODY: Pt = [22, 30]

function Foot({ at, angle, lead, faint }: { at: Pt; angle: number; lead: boolean; faint?: boolean }) {
  return (
    <g transform={`translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) rotate(${angle.toFixed(1)})`} opacity={faint ? 0.22 : 1}>
      <ellipse rx="10.5" ry="20" className={'a-sole ' + (lead ? 'lead' : 'rear')} />
      {!faint && <text y="5" textAnchor="middle" className="a-ft">{lead ? 'G' : 'D'}</text>}
    </g>
  )
}

export function topGeometry(p: TopPose) {
  const A: Pt = [p.ax, p.ay]
  const W = (q: Pt): Pt => { const r = rot(q, p.r); return [A[0] + r[0], A[1] + r[1]] }
  const front = W([p.fdx, p.fdy])
  const back = W([BACK[0] + p.bdx, BACK[1] + p.bdy])
  const body = W([BODY[0] + p.bx + (p.fdx + p.bdx) / 2, BODY[1] + (p.fdy + p.bdy) / 2])
  const head = W([BODY[0] + p.bx * 1.6 + (p.fdx + p.bdx) / 2, BODY[1] - 6 + (p.fdy + p.bdy) / 2])
  const lsh = W([4 + p.bx + (p.fdx + p.bdx) / 2, 22 + (p.fdy + p.bdy) / 2])
  const rsh = W([40 + p.bx + (p.fdx + p.bdx) / 2, 38 + (p.fdy + p.bdy) / 2])
  const lfist = W([4 + p.bx + (p.fdx + p.bdx) / 2, 6 - 46 * p.lf + (p.fdy + p.bdy) / 2])
  // poing arrière : à la joue ; tendu vers l'avant (direct) ; en arc vers l'avant-gauche (crochet)
  const ox = p.bx + (p.fdx + p.bdx) / 2, oy = (p.fdy + p.bdy) / 2
  const base: Pt = [30, 14]
  const arc = Math.sin(Math.PI * p.rh)
  const rx = base[0] - 18 * p.rf + (-38 * p.rh) + 22 * arc
  const ry = base[1] - 50 * p.rf + (-14 * p.rh) - 14 * arc
  const rfist = W([rx + ox, ry + oy])
  return { front, back, body, head, lsh, rsh, lfist, rfist }
}

export function TopFigure({ p, focus }: { p: TopPose; focus?: string; trail?: TopPose[] }) {
  const g = topGeometry(p)
  const g0 = topGeometry({ ...TOP0, ax: p.ax, ay: p.ay, r: p.r })
  const fp: Record<string, Pt[]> = { front: [g.front], back: [g.back], feet: [g.front, g.back], lead: [g.lfist], rear: [g.rfist], head: [g.head] }
  const opp: Pt = [118, 58]
  return (
    <g>
      {p.opp > 0.01 ? (
        <g opacity={p.opp}>
          <ellipse cx={opp[0]} cy={opp[1]} rx="30" ry="11" className="a-opp" />
          <circle cx={opp[0]} cy={opp[1] + 1} r="9" className="a-opp" />
          <text x={opp[0] + 36} y={opp[1] + 4} className="a-lbl">adversaire</text>
          {p.o2 > 0.01 && (() => {
            const s: Pt = [opp[0] - 16, opp[1] + 10]
            const e: Pt = [s[0] + (g0.head[0] - s[0]) * p.o2, s[1] + (g0.head[1] - s[1]) * p.o2]
            return <><line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} className="a-opptrail" /><circle cx={e[0]} cy={e[1]} r="7.5" className="a-oppglove" /></>
          })()}
        </g>
      ) : <text x={opp[0]} y={opp[1] - 4} textAnchor="middle" className="a-lbl">adversaire ↑</text>}
      {p.ghost > 0.01 && <g opacity={p.ghost}><Foot at={g0.front} angle={0} lead faint /><Foot at={g0.back} angle={45} lead={false} faint /></g>}
      <Foot at={g.back} angle={45 + p.r} lead={false} />
      <Foot at={g.front} angle={p.r} lead />
      <line x1={g.lsh[0]} y1={g.lsh[1]} x2={g.rsh[0]} y2={g.rsh[1]} className="a-shoulders" />
      <line x1={g.lsh[0]} y1={g.lsh[1]} x2={g.lfist[0]} y2={g.lfist[1]} className="a-arm lead" />
      <line x1={g.rsh[0]} y1={g.rsh[1]} x2={g.rfist[0]} y2={g.rfist[1]} className="a-arm rear" />
      <circle cx={g.head[0]} cy={g.head[1]} r="11" className="a-head" />
      <circle cx={g.lfist[0]} cy={g.lfist[1]} r="8" className="a-glove lead" />
      <circle cx={g.rfist[0]} cy={g.rfist[1]} r="8" className="a-glove rear" />
      {focus && fp[focus]?.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r="19" className="a-focus" />)}
    </g>
  )
}

/* ---------- Animations vues de dessus ---------- */

const T = TOP0
const S = 30

export const TOP: Record<string, Timeline<TopPose>> = {
  lateral: {
    start: { ...T, ghost: 0.9 },
    keys: [
      { go: 400, hold: 350, set: {}, label: 'Garde, face à l’adversaire' },
      { go: 420, hold: 250, set: { fdx: -S }, label: '1 · Vers la gauche : le pied gauche part', focus: 'front' },
      { go: 420, hold: 600, set: { ax: T.ax - S, fdx: 0 }, label: '2 · Le droit suit, même écart', focus: 'back' },
      { go: 420, hold: 250, set: { bdx: S }, label: '1 · Vers la droite : le pied droit part', focus: 'back' },
      { go: 420, hold: 900, set: { ax: T.ax, bdx: 0 }, label: '2 · Le gauche suit, jamais croisés', focus: 'front' },
    ],
  },
  carre: {
    start: { ...T, ax: 88, ay: 112 },
    keys: [
      { go: 380, hold: 120, set: { fdy: -S }, label: 'Avance', focus: 'front' },
      { go: 380, hold: 300, set: { ay: 112 - S, fdy: 0 } },
      { go: 380, hold: 120, set: { bdx: S }, label: 'Côté droit', focus: 'back' },
      { go: 380, hold: 300, set: { ax: 88 + S, bdx: 0 } },
      { go: 380, hold: 120, set: { bdy: S }, label: 'Recule', focus: 'back' },
      { go: 380, hold: 300, set: { ay: 112, bdy: 0 } },
      { go: 380, hold: 120, set: { fdx: -S }, label: 'Côté gauche', focus: 'front' },
      { go: 380, hold: 700, set: { ax: 88, fdx: 0 }, label: 'Toujours face au même mur' },
    ],
  },
  pivot: {
    start: { ...T, ax: 112, ay: 104, ghost: 0.9 },
    keys: [
      { go: 400, hold: 400, set: {}, label: 'Le pied gauche reste au sol', focus: 'front' },
      { go: 900, hold: 500, set: { r: -80 }, label: 'Le pied droit balaie derrière toi', focus: 'back' },
      { go: 300, hold: 700, set: {}, label: 'Tu tournes sur la plante du pied gauche', focus: 'front' },
      { go: 900, hold: 600, set: { r: 0 }, label: 'Retour, garde haute' },
    ],
  },
  jabpivot: {
    start: { ...T, ax: 112, ay: 104, opp: 0.8 },
    keys: [
      { go: 400, hold: 250, set: {} },
      { go: 180, hold: 250, set: { lf: 1 }, e: 'out', label: '1 · Jab', focus: 'lead' },
      { go: 200, hold: 250, set: { lf: 0 }, label: '2 · Le poing revient d’abord', focus: 'lead' },
      { go: 700, hold: 600, set: { r: -70 }, label: '3 · Puis pivot sur le pied gauche', focus: 'back' },
      { go: 300, hold: 500, set: {}, label: 'Tu n’es plus dans son axe' },
      { go: 700, hold: 500, set: { r: 0 } },
    ],
  },
  c12piv: {
    start: { ...T, ax: 112, ay: 104, opp: 0.8 },
    keys: [
      { go: 400, hold: 200, set: {} },
      { go: 170, hold: 120, set: { lf: 1 }, e: 'out', label: '1 · Jab', focus: 'lead' },
      { go: 190, hold: 200, set: { lf: 0, rf: 1 }, e: 'out', label: '2 · Direct', focus: 'rear' },
      { go: 200, hold: 150, set: { rf: 0 }, label: 'Les mains reviennent' },
      { go: 650, hold: 500, set: { r: -70 }, label: 'Sortie en pivot : tu n’es plus dans son axe', focus: 'back' },
      { go: 700, hold: 500, set: { r: 0 } },
    ],
  },
  esq4: {
    start: { ...T, ax: 112, ay: 112, opp: 0.9 },
    keys: [
      { go: 300, hold: 150, set: {} },
      { go: 180, hold: 120, set: { lf: 1 }, label: '1-2', focus: 'lead' },
      { go: 180, hold: 120, set: { lf: 0, rf: 1 } },
      { go: 200, hold: 100, set: { rf: 0 } },
      { go: 380, hold: 250, set: { o2: 1, bx: -13 }, label: 'Son 2 arrive : tête à gauche, genoux fléchis', focus: 'head' },
      { go: 250, hold: 100, set: { o2: 0 } },
      { go: 380, hold: 150, set: { fdx: -24, bx: -8 }, label: 'Pas à gauche', focus: 'front' },
      { go: 600, hold: 200, set: { ax: 82, fdx: 0, bx: 0, r: 35 }, label: 'Pivot sur le pied gauche : te voilà sur son côté droit, face à lui', focus: 'back' },
      { go: 260, hold: 500, set: { rh: 1 }, label: 'La rotation lance le crochet droit au corps', focus: 'rear' },
      { go: 260, hold: 300, set: { rh: 0 }, label: 'Garde haute' },
      { go: 800, hold: 500, set: { ax: 112, r: 0 } },
    ],
  },
}
