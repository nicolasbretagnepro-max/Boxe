import { describe, expect, it } from 'vitest'
import { GESTES, GRADED } from '../data/gestes'
import { NOTIONS } from '../data/notions'
import { ALL_SEANCES } from '../data/seances'
import type { Step } from '../data/types'
import { counts, serie, totalSeconds, weekCount, weekStreak } from './coach'
import { afterNote, canPractice, gesteLevel, miniGeste, miniSteps, UNITS } from './pratique'
import { ANNONCES, annoncesDe, aDesAnnonces, PAR_ROUND, tire } from '../data/annonces'
import { addDays } from './dates'
import { jourDeClub, sessionFor } from './plan'
import { heure, propose, rdvActif, rdvTexte } from './rdv'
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

describe('annonces du shadow', () => {
  const rounds = ALL_SEANCES.flatMap(s => ([20, 30, 45] as const).flatMap(m => sessionFor(defaultState(), '2026-12-23', m, s.id).steps.filter(p => p.pk === 'situation').flatMap(p => Array.from({ length: p.n }, (_, k) => ({ s, p, r: k + 1, txt: p.rt![k] })))))
  it('chaque round guidé a ses annonces, un round libre jamais', () => {
    for (const { s, p, r, txt } of rounds) {
      const attendu = !p.filmAll && !/^Libre/.test(txt)
      expect(annoncesDe(p, r).length > 0, `${s.name} : ${txt}`).toBe(attendu)
      expect(aDesAnnonces(p), s.name).toBe(!p.filmAll)
    }
  })
  it('chaque annonce existe, et aucune consigne orpheline ne reste', () => {
    for (const k of Object.values(PAR_ROUND).flat()) expect(ANNONCES[k], k).toBeTruthy()
    const textes = ALL_SEANCES.flatMap(s => s.steps.flatMap(p => p.rt ?? []))
    for (const t of Object.keys(PAR_ROUND)) expect(textes, t).toContain(t)
  })
  it('dans un même round, deux annonces ne se confondent pas à l\'oreille', () => {
    for (const l of Object.values(PAR_ROUND)) { const m = l.map(k => ANNONCES[k].mot); expect(new Set(m).size).toBe(m.length) }
  })
  it('la première séance n\'annonce aucun coup, la troisième seulement le jab', () => {
    const mots = (id: number) => rounds.filter(x => x.s.id === id).flatMap(x => annoncesDe(x.p, x.r)).map(k => ANNONCES[k].mot + ANNONCES[k].aide).join()
    expect(mots(1)).not.toMatch(/jab|direct|crochet/i)
    expect(mots(3)).not.toMatch(/ton direct|1-2|crochet/i)
  })
  it('ne répète jamais la même annonce de suite', () => {
    for (const h of [0, 0.5, 0.999]) expect(tire(['jab', 'pare'], 'jab', h)).toBe('pare')
    expect(tire(['jab'], 'jab', 0.5)).toBe('jab')
  })
})

describe('série et joker', () => {
  const avec = (...dates: string[]) => ({ ...defaultState(), settings: { ...defaultState().settings, homePerWeek: 1 }, sessions: dates.map(date => sess({ date })) })
  it('une semaine manquée ne casse pas la série, sans s\'y ajouter', () => {
    // semaines du 30/11, (7/12 manquée), 14/12
    expect(serie(avec('2026-12-01', '2026-12-15'), '2026-12-23')).toEqual({ semaines: 2, joker: false })
    expect(serie(avec('2026-12-08', '2026-12-15'), '2026-12-23')).toEqual({ semaines: 2, joker: true })
  })
  it('deux semaines manquées de suite cassent la série', () => {
    expect(serie(avec('2026-11-24', '2026-12-15'), '2026-12-23').semaines).toBe(1)
    expect(serie(avec('2026-12-01'), '2026-12-23').semaines).toBe(0)
  })
  it('un seul joker par mois', () => {
    // manquées : 7/12 et 21/12
    expect(serie(avec('2026-12-01', '2026-12-15', '2026-12-29'), '2026-12-30')).toEqual({ semaines: 2, joker: false })
  })
})

describe('prochain rendez-vous', () => {
  it('propose dans 2 jours, ou 3 si c\'est un jour de club', () => {
    const s = defaultState() // club le jeudi
    expect(propose(s, '2026-11-17')).toBe('2026-11-20')
    expect(propose(s, '2026-11-18')).toBe('2026-11-20')
  })
  it('s\'affiche la veille, le jour même, puis rassure', () => {
    const s = { ...defaultState(), rdv: { date: '2026-12-26', time: '10:30' } }
    expect(rdvTexte(s, '2026-12-23')).toBe('Prochaine séance prévue samedi, 10 h 30.')
    expect(rdvTexte(s, '2026-12-25')).toBe('Prochaine séance prévue demain, 10 h 30.')
    expect(rdvTexte(s, '2026-12-26')).toBe("C'est ton jour de séance, 10 h 30.")
    expect(rdvTexte(s, '2026-12-27')).toMatch(/^La séance prévue samedi t'attend/)
    expect(rdvTexte({ ...s, sessions: [sess({ date: '2026-12-26' })] }, '2026-12-27')).toBe('')
    expect(rdvActif({ ...s, sessions: [sess({ date: '2026-12-26' })] }, '2026-12-26')).toBeUndefined()
    expect(heure('09:00')).toBe('9 h')
  })
})

describe('cours du club déplacé', () => {
  it('suit le vrai jour de cours, puis revient au jour habituel', () => {
    const s = defaultState() // club le jeudi
    const club = Array.from({ length: 21 }, (_, k) => addDays('2026-12-21', k)).filter(d => jourDeClub(s, d))
    expect(club).toEqual(['2026-12-21', '2026-12-30', '2027-01-07'])
  })
  it('pas de renfo des jambes la veille du vrai cours, ni à tort la veille du jeudi', () => {
    const s = defaultState()
    expect(['2026-12-23', '2026-12-29', '2026-12-30', '2027-01-06'].map(d => sessionFor(s, d).noLegs)).toEqual([false, true, false, true])
    expect(propose(s, '2026-12-28')).toBe('2026-12-31')
  })
})
