import { describe, expect, it } from 'vitest'
import { GESTES, GRADED } from '../data/gestes'
import { NOTIONS } from '../data/notions'
import { ALL_SEANCES } from '../data/seances'
import type { Step } from '../data/types'
import { counts, totalSeconds, weekCount, weekStreak } from './coach'
import { afterNote, canPractice, gesteLevel, miniGeste, miniSteps, UNITS } from './pratique'
import { sessionFor } from './plan'
import { defaultState, type SessionLog } from './state'

const step = (o: Partial<Step> = {}): Step => ({ b: '', t: '', w: 120, n: 2, r: 30, pk: 'repeter', g: 'jab', cue: '', list: [], ...o })
const sess = (o: Partial<SessionLog> = {}): SessionLog => ({ id: 'a', date: '2026-12-22', seanceId: 1, minutes: 30, completed: true, reps: {}, ...o })

describe('note sur 10', () => {
  it('8 et plus : on passe à la suite sans refaire la même série', () => {
    expect(afterNote(step(), 8, 1, 2, true)).toEqual({ to: 'next', slow: false, added: false })
  })
  it('garde les rounds qui ont chacun leur consigne', () => {
    expect(afterNote(step({ rt: ['a', 'b'] }), 10, 1, 2, true).to).toBe('round')
    expect(afterNote(step({ pk: 'rappel' }), 10, 1, 2, true).to).toBe('round')
  })
  it('en dessous de 8 : encore une série, au ralenti en dessous de 5', () => {
    expect(afterNote(step(), 6, 1, 2, true)).toEqual({ to: 'round', slow: false, added: false })
    expect(afterNote(step(), 4, 2, 2, true)).toEqual({ to: 'round', slow: true, added: true })
  })
  it("n'ajoute rien quand le quota est atteint, ni pendant un test", () => {
    expect(afterNote(step(), 2, 2, 2, false).to).toBe('next')
    expect(afterNote(step({ pk: 'test', w: 0, n: 1 }), 2, 1, 1, true).to).toBe('next')
  })
  it('chaque geste compté a son unité et sa définition de « propre »', () => {
    for (const g of GRADED) expect(UNITS[g], g).toBeTruthy()
    for (const s of ALL_SEANCES) for (const p of s.steps) if (counts(p)) expect(UNITS[p.g!], p.t).toBeTruthy()
  })
})

describe("niveau d'un geste", () => {
  it('suit les quatre étapes', () => {
    const m = (pk: string, n: number) => [sess({ marks: [{ g: 'jab', pk, n }] })]
    expect(gesteLevel({}, [], 'jab')).toBe(0)
    expect(gesteLevel({ jab: { status: 'learning' } }, [], 'jab')).toBe(1)
    expect(gesteLevel({}, [sess({ reps: { jab: [4, 10] } })], 'jab')).toBe(1)
    expect(gesteLevel({ jab: { status: 'learning' } }, m('ralentir', 9), 'jab')).toBe(2)
    expect(gesteLevel({ jab: { status: 'learning' } }, m('repeter', 7), 'jab')).toBe(1)
    expect(gesteLevel({ jab: { status: 'learning' } }, m('repeter', 8), 'jab')).toBe(3)
    expect(gesteLevel({ jab: { status: 'acquired', interval: 3 } }, [], 'jab')).toBe(3)
    expect(gesteLevel({ jab: { status: 'acquired', interval: 7 } }, [], 'jab')).toBe(4)
  })
})

describe('5 minutes', () => {
  it('dure 5 minutes, repos compris, pour toute la bibliothèque', () => {
    for (const n of NOTIONS) {
      const s = miniSteps(n.key)
      expect(s).toHaveLength(4)
      expect(totalSeconds(s), n.key).toBeLessThanOrEqual(300)
    }
  })
  it('chaque geste du parcours a sa fiche dans la bibliothèque', () => {
    for (const g of GRADED) expect(canPractice(g), GESTES[g].n).toBe(true)
  })
  it('propose le rappel en retard, puis la correction du coach, puis le pas glissé', () => {
    const s = defaultState()
    expect(miniGeste(s, '2027-06-01')).toBe('pas')
    s.club = [{ id: 'x', date: '2027-05-30', kind: 'cours', correction: 'Main droite', geste: 'jab', worked: '' }]
    expect(miniGeste(s, '2027-06-01')).toBe('jab')
    s.gestes = { garde: { status: 'acquired', nextReview: '2027-05-01' } }
    expect(miniGeste(s, '2027-06-01')).toBe('garde')
  })
  it("ne compte pas dans l'objectif de la semaine", () => {
    const s = defaultState()
    s.sessions = [sess({ mini: 'jab', seanceId: 0 }), sess({ mini: 'jab', seanceId: 0 })]
    expect(weekCount(s, '2026-12-23')).toBe(0)
    expect(weekStreak(s, '2026-12-23')).toBe(0)
  })
  it('remplace le programme quand la séance en cours est un 5 minutes', () => {
    const plan = sessionFor(defaultState(), '2026-12-23', 20, 0, 'hook3')
    expect(plan.steps).toHaveLength(4)
    expect(plan.seance.sub).toBe('Le crochet avant')
  })
})
