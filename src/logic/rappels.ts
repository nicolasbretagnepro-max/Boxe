import { videosOf } from '../data/videos'
import { totalSeconds } from './coach'
import { addDays, dayName, diffDays, dow, iso, parse } from './dates'
import { jourDeClub, materiel, sessionFor } from './plan'
import { notionOf } from './pratique'
import { faiteLe, heure, rdvActif } from './rdv'
import { attendMedecin, type AppState, type Rappel } from './state'

/** Un rappel prêt à être affiché par le téléphone, sans rouvrir l'app */
export interface Alerte {
  /** jour de la séance : un seul rappel par jour */
  id: string
  /** quand l'afficher, et quand il n'a plus de sens (millisecondes) */
  at: number
  fin: number
  titre: string
  texte: string
  /** image du geste du jour (public/videos) */
  img?: string
  /** écran ouvert par « Voir la séance » */
  lien: string
  /** « Plutôt demain » : le bouton, ce qui s'affiche ensuite, et le rappel qui remplace celui-ci */
  report?: { bouton: string; dit: string; time: string; alerte: Alerte }
}
/** Report choisi dans la notification, appliqué à l'ouverture de l'app */
export interface Report { de: string; vers: string; time: string }

/** Un mois d'avance : sans ouvrir l'app pendant un mois, les rappels s'arrêtent d'eux-mêmes */
export const HORIZON = 28

const moment = (d: string, h: string) => { const [a, b] = h.split(':').map(Number), x = parse(d); x.setHours(a, b, 0, 0); return x.getTime() }
const MIN = 60000

/** Quand le rappel s'affiche */
export const instant = (d: string, h: string, quand: Rappel['quand']) =>
  quand === 'veille' ? moment(addDays(d, -1), '19:00') : moment(d, h) - (quand === 'avant' ? 30 * MIN : 0)

const alerte = (s: AppState, d: string, h: string): Alerte => {
  const { quand } = s.settings.rappel, plan = sessionFor(s, d), q = plan.seance, besoin = materiel(plan.steps)
  const n = q.focus.map(notionOf).find(Boolean)
  return {
    id: d, at: instant(d, h, quand),
    // en retard de deux heures, ou la veille passée : le rappel ne dit plus rien d'utile
    fin: quand === 'veille' ? moment(d, '00:00') : moment(d, h) + 120 * MIN,
    titre: quand === 'pile' ? "C'est l'heure de ta séance" : `Ta séance est ${quand === 'veille' ? 'demain, ' : ''}à ${heure(h)}`,
    texte: `${q.sub}, ${Math.round(totalSeconds(plan.steps) / 60)} min.${besoin.length ? ` À prévoir : ${besoin.join(', ').toLowerCase()}.` : ''}`,
    img: videosOf(n?.geste ?? n?.key)[0]?.src,
    lien: `apercu/${plan.minutes}/${d}`,
  }
}

/**
 * Les rappels du mois à venir : la séance notée, et les jours habituels si c'est le réglage choisi.
 * Un seul par séance, jamais de relance. Rien si la séance du jour est faite, ni les jours habituels qui tombent un jour de club.
 */
export function alertes(s: AppState, now = new Date()): Alerte[] {
  const { mode, jours, heure: h } = s.settings.rappel
  if (mode === 'non' || attendMedecin(s)) return []
  const t = iso(now), rdv = rdvActif(s, t), dates = new Map<string, string>()
  if (mode === 'jours') for (let k = 0; k < HORIZON; k++) {
    const d = addDays(t, k)
    if (jours.includes(dow(d)) && !jourDeClub(s, d) && d !== s.rdv?.de) dates.set(d, h)
  }
  if (rdv) dates.set(rdv.date, rdv.time ?? h)
  return [...dates].sort(([a], [b]) => (a < b ? -1 : 1)).filter(([d]) => !faiteLe(s, d)).map(([d, time]) => {
    const a = alerte(s, d, time)
    let vers = addDays(d, 1)
    while (jourDeClub(s, vers) && diffDays(vers, d) < 7) vers = addDays(vers, 1)
    const lendemain = s.settings.rappel.quand !== 'veille' && diffDays(vers, d) === 1
    const nom = lendemain ? 'demain' : dayName(vers)
    return { ...a, report: { bouton: `Plutôt ${nom}`, dit: `C'est noté pour ${nom}, ${heure(time)}`, time, alerte: alerte(s, vers, time) } }
  }).filter(a => a.at > now.getTime())
}

/** « Plutôt demain », choisi dans la notification : la séance change de jour */
export const reporte = (s: AppState, r: Report): AppState => ({ ...s, rdv: { date: r.vers, time: r.time, de: r.de } })

/** « dimanche à 18 h », pour confirmer ce qui est réglé */
export function dit(d: string, h: string, quand: Rappel['quand']): string {
  const x = new Date(instant(d, h, quand))
  return `${dayName(iso(x))} à ${heure(`${x.getHours()}:${String(x.getMinutes()).padStart(2, '0')}`)}`
}
