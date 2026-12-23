import { describe, expect, it } from 'vitest'
import { NOTIONS } from '../data/notions'
import { GESTES } from '../data/gestes'
import { hasAnim } from './Anim'
import { duration, frameAt, type Num, type Timeline } from './engine'
import { SIDE } from './side'
import { TOP } from './top'
import { FRONT } from './front'

const ALL = { ...SIDE, ...TOP, ...FRONT } as Record<string, Timeline<Num>>

describe('bibliothèque', () => {
  it('chaque notion a une animation et, si indiquée, une fiche', () => {
    for (const n of NOTIONS) {
      expect(hasAnim(n.anim), n.key).toBe(true)
      if (n.geste) expect(GESTES[n.geste], n.key).toBeTruthy()
      expect(n.keys.length).toBeLessThanOrEqual(3)
    }
  })
})

describe('animations', () => {
  it('chaque image est calculable (pas de valeur manquante)', () => {
    for (const [k, tl] of Object.entries(ALL)) {
      const d = duration(tl)
      expect(d, k).toBeGreaterThan(1000)
      for (let t = 0; t < d; t += 37) {
        const f = frameAt(tl, t)
        for (const v of Object.values(f.pose)) expect(Number.isFinite(v), `${k} @${t}`).toBe(true)
      }
    }
  })
})

import { FR_FOR, VIDEOS } from '../data/videos'
import { SEANCES } from '../data/seances'

describe('vidéos', () => {
  it('toutes les vidéos citées existent', () => {
    const used = [
      ...Object.values(FR_FOR).flat(),
      ...Object.values(GESTES).flatMap(g => g.v),
      ...SEANCES.flatMap(s => s.steps.flatMap(p => p.v ?? [])),
    ]
    for (const k of used) expect(VIDEOS[k], k).toBeTruthy()
  })
  it('les gestes des séances 1 à 4 ont au moins une vidéo en français ou une démo', () => {
    for (const g of ['garde', 'jab', 'direct', 'undeux']) expect(FR_FOR[g]?.length, g).toBeGreaterThan(0)
  })
})
