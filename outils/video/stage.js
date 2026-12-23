// Scène, caméra, rendu composite (3D + textes) — chaque image est calculée à la demande.
import * as THREE from 'three'
import { Boxer, poseAt, V } from './rig.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

export const W = 720, H = 1280
export const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
gl.setSize(W, H); gl.setPixelRatio(1)
gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap
gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05
gl.outputColorSpace = THREE.SRGBColorSpace

export const scene = new THREE.Scene()
scene.background = new THREE.Color(0x0a0c11)
scene.fog = new THREE.Fog(0x0a0c11, 6, 14)
export const hemi = new THREE.HemisphereLight(0xc9d2e3, 0x14161c, 0.75); scene.add(hemi)
export const key = new THREE.DirectionalLight(0xffffff, 2.3)
key.position.set(-2.5, 5, 3.5); key.castShadow = true
key.shadow.mapSize.set(2048, 2048)
Object.assign(key.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 0.5, far: 15 })
key.shadow.bias = -0.0004; key.shadow.radius = 4
scene.add(key)
export const rim = new THREE.DirectionalLight(0xff8a7a, 1.0); rim.position.set(3, 2.5, -3); scene.add(rim)
export const fill = new THREE.DirectionalLight(0x9db4ff, 0.5); fill.position.set(3, 1.5, 3); scene.add(fill)

// sol : disque sombre avec un léger halo au centre
const floorTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 1024
  const x = c.getContext('2d')
  const g = x.createRadialGradient(512, 512, 40, 512, 512, 512)
  g.addColorStop(0, '#2a2e38'); g.addColorStop(0.55, '#171a21'); g.addColorStop(1, '#0a0c11')
  x.fillStyle = g; x.fillRect(0, 0, 1024, 1024)
  x.strokeStyle = 'rgba(255,255,255,.06)'; x.lineWidth = 3
  for (const r of [170, 340]) { x.beginPath(); x.arc(512, 512, r, 0, 7); x.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return t
})()
export const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.9 }))
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor)

export const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 50)

// acteurs
export let me = new Boxer(scene, 'me')
export function setMe(actor) { me.g.visible = false; me = actor }
export let opp = new Boxer(scene, 'opp')
export function setOpp(actor) { opp.g.visible = false; opp = actor }
opp.g.visible = false

// aides visuelles 3D (trajectoire du gant, empreintes, flèches)
const helpers = new THREE.Group(); scene.add(helpers)
export function clearHelpers() { for (const c of [...helpers.children]) { helpers.remove(c); c.geometry?.dispose() } }
export function trail(points, color = 0xffd23a, r = 0.008) {
  if (points.length < 2) return
  const curve = new THREE.CatmullRomCurve3(points)
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, points.length * 2, r, 8),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthTest: false }))
  m.renderOrder = 5; helpers.add(m)
}
function footShape() {
  const s = new THREE.Shape()
  s.ellipse(0, 0, 0.055, 0.13, 0, Math.PI * 2)
  return s
}
const FOOT = new THREE.ShapeGeometry(footShape(), 24)
/** empreinte au sol : centre du pied = un peu derrière la plante */
export function footprint(F, color = 0xffffff, opacity = 0.35, group = helpers) {
  const m = new THREE.Mesh(FOOT, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, depthTest: false }))
  m.renderOrder = 8
  const yaw = F[2]
  m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, yaw, 0)
  m.position.set(F[0] - Math.sin(yaw) * 0.06, 0.004, F[1] - Math.cos(yaw) * 0.06)
  group.add(m); return m
}
export function floorArrow(a, b, color = 0xffd23a, opacity = 0.95) {
  const d = new THREE.Vector2(b[0] - a[0], b[1] - a[1]); const len = d.length(); if (len < 0.02) return
  const s = new THREE.Shape(), w = 0.018, hw = 0.05, hl = 0.08
  s.moveTo(0, -w); s.lineTo(len - hl, -w); s.lineTo(len - hl, -hw); s.lineTo(len, 0); s.lineTo(len - hl, hw); s.lineTo(len - hl, w); s.lineTo(0, w)
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, depthTest: false }))
  m.renderOrder = 9
  m.rotation.x = -Math.PI / 2
  const g = new THREE.Group(); g.add(m); g.position.set(a[0], 0.006, a[1]); g.rotation.y = Math.atan2(-d.y, d.x) // x→a.x, z
  helpers.add(g)
}
export function floorArc(center, r, a0, a1, color = 0xffd23a) {
  const pts = []
  for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; pts.push(V(center[0] + Math.sin(a) * r, 0.01, center[1] + Math.cos(a) * r)) }
  trail(pts, color, 0.012)
  const e = pts[pts.length - 1], p = pts[pts.length - 3]
  floorArrow([p.x, p.z], [e.x + (e.x - p.x) * 1.2, e.z + (e.z - p.z) * 1.2], color)
}

// ---------- calque 2D ----------
const out = document.createElement('canvas'); out.width = W; out.height = H
export const ctx = out.getContext('2d')
export function project(v) {
  const p = v.clone().project(cam)
  return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]
}

export function setCamera(pos, target, fov = 30) {
  cam.position.set(...pos); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(V(...target))
}

let composer = null
/** rendu soigné : éclairage d'ambiance (réflexions douces) + occlusion ambiante */
export function enableQuality(on = true, envI = 0.6) {
  if (!on) { composer = null; scene.environment = null; return }
  const pm = new THREE.PMREMGenerator(gl)
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = envI
  composer = new EffectComposer(gl)
  composer.setPixelRatio(1); composer.setSize(W, H)
  composer.addPass(new RenderPass(scene, cam))
  const ao = new GTAOPass(scene, cam, W, H)
  ao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.5, thickness: 1, scale: 1.2, samples: 16 })
  ao.blendIntensity = 0.85
  composer.addPass(ao)
  composer.addPass(new OutputPass())
}
export function draw(overlay) {
  if (composer) composer.render(); else gl.render(scene, cam)
  ctx.clearRect(0, 0, W, H)
  ctx.drawImage(gl.domElement, 0, 0)
  overlay?.(ctx)
  return out.toDataURL('image/jpeg', 0.92)
}

export function pose(actor, tracks, t) {
  const p = poseAt(tracks, t)
  actor.update(p)
  return p
}
document.body.appendChild(out)

export function ghostGlove(pos, op = 0.5) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: op, roughness: 0.4, depthWrite: false }))
  m.scale.set(0.068, 0.074, 0.09); m.position.set(...pos); helpers.add(m)
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.054, 0.08, 16), m.material); c.rotation.x = Math.PI / 2; c.position.set(pos[0], pos[1], pos[2] + 0.08); helpers.add(c)
}

export function ghostHead(pos, op = 0.3) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: op, roughness: 0.5, depthWrite: false }))
  m.scale.set(0.09, 0.115, 0.1); m.position.set(...pos); helpers.add(m)
}
