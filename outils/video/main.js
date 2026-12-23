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
window.ready = true
window.dbg = (name, t) => {
  window.test(name, t, [0, 3, 5], [0, 1, 0])
  const r = {}
  for (const [n, a] of [['me', S.me], ['op', S.opp]]) for (const k of ['P', 'C', 'H', 'LS', 'RS', 'LG', 'RG', 'LB', 'RB']) {
    const v = a.g.localToWorld(a.J[k].clone()); r[n + '.' + k] = [v.x, v.y, v.z].map(x => +x.toFixed(2)).join(',')
  }
  return 'data:,' + btoa(JSON.stringify(r))
}
