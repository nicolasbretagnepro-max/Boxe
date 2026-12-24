import { describe, expect, it } from 'vitest'
import { GESTES, GRADED } from '../data/gestes'
import { NOTIONS } from '../data/notions'
import { SEANCES } from '../data/seances'
import { donnerAvis, totalSeconds } from './coach'
import { annoncesRevision, canPractice, dejaTravaille, gesteLevel, libreSteps, miniGeste, miniSteps, REUSSI_SI } from './pratique'
import { ANNONCES, annoncesDe, aDesAnnonces, LIBRE, cadence, tire } from '../data/annonces'
import { addDays } from './dates'
import { jourDeClub, sessionFor } from './plan'
import { heure, propose, rdvActif, rdvTexte } from './rdv'
import { defaultState as vierge, type AppState, type SessionLog } from './state'

/** Un boxeur inscrit en club, équipé, avec les notes de Claude */
const defaultState = (): AppState => {
  const s = vierge()
  return { ...s, settings: { ...s.settings, depart: true, club: true, clubDays: [4], carnet: true, corde: true, halteres: true, doux: false, pompes: 1 } }
}

const sess = (o: Partial<SessionLog> = {}): SessionLog => ({ id: 'a', date: '2026-12-22', seanceId: 1, minutes: 30, completed: true, reps: {}, ...o })

describe("niveau d'un geste", () => {
  it('suit ton avis, sans se valider tout seul', () => {
    expect(gesteLevel({}, [], 'jab')).toBe(0)
    expect(gesteLevel({ jab: { status: 'learning' } }, [], 'jab')).toBe(1)
    // de bonnes séries notées avant la refonte ne suffisent pas
    expect(gesteLevel({}, [sess({ reps: { jab: [10, 10] } })], 'jab')).toBe(1)
    let p = donnerAvis(undefined, 'acquis', '2026-12-01')
    expect(gesteLevel({ jab: p }, [], 'jab')).toBe(2)
    p = donnerAvis(p, 'acquis', '2026-12-04')
    expect(gesteLevel({ jab: p }, [], 'jab')).toBe(3)
  })
  it('chaque geste suivi dit à quoi on reconnaît qu\'il est réussi', () => {
    for (const g of GRADED) expect(REUSSI_SI[g], g).toBeTruthy()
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
    // déjà fait hier en 5 minutes : on passe au suivant
    s.sessions = [sess({ date: '2027-05-31', mini: 'garde', seanceId: 0 })]
    expect(miniGeste(s, '2027-06-01')).toBe('jab')
    s.settings.club = false
    expect(miniGeste(s, '2027-06-01')).toBe('pas')
  })
  it('remplace le programme quand la séance en cours est un 5 minutes', () => {
    const plan = sessionFor(defaultState(), '2026-12-23', 20, 0, 'hook3')
    expect(plan.steps).toHaveLength(4)
    expect(plan.seance.sub).toBe('Le crochet avant')
  })
})

describe('annonces', () => {
  it('pendant le geste du jour, elles reviennent assez vite pour répéter, même voix coupée dans le shadow', () => {
    const steps = sessionFor(defaultState(), '2026-12-23', 30, 1).steps, geste = steps.find(p => p.b === 'Le geste du jour')!, shadow = steps.find(p => p.pk === 'situation')!
    for (const r of ['lent', 'moyen', 'vif', 'non'] as const) { expect(cadence(geste, r)).toBeGreaterThan(3); expect(cadence(geste, r)).toBeLessThanOrEqual(5) }
    expect([cadence(shadow, 'lent') > cadence(shadow, 'moyen'), cadence(shadow, 'moyen') > cadence(shadow, 'vif'), cadence(shadow, 'non')]).toEqual([true, true, 0])
  })
  it('chaque round annonce ce qui est prévu, à toutes les durées', () => {
    for (const s of SEANCES) for (const m of [20, 30, 45] as const) for (const p of sessionFor(defaultState(), '2026-12-23', m, s.id).steps) {
      for (let r = 1; r <= p.n; r++) expect(annoncesDe(p, r)).toEqual(p.rounds?.[r - 1].ann ?? [])
      if (p.pk === 'situation') { expect(aDesAnnonces(p)).toBe(true); expect(annoncesDe(p, p.n)).toEqual([]) }
    }
  })
  it('ne répète jamais la même annonce de suite', () => {
    for (const h of [0, 0.5, 0.999]) expect(tire(['jab', 'pare'], 'jab', h)).toBe('pare')
    expect(tire(['jab'], 'jab', 0.5)).toBe('jab')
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

describe('révision et séance libre', () => {
  const avec = (gestes: AppState['gestes']): AppState => ({ ...defaultState(), gestes })
  it('la révision mélange le geste avec ce que tu connais, jamais avec un coup inconnu', () => {
    expect(annoncesRevision(avec({}), 'jab')).toEqual(['jab', 'avance', 'recule', 'stop'])
    const l = annoncesRevision(avec({ jab: { status: 'learning' }, hook3: { status: 'acquired' } }), 'c123')
    expect(l).toContain('c123'); expect(l).toContain('jab'); expect(l).toContain('crochet'); expect(l).not.toContain('direct')
    for (const g of GRADED) for (const a of annoncesRevision(avec({}), g)) expect(ANNONCES[a], a).toBeTruthy()
  })
  it('un geste travaillé le jour même n\'est plus à froid', () => {
    const s = { ...defaultState(), sessions: [{ id: 'a', date: '2026-12-22', seanceId: 3, minutes: 20, completed: true, reps: { jab: [8, 10] as [number, number] } }] }
    expect(dejaTravaille(s, 'jab', '2026-12-22')).toBe(true)
    expect(dejaTravaille(s, 'jab', '2026-12-23')).toBe(false)
    expect(dejaTravaille(s, 'direct', '2026-12-22')).toBe(false)
    // la séance 3 travaille le double jab
    expect(dejaTravaille(s, 'djab', '2026-12-22')).toBe(true)
  })
  it('la séance libre n\'annonce que les coups cochés, après deux minutes d\'échauffement', () => {
    const l = libreSteps(['c123', 'parry'], 3)
    expect(l.filter(x => x.pk === 'echauf').reduce((a, x) => a + x.w * x.n, 0)).toBe(120)
    expect(annoncesDe(l[2], 1).sort()).toEqual(['c123', 'pare'])
    for (const x of LIBRE) { expect(GRADED).toContain(x.g); for (const a of x.a) expect(ANNONCES[a], a).toBeTruthy() }
  })
})
