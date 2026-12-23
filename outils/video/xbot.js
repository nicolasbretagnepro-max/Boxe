// Mannequin articulé réaliste (squelette Mixamo « X Bot ») piloté par les mêmes poses que rig.js.
// Chaque os est orienté vers sa cible (visée + référence de torsion) ; bras et jambes par IK à deux os.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { V } from './rig.js'

const L = { thigh: 0.443, shin: 0.445, upper: 0.278, fore: 0.283, hand: 0.055, footR: Math.hypot(0.087, 0.107), footA: Math.atan2(0.087, 0.107), toe: 0.093 }

function frame(yaw, pitch, roll) {
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, -roll, 'YXZ'))
  const l = V(), u = V(), f = V(); m.extractBasis(l, u, f)
  return { l, u, f, q: new THREE.Quaternion().setFromRotationMatrix(m) }
}
const at = (o, fr, v) => o.clone().addScaledVector(fr.l, v[0]).addScaledVector(fr.u, v[1]).addScaledVector(fr.f, v[2])
function ik(a, t, l1, l2, pole) {
  const d0 = t.clone().sub(a)
  const d = Math.min(Math.max(d0.length(), Math.abs(l1 - l2) + 1e-3), (l1 + l2) * 0.999)
  const dir = d0.normalize()
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x))
  const q = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize()
  return { joint: a.clone().addScaledVector(dir, x).addScaledVector(q, h), end: a.clone().addScaledVector(dir, d), bend: q }
}
const basisQ = (d, r) => {
  const x = d.clone().normalize(), y = r.clone().addScaledVector(x, -r.dot(x)).normalize(), z = new THREE.Vector3().crossVectors(x, y)
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))
}

import { clone } from 'three/addons/utils/SkeletonUtils.js'
export const cloneModel = m => clone(m)
export async function loadXbot(url = './Xbot.glb') {
  const g = await new GLTFLoader().loadAsync(url)
  return g.scene
}

export class XBoxer {
  constructor(parent, model, M) {
    this.g = new THREE.Group(); parent.add(this.g)
    this.model = model; this.g.add(model); this.M = M
    model.updateMatrixWorld(true)
    this.B = {}
    model.traverse(o => {
      if (o.isBone) this.B[o.name.replace('mixamorig', '')] = o
      if (o.isSkinnedMesh) {
        o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false
        o.material = o.name.includes('Joints') ? M.joint : M.skin
      }
    })
    // données de la pose de liaison (T-pose) : rotation monde et direction vers l'enfant
    this.bind = {}
    for (const [n, b] of Object.entries(this.B)) {
      const q = b.getWorldQuaternion(new THREE.Quaternion()), p = b.getWorldPosition(V())
      const child = n === 'Hand' || /^(Left|Right)Hand$/.test(n.replace('mixamorig', '')) ? b.children.find(c => /Middle1/.test(c.name)) : b.children.find(c => c.isBone)
      const dir = child ? child.getWorldPosition(V()).sub(p).normalize() : V(0, 1, 0)
      this.bind[n] = { q, p, dir }
    }
    this.gloves = [M.glove, M.gloveR].map(GM => {
      const g = new THREE.Group()
      const fist = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), GM); fist.scale.set(0.062, 0.068, 0.085); fist.position.z = 0.03
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.054, 0.075, 24), M.cuff); cuff.rotation.x = Math.PI / 2; cuff.position.z = -0.05
      const thumb = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), GM); thumb.scale.set(0.024, 0.03, 0.05); thumb.position.set(0, 0.058, 0.02)
      for (const m of [fist, cuff, thumb]) { m.castShadow = true; g.add(m) }
      this.g.add(g); return g
    })
    this.hideFingers()
  }
  hideFingers() {
    // doigts repliés dans le gant : on les réduit à presque rien
    for (const [n, b] of Object.entries(this.B)) if (/Hand(Thumb|Index|Middle|Ring|Pinky)/.test(n)) b.scale.setScalar(0.01)
  }
  restyle(st) {
    this.model.traverse(o => { if (o.isSkinnedMesh) o.material = o.name.includes('Joints') ? st.joint : st.skin })
    this.gloves[0].children.forEach((m, i) => (m.material = i === 1 ? st.cuff : st.glove))
    this.gloves[1].children.forEach((m, i) => (m.material = i === 1 ? st.cuff : st.gloveR))
    this.M = st
  }
  setOpacity(o) {
    const mats = new Set(); this.g.traverse(x => x.isMesh && mats.add(x.material))
    for (const m of mats) { m.transparent = o < 1; m.opacity = o; m.depthWrite = o >= 1; m.needsUpdate = true }
  }
  /** fixe la rotation monde d'un os (qWorld) en tenant compte de son parent */
  setWorld(n, qWorld) {
    const b = this.B[n]; b.parent.updateMatrixWorld(true)
    const pq = b.parent.getWorldQuaternion(new THREE.Quaternion())
    b.quaternion.copy(pq.invert().multiply(qWorld)); b.updateMatrixWorld(true)
  }
  /** oriente un os : sa direction de liaison → dir, sa référence de liaison r0 → r */
  aim(n, dir, r, r0) {
    const bd = this.bind[n]
    const Q = basisQ(dir, r).multiply(basisQ(bd.dir, r0).invert())
    this.setWorld(n, Q.multiply(bd.q.clone()))
  }
  frameRot(n, q) { this.setWorld(n, q.clone().multiply(this.bind[n].q)) }
  wp(n) { return this.B[n].getWorldPosition(V()) }

  /** calcul dans le repère du boxeur, puis replacement (permet un adversaire tourné) */
  update(p) {
    const pos = this.g.position.clone(), q = this.g.quaternion.clone()
    this.g.position.set(0, 0, 0); this.g.quaternion.identity(); this.g.updateMatrixWorld(true)
    this.solve(p)
    this.g.position.copy(pos); this.g.quaternion.copy(q); this.g.updateMatrixWorld(true)
  }
  solve(p) {
    const pel = frame(p.pyaw, p.lean * 0.3, p.roll * 0.3)
    const ch = frame(p.pyaw + p.cyaw, p.lean, p.roll)
    const aim = frame(p.ayaw, p.lean * 0.5, p.roll * 0.6)
    const hf = frame(p.ayaw, p.lean * 0.4 + p.hpitch, p.roll * 1.15)
    const J = this.J = {}
    // bassin
    const hips = this.B.Hips
    hips.position.set(0, 0, 0)
    const P = V(p.hx, p.hy + 0.11, p.hz)
    hips.parent.updateMatrixWorld(true)
    hips.position.copy(hips.parent.worldToLocal(P.clone()))
    this.frameRot('Hips', pel.q)
    // colonne : rotation répartie du bassin vers la poitrine
    const s1 = pel.q.clone().slerp(ch.q, 0.4), s2 = pel.q.clone().slerp(ch.q, 0.75)
    this.frameRot('Spine', s1); this.frameRot('Spine1', s2); this.frameRot('Spine2', ch.q)
    this.frameRot('Neck', ch.q.clone().slerp(hf.q, 0.5)); this.frameRot('Head', hf.q)
    // clavicules : épaule qui remonte vers le menton
    for (const [side, raise] of [['Left', p.lsh], ['Right', p.rsh]]) {
      const sg = side === 'Left' ? 1 : -1
      const qr = new THREE.Quaternion().setFromAxisAngle(ch.f, sg * raise * 0.42)
      this.frameRot(side + 'Shoulder', qr.multiply(ch.q.clone()))
    }
    const C = this.wp('Spine2').addScaledVector(ch.u, 0.1).addScaledVector(ch.f, 0.03)
    J.P = P; J.C = C; J.H = this.wp('Head').addScaledVector(hf.u, 0.08)
    // bras
    for (const [s, side] of [[0, 'Left'], [1, 'Right']]) {
      const sg = s === 0 ? 1 : -1
      const S = this.wp(side + 'Arm')
      const tgt = at(C, aim, s === 0 ? p.lg : p.rg)
      const w = s === 0 ? p.lw : p.rw
      if (w > 0) tgt.lerp(V(...(s === 0 ? p.lgw : p.rgw)), w)
      const pole = at(V(), aim, s === 0 ? p.le : p.re)
      const l2 = L.fore + L.hand
      const { joint: E, end: G, bend } = ik(S, tgt, L.upper, l2, pole)
      const W = E.clone().lerp(G, L.fore / l2)
      // référence de liaison : en T-pose le coude « pointe » vers l'arrière (-z)
      this.aim(side + 'Arm', E.clone().sub(S), bend, V(0, 0, -1))
      this.aim(side + 'ForeArm', W.clone().sub(E), bend, V(0, 0, -1))
      // gant + main : rotation du poing (0 = pouce en haut, 1 = paume vers le sol)
      const dirF = G.clone().sub(E).normalize()
      const roll = (s === 0 ? p.lroll : p.rroll) * Math.PI / 2
      // référence : bras tendu devant = pouce en haut ; on suit l'avant-bras par la rotation la plus courte
      // (avant-bras vertical = pouce vers soi). roll 1 = paume vers le sol (pouce vers l'intérieur), -1 = paume vers le ciel / vers soi
      const side0 = V(0, 1, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(aim.f.x, 0, aim.f.z).normalize(), dirF))
      const lat = new THREE.Vector3().crossVectors(side0, dirF).normalize()
      const upG = side0.clone().multiplyScalar(Math.cos(roll)).addScaledVector(lat, -sg * Math.sin(roll))
      this.aim(side + 'Hand', dirF, upG, V(0, 0, 1))
      const lG = new THREE.Vector3().crossVectors(upG, dirF)
      const gl = this.gloves[s]; gl.position.copy(G)
      gl.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(lG, upG, dirF))
      J[side[0] + 'S'] = S; J[side[0] + 'E'] = E; J[side[0] + 'G'] = G
    }
    // jambes et pieds
    for (const [s, side] of [[0, 'Left'], [1, 'Right']]) {
      const sg = s === 0 ? 1 : -1
      const F = s === 0 ? p.lf : p.rf
      const yaw = F[2], phi = F[3] * 0.6
      const d = V(Math.sin(yaw), 0, Math.cos(yaw)), up = V(0, 1, 0)
      const lat = new THREE.Vector3().crossVectors(up, d)
      const B = V(F[0], 0.0, F[1])
      const ank = B.clone().addScaledVector(d, -L.footR * Math.cos(L.footA + phi)).addScaledVector(up, L.footR * Math.sin(L.footA + phi))
      const Hp = this.wp(side + 'UpLeg')
      const pole = d.clone().addScaledVector(pel.l, sg * p.kneeOut)
      const { joint: K, end: A, bend } = ik(Hp, ank, L.thigh, L.shin, pole)
      this.aim(side + 'UpLeg', K.clone().sub(Hp), bend, V(0, 0, 1))
      this.aim(side + 'Leg', A.clone().sub(K), bend, V(0, 0, 1))
      this.aim(side + 'Foot', B.clone().sub(A), lat, V(1, 0, 0))
      this.aim(side + 'ToeBase', d, lat, V(1, 0, 0))
      J[side[0] + 'K'] = K; J[side[0] + 'A'] = A; J[side[0] + 'B'] = B
    }
  }
}
