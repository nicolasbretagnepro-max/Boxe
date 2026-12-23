import { addDays, dayName, diffDays } from './dates'
import { jourDeClub } from './plan'
import type { AppState } from './state'

/** Première lettre en minuscule, pour placer un titre dans une phrase */
export const bas = (t: string) => t.replace(/^./, c => c.toLowerCase())
/** « 10:30 » devient « 10 h 30 » */
export const heure = (h: string) => { const [a, b] = h.split(':'); return `${+a} h${b === '00' ? '' : ' ' + b}` }
export const dansJours = (n: number) => (n === 1 ? 'demain' : `dans ${n} jours`)
export const titreJour = (d: string) => dayName(d).replace(/^./, c => c.toUpperCase())

/** Séance maison enregistrée ce jour-là (les 5 minutes ne comptent pas) */
export const faiteLe = (s: AppState, d: string) => s.sessions.filter(x => x.completed && !x.mini && x.date === d).at(-1)

/** Le rendez-vous tient tant que son jour n'est pas passé, ou que la séance n'est pas faite */
export const rdvActif = (s: AppState, t: string) =>
  s.rdv && (s.rdv.date > t || (s.rdv.date === t && !faiteLe(s, t))) ? s.rdv : undefined

/** Jour proposé : dans 2 jours, ou 3 si c'est un jour de club */
export const propose = (s: AppState, t: string) => {
  const d = addDays(t, 2)
  return jourDeClub(s, d) ? addDays(t, 3) : d
}

/** Rappel affiché sur l'accueil tant que la séance n'est pas faite */
export function rdvTexte(s: AppState, t: string): string {
  const r = s.rdv
  if (!r) return ''
  const h = r.time ? `, ${heure(r.time)}` : ''
  if (r.date === t) return `C'est ton jour de séance${h}.`
  if (r.date > t) return `Prochaine séance prévue ${diffDays(r.date, t) === 1 ? 'demain' : dayName(r.date)}${h}.`
  const depuis = s.sessions.some(x => x.completed && !x.mini && x.date >= r.date)
  return !depuis && diffDays(t, r.date) <= 7 ? `La séance prévue ${dayName(r.date)} t'attend. Rien n'est perdu.` : ''
}
