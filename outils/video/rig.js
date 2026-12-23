// Mannequin de boxeur procédural : la pose est décrite par quelques valeurs
// (bassin, buste, pieds, cible des gants) ; coudes et genoux par IK à deux os.
import * as THREE from 'three'

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

// ---------- pistes d'animation ----------
const EASE = {
  io: t => t * t * (3 - 2 * t),
  o: t => 1 - (1 - t) ** 3,
  i: t => t * t * t,
  l: t => t,
}
const lerp = (a, b, s) => a + (b - a) * s
/** piste : [[t, valeur, easing?, contrôle?], ...] — le contrôle donne un arc (Bézier quadratique) */
export function sample(track, t) {
  if (t <= track[0][0]) return track[0][1]
  for (let i = 1; i < track.length; i++) {
    const [t1, b, e = 'io', c] = track[i]
    const [t0, a] = track[i - 1]
    if (t <= t1) {
      const s = EASE[e](t1 === t0 ? 1 : (t - t0) / (t1 - t0))
      if (typeof a === 'number') return lerp(a, b, s)
      if (c) return a.map((v, k) => (1 - s) ** 2 * v + 2 * (1 - s) * s * c[k] + s * s * b[k])
      return a.map((v, k) => lerp(v, b[k], s))
    }
  }
  return track[track.length - 1][1]
}

export const GUARD = {
  hx: -0.02, hy: 0.875, hz: 0.0, pyaw: -0.6, cyaw: -0.1, lean: 0.14, roll: 0,
  ayaw: 0, hdx: 0, hpitch: 0.18,
  lf: [0.11, 0.2, -0.15, 0], rf: [-0.17, -0.24, -0.75, 0.55],
  // gants dans le repère « visée » (gauche, haut, avant) depuis le centre de la poitrine
  lg: [0.088, 0.235, 0.216], rg: [-0.072, 0.215, 0.106],
  le: [0.2, -1, 0], re: [-0.2, -1, 0],
  lroll: 0, rroll: 0, lsh: 0, rsh: 0, kneeOut: 0.8,
  lw: 0, rw: 0, lgw: [0, 1.4, 0.5], rgw: [0, 1.4, 0.5],
}
export function poseAt(tracks, t) {
  const p = { ...GUARD }
  for (const k in tracks) p[k] = sample(tracks[k], t)
  return p
}

// ---------- maillage ----------
function capsule(mat, r1, r2) {
  const g = new THREE.Group()
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, 1, 20, 1, true), mat)
  const s1 = new THREE.Mesh(new THREE.SphereGeometry(r1, 20, 14), mat)
  const s2 = new THREE.Mesh(new THREE.SphereGeometry(r2, 20, 14), mat)
  for (const m of [cyl, s1, s2]) { m.castShadow = true; m.receiveShadow = true; g.add(m) }
  g.userData = { cyl, s1, s2 }
  return g
}
const UP = V(0, 1, 0)
function placeCapsule(c, a, b) {
  const { cyl, s1, s2 } = c.userData
  const d = b.clone().sub(a), len = d.length()
  cyl.position.copy(a).addScaledVector(d, 0.5)
  cyl.scale.set(1, Math.max(len, 1e-4), 1)
  cyl.quaternion.setFromUnitVectors(UP, d.normalize())
  s1.position.copy(a); s2.position.copy(b)
}
function ellipsoid(mat, sx, sy, sz) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), mat)
  m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true
  return m
}
function orient(m, pos, l, u, f) {
  m.position.copy(pos)
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(l, u, f))
}

function ik(a, t, l1, l2, pole) {
  const d0 = t.clone().sub(a)
  const d = Math.min(d0.length(), (l1 + l2) * 0.999)
  const dir = d0.normalize()
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x))
  const q = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize()
  const joint = a.clone().addScaledVector(dir, x).addScaledVector(q, h)
  const end = a.clone().addScaledVector(dir, d)
  return { joint, end }
}

function frame(yaw, pitch, roll) {
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, -roll, 'YXZ'))
  const l = V(), u = V(), f = V()
  m.extractBasis(l, u, f)
  return { l, u, f }
}
const at = (o, fr, v) => o.clone().addScaledVector(fr.l, v[0]).addScaledVector(fr.u, v[1]).addScaledVector(fr.f, v[2])

// profil du torse : [hauteur 0..1, demi-largeur, demi-profondeur, décalage avant]
const PROF = [[0, 0.125, 0.095, 0], [0.12, 0.13, 0.095, 0], [0.3, 0.125, 0.088, 0.005], [0.5, 0.145, 0.1, 0.012],
  [0.66, 0.17, 0.112, 0.018], [0.8, 0.185, 0.105, 0.008], [0.9, 0.165, 0.09, 0], [0.97, 0.1, 0.07, 0], [1, 0.055, 0.05, 0]]
const RING = 36, ROWS = 28
function prof(h) {
  for (let i = 1; i < PROF.length; i++) if (h <= PROF[i][0]) {
    const a = PROF[i - 1], b = PROF[i], s = EASE.io((h - a[0]) / (b[0] - a[0]))
    return [lerp(a[1], b[1], s), lerp(a[2], b[2], s), lerp(a[3], b[3], s)]
  }
  return PROF[PROF.length - 1].slice(1)
}
function torsoGeo() {
  const g = new THREE.BufferGeometry()
  const pos = new Float32Array((ROWS + 1) * RING * 3), idx = []
  for (let r = 0; r < ROWS; r++) for (let k = 0; k < RING; k++) {
    const a = r * RING + k, b = r * RING + (k + 1) % RING, c = a + RING, d = b + RING
    idx.push(a, c, b, b, c, d)
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx)
  return g
}
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qm = new THREE.Quaternion(), mtx = new THREE.Matrix4()
function skinTorso(g, A, Cc, B, f0, f1) {
  qa.setFromRotationMatrix(mtx.makeBasis(f0.l, f0.u, f0.f)); qb.setFromRotationMatrix(mtx.makeBasis(f1.l, f1.u, f1.f))
  const pos = g.attributes.position.array, l = V(), u = V(), f = V(), c = V()
  for (let r = 0; r <= ROWS; r++) {
    const h = r / ROWS, w = EASE.io(Math.min(1, h * 1.4))
    qm.slerpQuaternions(qa, qb, w); mtx.makeRotationFromQuaternion(qm); mtx.extractBasis(l, u, f)
    c.set(0, 0, 0).addScaledVector(A, (1 - h) ** 2).addScaledVector(Cc, 2 * (1 - h) * h).addScaledVector(B, h * h)
    const [rx, rz, fo] = prof(h)
    for (let k = 0; k < RING; k++) {
      const a = k / RING * Math.PI * 2
      const cx = Math.cos(a), sz = Math.sin(a)
      // dos plus plat, poitrine plus ronde
      const dz = sz > 0 ? rz * sz : rz * 0.85 * sz
      const i = (r * RING + k) * 3
      pos[i] = c.x + l.x * rx * cx + f.x * (dz + fo)
      pos[i + 1] = c.y + l.y * rx * cx + f.y * (dz + fo)
      pos[i + 2] = c.z + l.z * rx * cx + f.z * (dz + fo)
    }
  }
  g.attributes.position.needsUpdate = true; g.computeVertexNormals()
  // coutures : ligne médiane avant (k = RING/4) et anneau de la taille (h ≈ 0.3)
  const P3 = i => V(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])
  const front = [], waist = []
  for (let r = 1; r < ROWS - 1; r++) front.push(P3(r * RING + RING / 4))
  const rw = Math.round(ROWS * 0.3)
  for (let k = 0; k <= RING; k++) waist.push(P3(rw * RING + (k % RING)))
  return { front, waist }
}
function seam(mesh, pts, r, closed = false) {
  mesh.geometry.dispose()
  mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), pts.length * 2, r, 6, closed)
}

export function materials(kind = 'me') {
  const me = kind === 'me'
  return {
    skin: new THREE.MeshStandardMaterial({ color: me ? 0xa4a9b0 : 0x5b6472, roughness: 0.5, metalness: 0.08 }),
    shorts: new THREE.MeshStandardMaterial({ color: me ? 0x15181f : 0x2a3140, roughness: 0.75 }),
    band: new THREE.MeshStandardMaterial({ color: me ? 0xd8202c : 0x3d6fd6, roughness: 0.5 }),
    glove: new THREE.MeshStandardMaterial({ color: me ? 0xd8202c : 0x2f62d0, roughness: 0.32, metalness: 0.05 }),
    gloveR: new THREE.MeshStandardMaterial({ color: me ? 0xd8202c : 0x2f62d0, roughness: 0.32, metalness: 0.05 }),
    joint: new THREE.MeshStandardMaterial({ color: 0x8d9198, roughness: 0.5 }),
    cuff: new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 }),
    shoe: new THREE.MeshStandardMaterial({ color: 0x0d0f14, roughness: 0.6 }),
  }
}

export class Boxer {
  constructor(parent, kind = 'me') {
    const M = this.M = materials(kind)
    this.g = new THREE.Group(); parent.add(this.g)
    const add = o => (this.g.add(o), o)
    this.thigh = [add(capsule(M.skin, 0.082, 0.06)), add(capsule(M.skin, 0.082, 0.06))]
    this.short = [add(capsule(M.shorts, 0.092, 0.085)), add(capsule(M.shorts, 0.092, 0.085))]
    this.shin = [add(capsule(M.skin, 0.06, 0.04)), add(capsule(M.skin, 0.06, 0.04))]
    // pied articulé : talon + voûte (s'inclinent quand le talon se lève) + orteils (restent à plat)
    this.foot = [0, 1].map(() => ({
      heel: add(ellipsoid(M.shoe, 0.038, 0.034, 0.045)),
      mid: add(ellipsoid(M.shoe, 0.046, 0.03, 0.085)),
      toes: add(ellipsoid(M.shoe, 0.046, 0.022, 0.05)),
      ball: add(ellipsoid(M.joint, 0.044, 0.021, 0.012)),
      ankle: add(ellipsoid(M.joint, 0.036, 0.036, 0.036)),
    }))
    this.kneecap = [add(ellipsoid(M.joint, 0.036, 0.042, 0.022)), add(ellipsoid(M.joint, 0.036, 0.042, 0.022))]
    this.seamF = add(new THREE.Mesh(new THREE.BufferGeometry(), M.joint))
    this.seamW = add(new THREE.Mesh(new THREE.BufferGeometry(), M.joint))
    this.face = add(ellipsoid(M.joint, 0.058, 0.062, 0.02))
    this.upper = [add(capsule(M.skin, 0.058, 0.046)), add(capsule(M.skin, 0.058, 0.046))]
    this.fore = [add(capsule(M.skin, 0.045, 0.038)), add(capsule(M.skin, 0.045, 0.038))]
    this.jt = ['LE', 'RE', 'LK', 'RK'].map(() => add(ellipsoid(M.joint, 0.05, 0.05, 0.05)))
    this.delt = [add(ellipsoid(M.skin, 0.07, 0.065, 0.07)), add(ellipsoid(M.skin, 0.07, 0.065, 0.07))]
    this.neck = add(capsule(M.skin, 0.05, 0.045))
    this.torso = add(new THREE.Mesh(torsoGeo(), M.skin)); this.torso.castShadow = true; this.torso.receiveShadow = true
    this.torso.frustumCulled = false
    this.pelvis = add(ellipsoid(M.shorts, 0.15, 0.115, 0.11))
    this.band = add(new THREE.Mesh(new THREE.CylinderGeometry(0.133, 0.136, 0.04, 32), M.band))
    this.band.castShadow = true
    this.head = add(ellipsoid(M.skin, 0.088, 0.112, 0.1))
    this.jaw = add(ellipsoid(M.skin, 0.068, 0.06, 0.075))
    this.glove = [0, 1].map(s => {
      const GM = s === 0 ? M.glove : M.gloveR
      const g = new THREE.Group()
      const fist = ellipsoid(GM, 0.068, 0.074, 0.088)
      fist.position.z = 0.035
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.075, 20), M.cuff)
      cuff.rotation.x = Math.PI / 2; cuff.position.z = -0.045; cuff.castShadow = true
      const thumb = ellipsoid(GM, 0.026, 0.032, 0.055)
      thumb.userData.thumb = true
      g.add(fist, cuff, thumb); g.userData = { thumb }
      return add(g)
    })
  }

  /** applique une direction artistique : { skin, joint, shorts, band, glove, gloveR, cuff, shoe } (couleurs) ou matériaux */
  restyle(st) {
    for (const k in st) if (this.M[k]) { const m = this.M[k]; if (st[k].isMaterial) { this.g.traverse(x => { if (x.material === m) x.material = st[k] }); this.M[k] = st[k] } else m.color.set(st[k]) }
    this.jt.forEach(j => (j.visible = !!st.joints))
  }
  setOpacity(o) {
    for (const m of Object.values(this.M)) { m.transparent = o < 1; m.opacity = o; m.depthWrite = o >= 1; m.needsUpdate = true }
    this.g.traverse(x => { if (x.isMesh) x.castShadow = o >= 1 })
  }
  /** calcule les articulations (repère local du boxeur) et place les maillages */
  update(p) {
    const P = V(p.hx, p.hy, p.hz)
    const pel = frame(p.pyaw, p.lean * 0.3, p.roll * 0.3)
    const ch = frame(p.pyaw + p.cyaw, p.lean, p.roll)
    const aim = frame(p.ayaw, p.lean * 0.5, p.roll * 0.6)
    const C = P.clone().addScaledVector(ch.u, 0.36).addScaledVector(pel.u, 0.06)
    const J = this.J = { P, C }

    // tronc
    orient(this.pelvis, P.clone().addScaledVector(pel.u, -0.01), pel.l, pel.u, pel.f)
    orient(this.band, P.clone().addScaledVector(pel.u, 0.075), pel.l, pel.u, pel.f)
    this.band.scale.set(1, 1, 0.76)
    const sm = skinTorso(this.torso.geometry, P.clone().addScaledVector(pel.u, 0.02), P.clone().addScaledVector(pel.u, 0.22), C.clone().addScaledVector(ch.u, 0.13), pel, ch)
    seam(this.seamF, sm.front.map(v => v.clone()), 0.004)
    seam(this.seamW, sm.waist, 0.005, true)

    // tête : regarde dans la direction de visée
    const neckB = C.clone().addScaledVector(ch.u, 0.13)
    const hf = frame(p.ayaw, p.lean * 0.4 + p.hpitch, p.roll * 1.1)
    const H = neckB.clone().addScaledVector(hf.u, 0.13).addScaledVector(aim.l, p.hdx).addScaledVector(hf.f, 0.01)
    J.H = H
    placeCapsule(this.neck, neckB, H.clone().addScaledVector(hf.u, -0.06))
    orient(this.head, H, hf.l, hf.u, hf.f)
    orient(this.jaw, H.clone().addScaledVector(hf.u, -0.065).addScaledVector(hf.f, 0.03), hf.l, hf.u, hf.f)
    // visière du visage : montre où regarde la tête
    orient(this.face, H.clone().addScaledVector(hf.f, 0.088).addScaledVector(hf.u, 0.005), hf.l, hf.u, hf.f)

    // bras
    for (const s of [0, 1]) {
      const sg = s === 0 ? 1 : -1
      const raise = s === 0 ? p.lsh : p.rsh
      const S = C.clone().addScaledVector(ch.l, sg * 0.19).addScaledVector(ch.u, 0.085 + raise * 0.045)
        .addScaledVector(ch.f, raise * 0.02)
      const tgt = at(C, aim, s === 0 ? p.lg : p.rg)
      const w = s === 0 ? p.lw : p.rw
      if (w > 0) tgt.lerp(V(...(s === 0 ? p.lgw : p.rgw)), w)
      const pole = at(V(), aim, s === 0 ? p.le : p.re)
      const { joint: E, end: G } = ik(S, tgt, 0.28, 0.27, pole)
      J[s === 0 ? 'LS' : 'RS'] = S; J[s === 0 ? 'LE' : 'RE'] = E; J[s === 0 ? 'LG' : 'RG'] = G
      placeCapsule(this.upper[s], S, E)
      this.jt[s].position.copy(E)
      const dirF = G.clone().sub(E).normalize()
      placeCapsule(this.fore[s], E, G.clone().addScaledVector(dirF, -0.07))
      orient(this.delt[s], S.clone().addScaledVector(ch.u, -0.01), ch.l, ch.u, ch.f)
      // gant : axe = avant-bras ; rotation du poing (0 = poing vertical, 1 = paume vers le sol)
      const roll = (s === 0 ? p.lroll : p.rroll) * Math.PI / 2
      let side = V(0, 1, 0).addScaledVector(dirF, -dirF.y)
      if (side.lengthSq() < 1e-4) side = at(V(), aim, [0, 0, 1])
      side.normalize()
      const lat = new THREE.Vector3().crossVectors(side, dirF).normalize() // côté du pouce (poing vertical : en haut)
      const upG = side.clone().multiplyScalar(Math.cos(roll)).addScaledVector(lat, sg * Math.sin(roll))
      const lG = new THREE.Vector3().crossVectors(upG, dirF)
      orient(this.glove[s], G, lG, upG, dirF)
      const th = this.glove[s].userData.thumb
      th.position.set(0, 0.06, 0.02)
    }

    // jambes
    for (const s of [0, 1]) {
      const sg = s === 0 ? 1 : -1
      const F = s === 0 ? p.lf : p.rf
      const yaw = F[2], phi = F[3] * 0.65
      const d = V(Math.sin(yaw), 0, Math.cos(yaw))
      const B = V(F[0], 0, F[1])
      const ank = B.clone().addScaledVector(d, -0.12 * Math.cos(phi)).add(V(0, 0.085 + 0.12 * Math.sin(phi), 0))
      const heel = B.clone().addScaledVector(d, -0.17 * Math.cos(phi)).add(V(0, 0.045 + 0.17 * Math.sin(phi), 0))
      const ft = this.foot[s]
      const up = V(0, 1, 0), lat = new THREE.Vector3().crossVectors(up, d)
      orient(ft.toes, B.clone().addScaledVector(d, 0.045).add(V(0, 0.022, 0)), lat, up, d)
      orient(ft.ball, B.clone().add(V(0, 0.024, 0)), lat, up, d)
      const f2 = B.clone().add(V(0, 0.03, 0)).sub(heel).normalize(), u2 = new THREE.Vector3().crossVectors(f2, lat)
      orient(ft.mid, heel.clone().lerp(B, 0.55).add(V(0, 0.012, 0)), lat, u2, f2)
      orient(ft.heel, heel.clone().addScaledVector(f2, 0.025), lat, u2, f2)
      ft.ankle.position.copy(ank)
      const Hp = P.clone().addScaledVector(pel.l, sg * 0.095).addScaledVector(pel.u, -0.04)
      const out = V(0, 0, 0).addScaledVector(pel.l, sg * p.kneeOut)
      const { joint: K } = ik(Hp, ank, 0.44, 0.43, d.clone().add(out))
      J[s === 0 ? 'LK' : 'RK'] = K; J[s === 0 ? 'LA' : 'RA'] = ank; J[s === 0 ? 'LB' : 'RB'] = B
      placeCapsule(this.thigh[s], Hp, K)
      placeCapsule(this.short[s], Hp.clone().addScaledVector(pel.u, 0.02), Hp.clone().lerp(K, 0.42))
      placeCapsule(this.shin[s], K, ank)
      this.jt[2 + s].position.copy(K)
      // rotule : montre l'axe du genou
      const thighD = K.clone().sub(Hp).normalize(), shinD = ank.clone().sub(K).normalize()
      const kf = thighD.clone().sub(shinD).normalize()
      const ku0 = thighD.clone().add(shinD).negate().normalize()
      const kl = new THREE.Vector3().crossVectors(ku0, kf).normalize(), ku = new THREE.Vector3().crossVectors(kf, kl)
      orient(this.kneecap[s], K.clone().addScaledVector(kf, 0.048), kl, ku, kf)
    }
  }
}
