import { describe, expect, it } from 'vitest'
import { addDays, dow } from './dates'
import { alertes, dit, HORIZON, instant, reporte } from './rappels'
import { defaultState, type AppState, type Rappel, type SessionLog } from './state'
import { normalize } from './storage'

const T = '2026-12-25' // un vendredi
const a = (h: string, d = T) => { const [y, m, j] = d.split('-').map(Number), [H, M] = h.split(':').map(Number); return new Date(y, m - 1, j, H, M) }
const etat = (r: Partial<Rappel>, p: Partial<AppState> = {}): AppState => {
  const d = defaultState()
  return { ...d, ...p, settings: { ...d.settings, ...p.settings, rappel: { ...d.settings.rappel, ...r } } }
}
const faite = (date: string): SessionLog => ({ id: date, date, seanceId: 1, minutes: 30, completed: true, reps: {} })

describe('rappels', () => {
  it('rien par défaut, et rien sans séance notée', () => {
    expect(alertes(defaultState(), a('10:00'))).toEqual([])
    expect(alertes(etat({}, { rdv: { date: addDays(T, 2) } }), a('10:00'))).toEqual([])
    expect(alertes(etat({ mode: 'note' }), a('10:00'))).toEqual([])
  })

  it('la séance notée : un seul rappel, au moment choisi', () => {
    const rdv = { date: '2026-12-27', time: '18:30' }
    for (const [quand, at] of [['pile', a('18:30', rdv.date)], ['avant', a('18:00', rdv.date)], ['veille', a('19:00', '2026-12-26')]] as const) {
      const l = alertes(etat({ mode: 'note', quand }, { rdv }), a('10:00'))
      expect(l.map(x => [x.id, x.at]), quand).toEqual([[rdv.date, at.getTime()]])
      expect(l[0].fin).toBeGreaterThan(l[0].at)
    }
    // sans heure notée : celle des réglages
    expect(alertes(etat({ mode: 'note', heure: '07:15', quand: 'pile' }, { rdv: { date: rdv.date } }), a('10:00'))[0].at).toBe(a('07:15', rdv.date).getTime())
  })

  it('jamais de relance : une fois l’heure passée, plus rien pour cette séance', () => {
    const s = etat({ mode: 'note' }, { rdv: { date: T, time: '18:30' } })
    expect(alertes(s, a('17:59'))).toHaveLength(1)
    expect(alertes(s, a('18:00'))).toHaveLength(0)
    expect(alertes(s, a('10:00', '2026-12-26'))).toHaveLength(0)
  })

  it('rien si la séance du jour est faite', () => {
    const s = etat({ mode: 'jours', jours: [5], heure: '18:30' })
    expect(alertes(s, a('10:00'))[0].id).toBe(T)
    expect(alertes({ ...s, sessions: [faite(T)] }, a('10:00'))[0].id).toBe('2027-01-01')
    // les 5 minutes ne remplacent pas la séance
    expect(alertes({ ...s, sessions: [{ ...faite(T), mini: 'jab' }] }, a('10:00'))[0].id).toBe(T)
  })

  it('jours habituels : un mois d’avance, sans les jours de club', () => {
    const s = etat({ mode: 'jours', jours: [2, 4, 0] }, { settings: { ...defaultState().settings, club: true, clubDays: [4] } })
    const l = alertes(s, a('10:00'))
    expect(l).toHaveLength(8)
    for (const x of l) { expect([2, 0]).toContain(dow(x.id)); expect(x.id < addDays(T, HORIZON)).toBe(true) }
    expect(new Set(l.map(x => x.id)).size).toBe(l.length)
  })

  it('une séance notée un jour habituel ne fait pas deux rappels, et garde son heure', () => {
    const l = alertes(etat({ mode: 'jours', jours: [0], heure: '18:30', quand: 'pile' }, { rdv: { date: '2026-12-27', time: '09:00' } }), a('10:00'))
    expect(l.filter(x => x.id === '2026-12-27').map(x => x.at)).toEqual([a('09:00', '2026-12-27').getTime()])
  })

  it('« Plutôt demain » : la séance change de jour, saute le club, et l’ancien jour se tait', () => {
    const base = { ...defaultState().settings, club: true, clubDays: [1] }
    const s = etat({ mode: 'jours', jours: [0], heure: '18:30' }, { settings: base }), x = alertes(s, a('10:00'))[0]
    // dimanche 27, club le lundi : on propose mardi
    expect([x.id, x.report!.bouton, x.report!.alerte.id]).toEqual(['2026-12-27', 'Plutôt mardi', '2026-12-29'])
    const r = reporte(s, { de: x.id, vers: x.report!.alerte.id, time: x.report!.time })
    expect(alertes(r, a('10:00')).slice(0, 2).map(y => y.id)).toEqual(['2026-12-29', '2027-01-03'])
    expect(alertes(etat({ mode: 'jours', jours: [6] }), a('10:00'))[0].report!.bouton).toBe('Plutôt demain')
    // prévenu la veille : « demain » serait le jour déjà prévu
    expect(alertes(etat({ mode: 'jours', jours: [0], quand: 'veille' }), a('10:00'))[0].report!.bouton).toBe('Plutôt lundi')
  })

  it('les textes disent quoi, quand, combien de temps et ce qu’il faut', () => {
    const x = alertes(etat({ mode: 'note' }, { rdv: { date: '2026-12-26', time: '18:30' } }), a('10:00'))[0]
    expect(x.titre).toBe('Ta séance est à 18 h 30')
    expect(x.texte).toMatch(/^Les pas et ton premier jab, \d+ min\./)
    expect(x.lien).toBe('apercu/30/2026-12-26')
    expect(x.img).toBeTruthy()
    expect(dit('2026-12-27', '18:30', 'avant')).toBe('dimanche à 18 h')
    expect(dit('2026-12-27', '18:30', 'veille')).toBe('samedi à 19 h')
    expect(dit('2026-12-27', '00:10', 'avant')).toBe('samedi à 23 h 40')
    expect(instant('2026-12-27', '18:30', 'pile')).toBe(a('18:30', '2026-12-27').getTime())
  })

  it('problème de cœur sans avis médical : aucun rappel', () => {
    const s = etat({ mode: 'jours', jours: [0] }, { settings: { ...defaultState().settings, genes: ['coeur'] } })
    expect(alertes(s, a('10:00'))).toEqual([])
  })

  it('anciennes données : rappels coupés, vibrations actives, le reste intact', () => {
    const { rappel: _r, vib: _v, ...vieux } = defaultState().settings
    const n = normalize({ ...defaultState(), settings: { ...vieux, minutes: 45 }, rdv: { date: T, time: '18:30' } })
    expect([n.settings.rappel.mode, n.settings.vib, n.settings.minutes, n.rdv?.time]).toEqual(['non', 'tout', 45, '18:30'])
  })
})
