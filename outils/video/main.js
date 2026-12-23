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
import { loadXbot, XBoxer } from './xbot.js'
import { DA2 } from './da2.js'
const xmodel = await loadXbot()
S.setMe(new XBoxer(S.scene, xmodel, DA2.nuit.me()))
import * as P2 from './prod.js'
Object.assign(VIDEOS, { garde: P2.garde, jab2: P2.jab, undeux: P2.undeux })
const { applyDA2: _a } = await import('./da2.js'); _a('nuit')
window.ready = true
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
