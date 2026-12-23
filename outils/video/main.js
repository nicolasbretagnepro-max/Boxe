import * as S from './stage.js'
import * as C from './clips.js'
import { renderShot } from './video.js'
import jab from './jab.js'
import esq from './esq.js'
const VIDEOS = { jab, esq }
window.still = (clip, t, campos, target, fov) => { S.pose(S.me, C[clip] ?? {}, t); S.setCamera(campos, target, fov); return S.draw() }
window.durations = name => VIDEOS[name].shots.map(s => s.dur)
window.frame = (name, i, u) => {
  const v = VIDEOS[name], sh = v.shots[i]
  return renderShot({ ...v, me: sh.me ?? v.me, opp: sh.opp ?? v.opp }, i, u)
}
await Promise.all(['110px Anton', '700 38px Roboto', '400 28px Roboto', '500 30px Roboto'].map(f => document.fonts.load(f)))
window.test = (name, t, pos, tgt, fov = 30) => {
  const v = VIDEOS[name]
  return renderShot({ ...v, shots: [{ dur: 1, anim: () => t, bob: false, cam: [[0, pos, tgt, fov]] }] }, 0, 0)
}
import { loadXbot, XBoxer, cloneModel } from './xbot.js'
import { DA2, OPPM } from './da2.js'
const xmodel = await loadXbot()
const xmodel2 = cloneModel(xmodel)
S.setMe(new XBoxer(S.scene, xmodel, DA2.nuit.me()))
S.setOpp(new XBoxer(S.scene, xmodel2, OPPM())); S.opp.g.visible = false
import * as P2 from './prod.js'
Object.assign(VIDEOS, { garde: P2.garde, jab2: P2.jab, undeux: P2.undeux, direct: P2.direct, crochet: P2.crochet, esquive: P2.esquive, esquive2: P2.esquive2, uppercut: P2.uppercut, pas: P2.pas, esquiveD: P2.esquiveD, lateral: P2.lateral, djab: P2.djab, jabrec: P2.jabrec, crochet4: P2.crochet4, uppercut5: P2.uppercut5, pivot: P2.pivot, jabpivot: P2.jabpivot, esq21: P2.esq21, blocage: P2.blocage, parade: P2.parade, retrait: P2.retrait, rouler: P2.rouler, corps3: P2.corps3, c123: P2.c123, c12piv: P2.c12piv, rouler32: P2.rouler32, c1632: P2.c1632, c112: P2.c112, c121: P2.c121, jabcorps: P2.jabcorps, parade2: P2.parade2, feinte2: P2.feinte2 })
const { applyDA2: _a } = await import('./da2.js'); _a('nuit')
window.dbg = (name, t) => {
  window.test(name, t, [0, 3, 5], [0, 1, 0])
  const r = {}
  for (const [n, a] of [['me', S.me], ['op', S.opp]]) for (const k of ['P', 'C', 'H', 'LS', 'RS', 'LG', 'RG', 'LB', 'RB']) {
    const v = a.g.localToWorld(a.J[k].clone()); r[n + '.' + k] = [v.x, v.y, v.z].map(x => +x.toFixed(2)).join(',')
  }
  return 'data:,' + btoa(JSON.stringify(r))
}
import { applyDA, DA } from './da.js'
import { title, label } from './video.js'
import { poseAt } from './rig.js'
window.daStill = (name) => {
  const d = applyDA(name)
  S.opp.g.visible = false; S.me.setOpacity(1)
  S.clearHelpers()
  const pts = []
  for (let k = 0; k <= 20; k++) { S.me.update(poseAt(C.JAB, 0.1 + 0.17 * k / 20)); pts.push(S.me.J.LG.clone()) }
  S.trail(pts, d.trail, 0.009)
  S.me.update(poseAt(C.JAB, 0.3))
  S.setCamera([-3.7, 1.35, 4.3], [0.1, 0.98, 0.35], 27)
  return S.draw(c => {
    c.save(); c.font = '88px Anton'
    c.fillStyle = d.title.accent; c.fillRect(48, 70, 10, 82)
    c.fillStyle = d.title.color; c.fillText('LE JAB', 74, 148); c.restore()
  })
}
import { applyDA2, frameOverlay } from './da2.js'
await document.fonts.load('700 64px DM')
window.da2Still = (name, t = 0.3) => {
  const d = applyDA2(name)
  S.opp.g.visible = false; S.me.setOpacity(1); S.clearHelpers()
  const pts = []
  for (let k = 0; k <= 20; k++) { S.me.update(poseAt(C.JAB, 0.1 + 0.17 * k / 20)); pts.push(S.me.J.LG.clone()) }
  S.trail(pts, d.trail, 0.007)
  S.me.update(poseAt(C.JAB, t))
  S.setCamera([-3.6, 1.15, 4.2], [0.12, 0.98, 0.35], 26)
  return S.draw(c => frameOverlay(c, d, 'Le jab', 'COUP N° 1'))
}
window.nuit = (clip, t, pos, tgt, fov = 26, ttl = 'Le direct', num = 'COUP N° 2', trailFrom = null) => {
  const d = applyDA2('nuit')
  S.opp.g.visible = false; S.me.setOpacity(1); S.clearHelpers()
  if (trailFrom !== null) { const pts = []; for (let k = 0; k <= 20; k++) { S.me.update(poseAt(C[clip], trailFrom[0] + (trailFrom[1] - trailFrom[0]) * k / 20)); pts.push(S.me.J.RG.clone()) } S.trail(pts, d.trail, 0.007) }
  S.me.update(poseAt(C[clip], t))
  S.setCamera(pos, tgt, fov)
  return S.draw(c => ttl && frameOverlay(c, d, ttl, num))
}
// Contrôle chiffré avant livraison : mesure les points du récap sur toute la durée
window.audit = (name) => {
  const v = VIDEOS[name], rows = []
  v.shots.forEach((sh, i) => {
    const tracks = sh.me ?? v.me
    for (let k = 0; k <= Math.round(sh.dur * 30); k += 3) {
      const a = sh.anim(k / 30), p = poseAt(tracks, a)
      S.me.update(p)
      const J = S.me.J, hipY = J.P.y
      const lat = (J.LB.x - J.RB.x) // écart latéral (deux rails)
      const len = (J.LB.z - J.RB.z)
      const lgHead = J.LG.distanceTo(J.H), rgHead = J.RG.distanceTo(J.H)
      const ang = (A, B, Cc) => { const u = A.clone().sub(B).normalize(), v = Cc.clone().sub(B).normalize(); return Math.round(Math.acos(Math.max(-1, Math.min(1, u.dot(v)))) * 180 / Math.PI) }
      rows.push([i, +(k / 30).toFixed(2), +a.toFixed(2), +p.rf[3].toFixed(2), +p.lf[3].toFixed(2), +lat.toFixed(2), +len.toFixed(2), +lgHead.toFixed(2), +rgHead.toFixed(2), +(J.H.z - J.LK.z).toFixed(2), +p.pyaw.toFixed(2), +hipY.toFixed(2), ang(J.LS, J.LE, J.LG), +(J.LE.y - J.LG.y).toFixed(2), +J.H.x.toFixed(2), +J.LK.x.toFixed(2), +J.H.y.toFixed(2), ang(J.RS, J.RE, J.RG)])
    }
  })
  return 'data:,' + btoa(JSON.stringify(rows))
}
window.gtest = (lg, rg) => {
  const p = poseAt({}, 0); if (lg) p.lg = lg; if (rg) p.rg = rg
  S.me.update(p); const J = S.me.J
  const f = v => [v.x, v.y, v.z].map(x => +x.toFixed(3))
  return 'data:,' + btoa(JSON.stringify({ H: f(J.H), LG: f(J.LG), RG: f(J.RG), C: f(J.C), dL: +J.LG.distanceTo(J.H).toFixed(3), dR: +J.RG.distanceTo(J.H).toFixed(3) }))
}

window.slipCheck = (clip, ts) => {
  const ang = (A, B, Cc) => { const u = A.clone().sub(B).normalize(), v = Cc.clone().sub(B).normalize(); return Math.round(Math.acos(Math.max(-1, Math.min(1, u.dot(v)))) * 180 / Math.PI) }
  const out = []
  for (const t of ts) { S.me.update(poseAt(C[clip], t)); const J = S.me.J
    out.push([t, +J.H.x.toFixed(3), +J.H.y.toFixed(3), +J.H.z.toFixed(3), +J.LK.x.toFixed(3), +J.LK.z.toFixed(3), +J.LG.distanceTo(J.H).toFixed(2), +J.RG.distanceTo(J.H).toFixed(2), +J.RK.x.toFixed(3), +J.RK.z.toFixed(3), ang(J.RS, J.RE, J.RG), +J.RG.x.toFixed(2), +J.RG.y.toFixed(2), +J.RG.z.toFixed(2), +J.RE.y.toFixed(2)]) }
  return 'data:,' + btoa(JSON.stringify(out))
}

window.probe = (clip, ts) => {
  const f = x => +x.toFixed(2)
  const ang = (A, B, Q) => Math.round(A.clone().sub(B).angleTo(Q.clone().sub(B)) * 180 / Math.PI)
  return 'data:,' + btoa(JSON.stringify(ts.map(t => { const p = poseAt(C[clip], t); S.me.update(p); const J = S.me.J
    const th = s => { const v = S.me.g.localToWorld(S.me.J[s].clone()); return v }
    const up = i => { const m = S.me.gloves[i].matrix; S.me.gloves[i].updateMatrix(); return [m.elements[4], m.elements[5], m.elements[6]].map(f) }
    return { t, tete: [J.H.x, J.H.y, J.H.z].map(f), pG: p.lf.slice(0, 2).map(f), pD: p.rf.slice(0, 2).map(f), gG: [J.LG.x, J.LG.y, J.LG.z].map(f), gGt: f(J.LG.distanceTo(J.H)), gDt: f(J.RG.distanceTo(J.H)), aG: ang(J.LS, J.LE, J.LG), cG: f(J.LE.y - J.LG.y), aD: ang(J.RS, J.RE, J.RG), cD: f(J.RE.y - J.RG.y), gD: [J.RG.x, J.RG.y, J.RG.z].map(f), pouceG: up(0), pouceD: up(1) } })))
}


window.duel = (t, pos, tgt, fov = 26) => {
  applyDA2('nuit'); S.clearHelpers(); S.me.setOpacity(1)
  S.opp.g.visible = true; S.opp.g.position.set(0, 0, 1.0); S.opp.g.rotation.set(0, Math.PI, 0)
  S.opp.update(poseAt(C.ESQ2_OPP, t)); S.me.update(poseAt(C.ESQ2, t)); S.setCamera(pos, tgt, fov); return S.draw(() => {})
}
// distances entre gants et têtes des deux boxeurs, repère du monde
window.contact = (name, ts) => {
  const v = VIDEOS[name]; S.opp.g.position.set(...v.oppAt); S.opp.g.rotation.set(0, Math.PI, 0)
  const f = x => +x.toFixed(2), P = p => [p.x, p.y, p.z].map(f)
  return 'data:,' + btoa(JSON.stringify(ts.map(t => {
    S.me.update(poseAt(v.me, t)); S.opp.update(poseAt(v.opp, t))
    const m = k => S.me.J[k].clone(), o = k => S.opp.g.localToWorld(S.opp.J[k].clone())
    const J = S.opp.J, E = J.LE && J.LS ? f(J.LS.clone().sub(J.LE).angleTo(J.LG.clone().sub(J.LE)) * 57.3) : Object.keys(J).join()
    return { t, coudeAdv: E, tete: P(m('H')), monGD: P(m('RG')), sonG: P(o('LG')), gants: f(m('RG').distanceTo(o('LG'))), sonG_monGG: f(o('LG').distanceTo(m('LG'))), sonG_tete: f(o('LG').distanceTo(m('H'))), monGD_tete: f(m('RG').distanceTo(m('H'))), monGG_tete: f(m('LG').distanceTo(m('H'))) }
  })))
}
// lot 7 : dégagement tête / bras adverse, et corps adverse
window.contact7 = (name, ts) => {
  const v = VIDEOS[name]; S.opp.g.position.set(...v.oppAt); S.opp.g.rotation.set(0, Math.PI, 0)
  const f = x => +x.toFixed(2), P = p => p ? [p.x, p.y, p.z].map(f) : null
  const seg = (p, a, b) => { const d = b.clone().sub(a), k = Math.max(0, Math.min(1, p.clone().sub(a).dot(d) / d.lengthSq())); return p.distanceTo(a.clone().addScaledVector(d, k)) }
  const ang = (a, b, c) => f(a.clone().sub(b).angleTo(c.clone().sub(b)) * 57.3)
  return 'data:,' + btoa(JSON.stringify(ts.map(t => {
    S.me.update(poseAt(v.me, t)); S.opp.update(poseAt(v.opp, t))
    const m = k => S.me.J[k].clone(), o = k => S.opp.g.localToWorld(S.opp.J[k].clone())
    return { t, H: P(m('H')), LG: P(m('LG')), RG: P(m('RG')), cou: ang(m('LS'), m('LE'), m('LG')), LGh: f(m('LG').distanceTo(m('H'))), RGh: f(m('RG').distanceTo(m('H'))), oLG: P(o('LG')), tete_gant: f(o('LG').distanceTo(m('H'))), tete_bras: f(Math.min(seg(m('H'), o('LE'), o('LG')), seg(m('H'), o('LS'), o('LE')))), RG_oLG: f(o('LG').distanceTo(m('RG'))), LG_oLG: f(o('LG').distanceTo(m('LG'))), oP: P(o('P')), oC: P(o('C')), oRE: P(o('RE')), oRG: P(o('RG')) }
  })))
}
// lot 8 : dégagements complets entre les deux boxeurs
window.contact8 = (name, ts) => {
  const v = VIDEOS[name]; S.opp.g.position.set(...v.oppAt); S.opp.g.rotation.set(0, Math.PI, 0)
  const f = x => +x.toFixed(2), P = p => [p.x, p.y, p.z].map(f).join(' ')
  const seg = (p, a, b) => { const d = b.clone().sub(a), k = Math.max(0, Math.min(1, p.clone().sub(a).dot(d) / d.lengthSq())); return p.distanceTo(a.clone().addScaledVector(d, k)) }
  const ang = (a, b, c) => Math.round(a.clone().sub(b).angleTo(c.clone().sub(b)) * 57.3)
  return 'data:,' + btoa(JSON.stringify(ts.map(t => {
    S.me.update(poseAt(v.me, t)); S.opp.update(poseAt(v.opp, t))
    const m = k => S.me.J[k].clone(), o = k => S.opp.g.localToWorld(S.opp.J[k].clone()), H = m('H'), d = (a, b) => f(a.distanceTo(b))
    const arm = s => f(Math.min(seg(H, o(s + 'E'), o(s + 'G')), seg(H, o(s + 'S'), o(s + 'E'))))
    return { t, H: P(H), oH: P(o('H')), LG: P(m('LG')), RG: P(m('RG')), cG: ang(m('LS'), m('LE'), m('LG')), cD: ang(m('RS'), m('RE'), m('RG')), 'H-oLG': d(H, o('LG')), 'H-oRG': d(H, o('RG')), 'H-brasG': arm('L'), 'H-brasD': arm('R'), 'LG-oH': d(m('LG'), o('H')), 'RG-oH': d(m('RG'), o('H')), 'LG-oLG': d(m('LG'), o('LG')), 'LG-oRG': d(m('LG'), o('RG')), 'RG-oLG': d(m('RG'), o('LG')), 'RG-oRG': d(m('RG'), o('RG')) }
  })))
}
window.ready = true
