// Montage : plans (caméra, temps d'animation, textes) → une image JPEG par appel.
import * as THREE from 'three'
import * as S from './stage.js'
import { poseAt, V } from './rig.js'

export const FPS = 30
const RED = '#e02533', YEL = '#ffd23a', WHITE = '#ffffff'
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x) }
/** apparition/disparition : 0→1 entre a et a+d, 1→0 entre b-d et b */
export const fade = (u, a, b, d = 0.3) => Math.min(smooth((u - a) / d), smooth((b - u) / d))
/** carte de temps par morceaux : [[u, tAnim], ...] (linéaire) */
export function tmap(pts) {
  return u => {
    if (u <= pts[0][0]) return pts[0][1]
    for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) {
      const [u0, a0] = pts[i - 1], [u1, a1] = pts[i]
      return a0 + (a1 - a0) * (u - u0) / (u1 - u0)
    }
    return pts[pts.length - 1][1]
  }
}
/** caméra : [[u, pos, cible, fov?], ...] interpolée en douceur */
function camAt(keys, u) {
  if (keys.length === 1 || u <= keys[0][0]) return keys[0]
  for (let i = 1; i < keys.length; i++) if (u <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i], s = smooth((u - a[0]) / (b[0] - a[0]))
    const L = (x, y) => x.map((v, k) => v + (y[k] - v) * s)
    return [u, L(a[1], b[1]), L(a[2], b[2]), (a[3] ?? 30) + ((b[3] ?? 30) - (a[3] ?? 30)) * s]
  }
  return keys[keys.length - 1]
}

// ---------- textes ----------
function rrect(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r) }
export function title(c, a, lines, num, sub) {
  if (a <= 0) return
  c.save(); c.globalAlpha = a
  let y = 120
  c.textBaseline = 'alphabetic'
  for (const [txt, col, size] of lines) {
    c.font = `${size ?? 96}px Anton`; c.fillStyle = col ?? WHITE
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 18
    c.fillText(txt, 48, y + (size ?? 96) * 0.9); y += (size ?? 96) * 1.02
  }
  c.shadowBlur = 0
  if (num) {
    c.font = '54px Anton'; const w = c.measureText(num).width + 40
    rrect(c, 48, y + 18, w, 76, 10); c.fillStyle = RED; c.fill()
    c.fillStyle = WHITE; c.fillText(num, 68, y + 78); y += 100
  }
  if (sub) { c.font = '500 30px Roboto'; c.fillStyle = 'rgba(255,255,255,.82)'; c.fillText(sub, 50, y + 52) }
  c.restore()
}
export function chip(c, a, text, color = YEL) {
  if (a <= 0) return
  c.save(); c.globalAlpha = a
  c.font = '30px Anton'; const w = c.measureText(text).width + 36
  rrect(c, S.W - w - 36, 56, w, 52, 26); c.fillStyle = 'rgba(10,12,17,.72)'; c.fill()
  c.lineWidth = 3; c.strokeStyle = color; c.stroke()
  c.fillStyle = color; c.fillText(text, S.W - w - 18, 94)
  c.restore()
}
function wrap(c, text, maxW) {
  const words = text.split(' '), lines = []; let cur = ''
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w } else cur = t }
  if (cur) lines.push(cur); return lines
}
export function caption(c, a, n, text, sub) {
  if (a <= 0) return
  c.save(); c.globalAlpha = a
  c.font = '700 38px Roboto'
  const lines = wrap(c, text, S.W - 210)
  c.font = '400 28px Roboto'
  const sl = sub ? wrap(c, sub, S.W - 210) : []
  const h = 52 + lines.length * 48 + sl.length * 38
  const y = S.H - 70 - h
  rrect(c, 30, y, S.W - 60, h, 26); c.fillStyle = 'rgba(10,12,17,.82)'; c.fill()
  if (n) {
    c.beginPath(); c.arc(92, y + 58, 32, 0, 7); c.fillStyle = YEL; c.fill()
    c.fillStyle = '#111'; c.font = '40px Anton'; c.textAlign = 'center'; c.fillText(n, 92, y + 73); c.textAlign = 'left'
  }
  const x = n ? 148 : 58
  c.fillStyle = WHITE; c.font = '700 38px Roboto'
  lines.forEach((l, i) => c.fillText(l, x, y + 70 + i * 48))
  c.fillStyle = 'rgba(255,255,255,.78)'; c.font = '400 28px Roboto'
  sl.forEach((l, i) => c.fillText(l, x, y + 70 + lines.length * 48 + i * 38))
  c.restore()
}
/** étiquette reliée à un point du corps ; dx,dy = décalage de l'étiquette */
export function label(c, a, p3, text, dx, dy) {
  if (a <= 0) return
  const [px, py] = S.project(p3)
  c.save(); c.globalAlpha = a
  c.font = '700 28px Roboto'
  const lines = text.split('\n'), w = Math.max(...lines.map(l => c.measureText(l).width)) + 32, h = 16 + lines.length * 34
  let lx = clamp(px + dx, 20, S.W - 20 - w), ly = py + dy
  c.strokeStyle = YEL; c.lineWidth = 3
  c.beginPath(); c.moveTo(px, py); c.lineTo(lx + (dx < 0 ? w : 0), ly + h / 2); c.stroke()
  c.beginPath(); c.arc(px, py, 9, 0, 7); c.fillStyle = YEL; c.fill()
  c.beginPath(); c.arc(px, py, 4, 0, 7); c.fillStyle = '#111'; c.fill()
  rrect(c, lx, ly, w, h, 14); c.fillStyle = YEL; c.fill()
  c.fillStyle = '#111'; lines.forEach((l, i) => c.fillText(l, lx + 16, ly + 40 + i * 34))
  c.restore()
}
export function black(c, a) { if (a > 0) { c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(0, 0, S.W, S.H) } }

// ---------- rendu d'un plan ----------
const jointWorld = (actor, k) => actor.g.localToWorld(actor.J[k].clone())
export function renderShot(video, i, u) {
  const sh = video.shots[i]
  const a = sh.anim(u)
  const actors = [[S.me, video.me]]
  S.opp.g.visible = !!video.opp
  if (video.opp) {
    S.opp.g.position.set(...(video.oppAt ?? [0, 0, 1.25])); S.opp.g.rotation.set(0, Math.PI, 0)
    actors.push([S.opp, video.opp])
  }
  S.me.setOpacity(sh.ghost ?? 1); S.opp.setOpacity(sh.ghost ?? 1)
  S.clearHelpers()
  sh.helpers?.(S, a, u)
  if (video.ghost) {
    const g = video.ghost
    const s = a < g.t0 ? 0 : a < g.t1 ? (a - g.t0) / (g.t1 - g.t0) : a < g.back ? 1 : Math.max(0, 1 - (a - g.back) / 0.15)
    if (g.head && a > g.t0 - 0.06 && a < g.back + 0.1) S.ghostHead(g.head, 0.28 * Math.min(1, (a - g.t0 + 0.06) / 0.06) * Math.min(1, (g.back + 0.1 - a) / 0.08))
    if (a > g.t0 - 0.02 && s > 0.001) S.ghostGlove(g.from.map((v, k) => v + (g.to[k] - v) * (1 - (1 - Math.min(1, s)) ** 3)), a < g.back ? 0.55 : 0.55 * s)
  }
  // trajectoires
  for (const tr of sh.trails ?? []) {
    const [actor, tracks] = tr.opp ? [S.opp, video.opp] : [S.me, video.me]
    const t0 = tr.from, t1 = Math.min(a, tr.to)
    if (tr.until && a > tr.until) continue
    if (t1 > t0 + 0.005) {
      const pts = []
      for (let k = 0; k <= 24; k++) { actor.update(poseAt(tracks, t0 + (t1 - t0) * k / 24)); pts.push(jointWorld(actor, tr.joint)) }
      S.trail(pts, tr.color ?? 0xffd23a, tr.r ?? 0.009)
    }
  }
  const bob = sh.bob === false ? 0 : Math.sin((video.t0 ?? 0) + u * 2 * Math.PI * 1.6) * 0.006
  for (const [actor, tracks] of actors) {
    const p = poseAt(tracks, a); p.hy += bob; actor.update(p)
  }
  const [, pos, tgt, fov] = camAt(sh.cam, u)
  S.setCamera(pos, tgt, fov)
  const J = k => jointWorld(S.me, k), O = k => jointWorld(S.opp, k)
  return S.draw(c => sh.overlay?.(c, u, { a, J, O }))
}
