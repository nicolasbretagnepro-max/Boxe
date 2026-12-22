import { ikHint, rot, type Pt, type Timeline } from './engine'

/** Vue de face « comme dans un miroir » : ta main gauche (avant, rouge) est à gauche de l'écran.
 *  La profondeur (z) fait grossir les gants qui viennent vers toi.
 *  Le gant jaune est le coup de l'adversaire. */
export type FrontPose = {
  cx: number // centre du corps
  cr: number // flexion des jambes 0 à 1
  ln: number // inclinaison latérale (degrés, + vers la droite de l'écran)
  tw: number // rotation du buste : + l'épaule arrière avance (direct), - l'épaule avant avance
  sr: number // épaule avant montée contre le menton 0 à 1
  hx: number // décalage de la tête
  lfx: number; rfx: number; rh: number // pieds, talon arrière décollé
  lgx: number; lgy: number; lgz: number // gant avant (gauche)
  rgx: number; rgy: number; rgz: number // gant arrière (droit)
  lex: number; ley: number; rex: number; rey: number // où plier les coudes (par rapport aux épaules)
  ox: number; oy: number; oz: number // coup adverse : cible (ox, oy), progression oz (0 : absent, 1 : arrivé)
  os: number // côté d'où il vient : 1 droite de l'écran (son bras gauche), -1 gauche (son bras droit)
  oh: number // 1 : crochet (le gant est en ox, oy, le bras vient du côté)
}

const GROUND = 206
const TORSO = 64, THIGH = 46, SHIN = 46, UPPER = 35, FORE = 34

export const F0: FrontPose = {
  cx: 120, cr: 0.1, ln: 0, tw: 0, sr: 0, hx: 0, lfx: 98, rfx: 146, rh: 0.3,
  lgx: 99, lgy: 37, lgz: 0.25, rgx: 141, rgy: 40, rgz: 0.15,
  lex: -1, ley: 24, rex: 1, rey: 24, ox: 0, oy: 0, oz: 0, os: 1, oh: 0,
}

export function frontGeometry(p: FrontPose) {
  const hip: Pt = [p.cx + p.ln * 0.5, 120 + p.cr * 34]
  const neck: Pt = rot([hip[0], hip[1] - TORSO], p.ln, hip)
  const W = 25 * (1 - 0.3 * Math.min(1, Math.abs(p.tw)))
  const sc: Pt = [neck[0] - p.tw * 5, neck[1]]
  const lsh: Pt = [...rot([sc[0] - W, sc[1]], p.ln * 0.6, sc)] as Pt
  lsh[1] -= p.sr * 10
  const rsh = rot([sc[0] + W, sc[1]], p.ln * 0.6, sc)
  const head: Pt = [...rot([neck[0], neck[1] - 26], p.ln * 0.5, neck)] as Pt
  head[0] += p.hx + p.sr * 3
  head[1] += p.sr * 3
  const lhip: Pt = [hip[0] - 13, hip[1]], rhip: Pt = [hip[0] + 13, hip[1]]
  const lft: Pt = [p.lfx, GROUND + 2], rft: Pt = [p.rfx, GROUND - p.rh * 5]
  const kh = 6 + p.cr * 26
  const lk = ikHint(lhip, lft, THIGH, SHIN, [lhip[0] - kh, (lhip[1] + lft[1]) / 2])
  const rk = ikHint(rhip, rft, THIGH, SHIN, [rhip[0] + kh, (rhip[1] + rft[1]) / 2])
  // bras vus de face : le coude est placé (vers les côtes en garde) puis s'aligne quand le bras se tend vers toi
  const arm = (sh: Pt, g: Pt, z: number, hint: Pt): Pt => {
    const bent: Pt = [sh[0] + hint[0], sh[1] + hint[1]]
    const straight: Pt = [(sh[0] + g[0]) / 2, (sh[1] + g[1]) / 2 + 3]
    const k = Math.min(1, Math.max(0, (z - 0.35) / 0.55))
    return [bent[0] + (straight[0] - bent[0]) * k, bent[1] + (straight[1] - bent[1]) * k]
  }
  // les gants suivent le corps quand il fléchit ou s'incline
  const fdx = (head[0] - 120 - p.hx * 0.3) * 0.8, fdy = p.cr * 34
  const lg: Pt = [p.lgx + fdx, p.lgy + fdy], rg: Pt = [p.rgx + fdx, p.rgy + fdy]
  const le = arm(lsh, lg, p.lgz, [p.lex, p.ley])
  const re = arm(rsh, rg, p.rgz, [p.rex, p.rey])
  return { hip, neck, lsh, rsh, head, lhip, rhip, lft, rft, lk, rk, lg, rg, le, re }
}

const P = (...pts: Pt[]) => 'M' + pts.map(q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L')

export function FrontFigure({ p, focus, trail }: { p: FrontPose; focus?: string; trail?: FrontPose[] }) {
  const g = frontGeometry(p)
  const gl = 11 * (1 + 0.75 * p.lgz), gr = 11 * (1 + 0.75 * p.rgz)
  const leadArm = (
    <g key="l">
      <path d={P(g.lsh, g.le, g.lg)} className="a-limb lead" style={{ strokeWidth: 10 + 3 * p.lgz }} />
      <circle cx={g.lg[0]} cy={g.lg[1]} r={gl} className="a-glove lead" />
      <circle cx={g.lg[0]} cy={g.lg[1]} r={gl} className="a-gloveline" />
    </g>
  )
  const rearArm = (
    <g key="r">
      <path d={P(g.rsh, g.re, g.rg)} className="a-limb rear" style={{ strokeWidth: 10 + 3 * p.rgz }} />
      <circle cx={g.rg[0]} cy={g.rg[1]} r={gr} className="a-glove rear" />
      <circle cx={g.rg[0]} cy={g.rg[1]} r={gr} className="a-gloveline" />
    </g>
  )
  const fp: Record<string, Pt[]> = {
    lead: [g.lg], rear: [g.rg], hands: [g.lg, g.rg], head: [g.head], shoulder: [g.lsh], knees: [g.lk, g.rk], feet: [g.lft, g.rft], heel: [g.rft],
  }
  return (
    <g>
      <ellipse cx={(g.lft[0] + g.rft[0]) / 2} cy={GROUND + 4} rx="62" ry="6" className="a-shadow" />
      {trail?.map((q, i) => {
        const h = frontGeometry(q)
        return <g key={i} opacity={0.12 + 0.08 * i}>
          <circle cx={h.lg[0]} cy={h.lg[1]} r={11 * (1 + 0.75 * q.lgz)} className="a-glove lead" />
          <circle cx={h.rg[0]} cy={h.rg[1]} r={11 * (1 + 0.75 * q.rgz)} className="a-glove rear" />
        </g>
      })}
      {/* jambes */}
      <path d={P(g.rhip, g.rk, g.rft)} className="a-limb rear" />
      <path d={P(g.lhip, g.lk, g.lft)} className="a-limb lead" />
      <path d={P([g.rft[0] - 2, g.rft[1] + 2], [g.rft[0] + 12, g.rft[1] + 3])} className="a-foot rear" />
      <path d={P([g.lft[0] + 2, g.lft[1] + 2], [g.lft[0] - 12, g.lft[1] + 3])} className="a-foot lead" />
      {/* buste : épaules, taille, bassin */}
      <path d={P(g.lsh, g.rsh, [g.rhip[0] - 1, g.rhip[1] - 14], [g.lhip[0] + 1, g.lhip[1] - 14]) + 'Z'} className="a-chest" />
      <path d={P([g.lhip[0] + 1, g.lhip[1] - 16], [g.rhip[0] - 1, g.rhip[1] - 16], [g.rhip[0] + 5, g.rhip[1] + 10], [g.lhip[0] - 5, g.lhip[1] + 10]) + 'Z'} className="a-shorts" />
      <path d={P(g.neck, [g.head[0], g.head[1] + 8])} className="a-neck" />
      <circle cx={g.head[0]} cy={g.head[1]} r="15" className="a-head" />
      {/* bras devant le buste ; le gant le plus proche passe devant */}
      {p.lgz >= p.rgz ? <>{rearArm}{leadArm}</> : <>{leadArm}{rearArm}</>}
      {p.oz > 0.02 && (p.oh ? (() => {
        // crochet adverse : le bras arrive par le côté
        const s: Pt = [p.os > 0 ? 238 : 2, p.oy + 16], e: Pt = [p.ox, p.oy]
        const dx = e[0] - s[0], dy = e[1] - s[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d
        const sleeve = `M${s[0] + nx * 13} ${s[1] + ny * 13}L${e[0] + nx * 7} ${e[1] + ny * 7}L${e[0] - nx * 7} ${e[1] - ny * 7}L${s[0] - nx * 13} ${s[1] - ny * 13}Z`
        return (
          <g opacity={Math.min(1, p.oz * 3)}>
            <path d={sleeve} className="a-oppsleeve" />
            <circle cx={e[0]} cy={e[1]} r="13" className="a-oppglove" />
            <circle cx={e[0]} cy={e[1]} r="13" className="a-gloveline" />
          </g>
        )
      })() : (
        // coup droit adverse : il vient vers toi, le gant grossit à l'endroit visé
        <g>
          {p.oz < 0.97 && <circle cx={p.ox} cy={p.oy} r="15" className="a-oppzone" />}
          <circle cx={p.ox} cy={p.oy} r={4 + 10 * p.oz} className="a-oppglove" opacity={0.35 + 0.65 * p.oz} />
          <circle cx={p.ox} cy={p.oy} r={4 + 10 * p.oz} className="a-gloveline" />
        </g>
      ))}
      {focus && fp[focus]?.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r="20" className="a-focus" />)}
    </g>
  )
}

/* ---------- Animations de face ---------- */

const F = F0
const GUARD = { lgx: F.lgx, lgy: F.lgy, lgz: F.lgz, rgx: F.rgx, rgy: F.rgy, rgz: F.rgz, lex: F.lex, ley: F.ley, rex: F.rex, rey: F.rey, tw: 0, sr: 0, cr: F.cr, ln: 0, hx: 0, rh: F.rh }
const JAB = { lgx: 110, lgy: 56, lgz: 1, tw: -0.35, sr: 0.6, rh: 0.3 }
const CROSS = { rgx: 130, rgy: 58, rgz: 1, tw: 0.7, rh: 1, lgx: 104, lgy: 42 }
const HOOK3 = { lgx: 140, lgy: 44, lgz: 0.5, lex: 4, ley: -6, tw: 0.45, rh: 0.6 }
const HOOK4 = { rgx: 98, rgy: 44, rgz: 0.5, rex: -4, rey: -6, tw: -0.5, rh: 1 }
const UP6 = { rgx: 128, rgy: 40, rgz: 0.45, rex: -8, rey: 34, tw: 0.4, rh: 1, cr: 0.05 }

export const FRONT: Record<string, Timeline<FrontPose>> = {
  hook3: {
    start: F,
    keys: [
      { go: 450, hold: 350, set: {} },
      { go: 260, hold: 200, set: { lgx: 92, lgy: 42, lgz: 0.3, lex: -16, ley: -2, tw: -0.15 }, label: 'Le coude monte à hauteur du poing', focus: 'lead' },
      { go: 220, hold: 450, set: HOOK3, e: 'out', label: 'Le buste tourne, le bras reste plié à 90°', focus: 'lead' },
      { go: 300, hold: 700, set: GUARD, label: 'Retour en garde, menton protégé' },
    ],
  },
  hook4: {
    start: F,
    keys: [
      { go: 450, hold: 350, set: {} },
      { go: 260, hold: 200, set: { rgx: 148, rgy: 44, rex: 16, rey: -2, tw: 0.15 }, label: 'Le coude droit monte', focus: 'rear' },
      { go: 220, hold: 450, set: HOOK4, e: 'out', label: 'Rotation du pied arrière et du buste', focus: 'rear' },
      { go: 300, hold: 700, set: GUARD, label: 'Court et près : à garder pour le contact' },
    ],
  },
  upper5: {
    start: F,
    keys: [
      { go: 450, hold: 300, set: {} },
      { go: 320, hold: 200, set: { cr: 0.45, ln: -6, lgx: 100, lgy: 62, lgz: 0.3, lex: -2, ley: 30 }, label: 'Fléchis sur la jambe gauche', focus: 'knees' },
      { go: 230, hold: 450, set: { cr: 0.05, ln: 3, lgx: 112, lgy: 40, lgz: 0.45, lex: 8, ley: 34, tw: -0.3 }, e: 'out', label: 'Les jambes poussent, le poing monte', focus: 'lead' },
      { go: 300, hold: 700, set: GUARD },
    ],
  },
  upper6: {
    start: F,
    keys: [
      { go: 450, hold: 300, set: {} },
      { go: 320, hold: 200, set: { cr: 0.45, ln: 6, rgx: 140, rgy: 64, rgz: 0.3, rex: 2, rey: 30 }, label: 'Fléchis sur la jambe droite', focus: 'knees' },
      { go: 230, hold: 450, set: UP6, e: 'out', label: 'Rotation et poussée : il monte au centre', focus: 'rear' },
      { go: 300, hold: 700, set: GUARD },
    ],
  },
  body3: {
    start: F,
    keys: [
      { go: 450, hold: 300, set: {} },
      { go: 320, hold: 200, set: { cr: 0.55, ln: -4 }, label: 'Descends avec les jambes, pas le buste', focus: 'knees' },
      { go: 230, hold: 450, set: { cr: 0.55, ln: -2, lgx: 136, lgy: 78, lgz: 0.45, lex: -10, ley: 26, tw: 0.4 }, e: 'out', label: 'Crochet au corps, droite à la joue', focus: 'lead' },
      { go: 320, hold: 700, set: GUARD },
    ],
  },
  block: {
    start: F,
    keys: [
      { go: 400, hold: 200, set: {} },
      { go: 300, hold: 0, set: { lgx: 106, lgy: 32, lgz: 0.35, rgx: 134, rgy: 32, rgz: 0.35, sr: 0.3, cr: 0.2, os: -1, ox: 106, oy: 32, oz: 0.5 }, label: 'Gants collés au visage, coudes serrés', focus: 'hands' },
      { go: 200, hold: 400, set: { oz: 1, cr: 0.25 }, label: 'Tu encaisses sur les gants', focus: 'hands' },
      { go: 200, hold: 150, set: { oz: 0 } },
      { go: 200, hold: 350, set: { ...CROSS, sr: 0 }, e: 'out', label: 'Et tu réponds tout de suite', focus: 'rear' },
      { go: 260, hold: 600, set: GUARD },
    ],
  },
  parry: {
    start: F,
    keys: [
      { go: 400, hold: 200, set: {}, label: 'Son jab arrive' },
      { go: 260, hold: 0, set: { ox: 126, oy: 30, oz: 0.55 } },
      { go: 150, hold: 300, set: { rgx: 124, rgy: 34, rgz: 0.5, ox: 108, oy: 30, oz: 0.85 }, e: 'out', label: 'Petite tape du gant droit vers l’intérieur', focus: 'rear' },
      { go: 220, hold: 250, set: { ox: 84, oy: 26, oz: 1, rgx: F.rgx, rgy: F.rgy, rgz: F.rgz }, label: 'Son coup passe à côté' },
      { go: 200, hold: 400, set: { ...JAB, oz: 0 }, e: 'out', label: 'Contre au jab', focus: 'lead' },
      { go: 260, hold: 600, set: GUARD },
    ],
  },
  slipout: {
    start: F,
    keys: [
      { go: 400, hold: 200, set: {}, label: 'Son jab arrive' },
      { go: 240, hold: 0, set: { ox: 120, oy: 30, oz: 0.5 } },
      { go: 220, hold: 450, set: { ln: 11, cr: 0.3, hx: 5, oz: 1 }, label: 'Tête à droite : à l’extérieur de son bras', focus: 'head' },
      { go: 200, hold: 150, set: { oz: 0 } },
      { go: 220, hold: 400, set: { ...CROSS, ln: 4, cr: 0.15 }, e: 'out', label: 'L’esquive a chargé ta droite : direct', focus: 'rear' },
      { go: 320, hold: 600, set: GUARD },
    ],
  },
  slipin: {
    start: F,
    keys: [
      { go: 400, hold: 200, set: {}, label: 'Son jab arrive' },
      { go: 240, hold: 0, set: { ox: 120, oy: 30, oz: 0.5 } },
      { go: 220, hold: 450, set: { ln: -11, cr: 0.3, hx: -5, oz: 1 }, label: 'Tête à gauche : entre ses bras', focus: 'head' },
      { go: 200, hold: 150, set: { oz: 0 } },
      { go: 220, hold: 400, set: { ...HOOK3, ln: -3, cr: 0.15 }, e: 'out', label: 'Le poids est à gauche : crochet gauche', focus: 'lead' },
      { go: 320, hold: 600, set: GUARD },
    ],
  },
  roll: {
    start: F,
    keys: [
      { go: 400, hold: 150, set: {}, label: 'Son crochet gauche arrive' },
      { go: 260, hold: 0, set: { ln: 5, cr: 0.25, os: 1, oh: 1, ox: 200, oy: 32, oz: 1 } },
      { go: 360, hold: 0, set: { ln: 0, cr: 0.95, hx: 0, ox: 120, oy: 30 }, label: 'Fléchis les jambes : passe dessous en U', focus: 'knees' },
      { go: 320, hold: 400, set: { ln: -9, cr: 0.25, ox: 44, oy: 32 }, label: 'Remonte de l’autre côté, garde haute', focus: 'head' },
      { go: 200, hold: 100, set: { oz: 0 } },
      { go: 380, hold: 600, set: GUARD },
    ],
  },
  shoulder: {
    start: F,
    keys: [
      { go: 400, hold: 250, set: {}, label: 'Son direct droit arrive' },
      { go: 260, hold: 0, set: { os: -1, ox: 98, oy: 44, oz: 0.5 } },
      { go: 240, hold: 450, set: { tw: -0.6, sr: 1, lgx: 102, lgy: 88, lgz: 0.2, lex: -10, ley: 18, oz: 1 }, label: 'Buste tourné, épaule gauche contre la joue', focus: 'shoulder' },
      { go: 200, hold: 100, set: { oz: 0 } },
      { go: 200, hold: 450, set: { rgx: 130, rgy: 58, rgz: 1, tw: 0.2, sr: 0.4, rh: 1 }, e: 'out', label: 'La rotation est chargée : direct immédiat', focus: 'rear' },
      { go: 320, hold: 600, set: GUARD },
    ],
  },
  c123: {
    start: F,
    keys: [
      { go: 450, hold: 200, set: {} },
      { go: 170, hold: 120, set: JAB, e: 'out', label: '1 · Jab', focus: 'lead' },
      { go: 190, hold: 160, set: { ...GUARD, ...CROSS }, e: 'out', label: '2 · Direct : le poids passe devant', focus: 'rear' },
      { go: 230, hold: 450, set: { ...GUARD, ...HOOK3 }, e: 'out', label: '3 · Le direct a chargé le crochet', focus: 'lead' },
      { go: 300, hold: 700, set: GUARD },
    ],
  },
  c1632: {
    start: F,
    keys: [
      { go: 450, hold: 200, set: {} },
      { go: 170, hold: 120, set: JAB, e: 'out', label: '1 · Jab', focus: 'lead' },
      { go: 260, hold: 60, set: { ...GUARD, cr: 0.35, ln: 4, rgx: 140, rgy: 62, rgz: 0.3, rex: 2, rey: 30 } },
      { go: 200, hold: 160, set: UP6, e: 'out', label: '6 · Uppercut droit', focus: 'rear' },
      { go: 220, hold: 160, set: { ...GUARD, ...HOOK3 }, e: 'out', label: '3 · Crochet gauche', focus: 'lead' },
      { go: 200, hold: 450, set: { ...GUARD, ...CROSS }, e: 'out', label: '2 · Direct : on alterne niveaux et mains', focus: 'rear' },
      { go: 300, hold: 700, set: GUARD },
    ],
  },
  roll32: {
    start: F,
    keys: [
      { go: 400, hold: 150, set: {}, label: 'Son crochet arrive' },
      { go: 260, hold: 0, set: { ln: 5, cr: 0.25, os: 1, oh: 1, ox: 200, oy: 32, oz: 1 } },
      { go: 340, hold: 0, set: { ln: 0, cr: 0.95, ox: 120, oy: 30 }, label: 'Rouler dessous', focus: 'knees' },
      { go: 300, hold: 100, set: { ln: -8, cr: 0.25, ox: 44, oy: 32 } },
      { go: 120, hold: 0, set: { oz: 0 } },
      { go: 220, hold: 160, set: { ...GUARD, ...HOOK3, ln: -2 }, e: 'out', label: '3 · Tu remontes chargé : crochet', focus: 'lead' },
      { go: 200, hold: 450, set: { ...GUARD, ...CROSS }, e: 'out', label: '2 · Direct', focus: 'rear' },
      { go: 300, hold: 600, set: GUARD },
    ],
  },
}
