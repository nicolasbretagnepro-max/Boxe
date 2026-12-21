import { describe, expect, it } from 'vitest'
import { SEANCES } from '../data/seances'
import { GESTES } from '../data/gestes'
import { schemaSvg } from '../data/schemas'
import { addDays, weekStart } from './dates'
import {
  buildSession, currentPriority, dueReview, feelAdvice, moveHome, nextSeance, pickHomeDays,
  planWeek, reviewGeste, totalSeconds, validateGeste, weekStreak,
} from './coach'
import { defaultState, type ClubLog, type SessionLog } from './state'
import { normalize } from './storage'

const club = (date: string, correction: string, geste: string | null = 'jab'): ClubLog =>
  ({ id: date, date, kind: 'cours', correction, geste, worked: '' })
const sess = (date: string, extra: Partial<SessionLog> = {}): SessionLog =>
  ({ id: date + Math.random(), date, seanceId: 1, minutes: 30, completed: true, reps: {}, ...extra })

describe('dates', () => {
  it('la semaine commence le lundi', () => {
    expect(weekStart('2026-12-21')).toBe('2026-12-21') // lundi
    expect(weekStart('2026-12-27')).toBe('2026-12-21') // dimanche
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
})

describe('contenu', () => {
  it('chaque étape renvoie à un geste et un schéma existants', () => {
    for (const s of SEANCES) for (const p of s.steps) {
      if (p.g) expect(GESTES[p.g], `${s.name} ${p.t}`).toBeTruthy()
      if (p.sch) expect(schemaSvg(p.sch), p.sch).toContain('<svg')
      if (p.rt) expect(p.rt.length).toBeGreaterThanOrEqual(p.n)
    }
  })
  it('chaque séance a 5 critères et des gestes suivis', () => {
    for (const s of SEANCES) {
      expect(s.criteria).toHaveLength(5)
      for (const g of s.focus) expect(GESTES[g]).toBeTruthy()
    }
  })
})

describe('priorité de la semaine', () => {
  it('prend la correction la plus récente de moins de 14 jours', () => {
    const p = currentPriority([club('2026-12-10', 'Ancienne'), club('2026-12-17', 'Main droite qui descend')], '2026-12-21')
    expect(p?.text).toBe('Main droite qui descend')
  })
  it('ignore une correction trop ancienne', () => {
    expect(currentPriority([club('2026-11-01', 'Vieille')], '2026-12-21')).toBeNull()
  })
})

describe('séance du jour', () => {
  it('reprend à la première séance non validée', () => {
    const s = defaultState()
    s.seances = { 1: 'ok', 2: 'redo' }
    expect(nextSeance(s).id).toBe(2)
  })
  it('20 min est plus court que 30, et 30 que 45', () => {
    const base = { priority: null, review: null, noLegs: false }
    const s = SEANCES[2]
    const t20 = totalSeconds(buildSession(s, { ...base, minutes: 20 }))
    const t30 = totalSeconds(buildSession(s, { ...base, minutes: 30 }))
    const t45 = totalSeconds(buildSession(s, { ...base, minutes: 45 }))
    expect(t20).toBeLessThan(t30)
    expect(t30).toBeLessThan(t45)
  })
  it('tient dans la durée choisie, même avec priorité et rappel', () => {
    for (const s of SEANCES) for (const m of [20, 30] as const) {
      const steps = buildSession(s, { minutes: m, priority: { text: 'x', geste: 'jab', date: '2026-12-17' }, review: 'pivot', noLegs: false })
      expect(totalSeconds(steps) / 60, `${s.name} ${m} min`).toBeLessThanOrEqual(m * 1.15)
    }
  })
  it('ajoute une étape priorité coach quand le geste n\'est pas déjà travaillé', () => {
    const steps = buildSession(SEANCES[0], { minutes: 30, priority: { text: 'Main droite', geste: 'jab', date: '2026-12-17' }, review: null, noLegs: false })
    const p = steps.find(s => s.tag === 'priorite')
    expect(p?.g).toBe('jab')
    expect(steps.indexOf(p!)).toBeLessThan(steps.findIndex(s => s.pk === 'situation'))
  })
  it('marque les étapes existantes quand le geste est déjà au programme', () => {
    const steps = buildSession(SEANCES[2], { minutes: 30, priority: { text: 'Main droite', geste: 'jab', date: '2026-12-17' }, review: null, noLegs: false })
    expect(steps.filter(s => s.tag === 'priorite').length).toBeGreaterThan(1)
    expect(steps.filter(s => s.b === 'Priorité coach')).toHaveLength(0)
  })
  it('insère un rappel après l\'échauffement', () => {
    const steps = buildSession(SEANCES[2], { minutes: 30, priority: null, review: 'pivot', noLegs: false })
    const i = steps.findIndex(s => s.tag === 'rappel')
    expect(steps[i - 1].pk).toBe('echauf')
  })
  it('retire les jambes du renfo la veille du club', () => {
    const steps = buildSession(SEANCES[0], { minutes: 30, priority: null, review: null, noLegs: true })
    const r = steps.find(s => s.pk === 'renfo')!
    expect(r.list.join(' ')).not.toMatch(/squat|Fente/i)
  })
})

describe('rappels espacés', () => {
  it('allonge l\'intervalle après un rappel réussi', () => {
    let p = validateGeste(undefined, '2026-12-01')
    expect(p.nextReview).toBe('2026-12-04')
    p = reviewGeste(p, true, '2026-12-04')
    expect(p.interval).toBe(7)
    expect(p.nextReview).toBe('2026-12-11')
  })
  it('repasse en cours après un rappel raté', () => {
    const p = reviewGeste(validateGeste(undefined, '2026-12-01'), false, '2026-12-04')
    expect(p.status).toBe('learning')
  })
  it('trouve le rappel le plus en retard', () => {
    const g = { jab: validateGeste(undefined, '2026-12-01'), pivot: validateGeste(undefined, '2026-12-10') }
    expect(dueReview(g, '2026-12-21')).toBe('jab')
    expect(dueReview(g, '2026-12-02')).toBeNull()
  })
})

describe('planning', () => {
  it('place 2 séances maison loin du club du jeudi', () => {
    const s = defaultState().settings // club jeudi, maison possible lun/mer/sam
    const days = pickHomeDays(s)
    expect(days).toHaveLength(2)
    expect(days).toContain(1)
    expect(days).toContain(6)
  })
  it('marque la veille du club sans jambes et suit les déplacements', () => {
    const st = defaultState()
    st.overrides = moveHome({}, '2026-12-26', '2026-12-23')
    const week = planWeek(st, '2026-12-23')
    const wed = week.find(d => d.date === '2026-12-23')!
    expect(wed.kinds).toContain('home')
    expect(wed.noLegs).toBe(true)
    expect(week.find(d => d.date === '2026-12-26')!.kinds).not.toContain('home')
  })
})

describe('régularité', () => {
  it('compte les semaines complètes d\'affilée', () => {
    const st = defaultState()
    st.sessions = [sess('2026-12-07'), sess('2026-12-09'), sess('2026-12-14'), sess('2026-12-16'), sess('2026-12-21')]
    expect(weekStreak(st, '2026-12-21')).toBe(2)
    st.sessions.push(sess('2026-12-23'))
    expect(weekStreak(st, '2026-12-23')).toBe(3)
  })
  it('propose 20 min après deux séances trop dures', () => {
    const st = defaultState()
    st.sessions = [sess('2026-12-14', { feel: 'dur' }), sess('2026-12-16', { feel: 'dur' })]
    expect(feelAdvice(st)).toBe(20)
  })
})

describe('sauvegarde', () => {
  it('complète une sauvegarde partielle', () => {
    const s = normalize({ v: 1, settings: { minutes: 45 } })
    expect(s.settings.minutes).toBe(45)
    expect(s.settings.clubDays).toEqual([4])
    expect(s.sessions).toEqual([])
  })
  it('refuse un fichier d\'un autre format', () => {
    expect(() => normalize({ v: 9 })).toThrow()
  })
})
