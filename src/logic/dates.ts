/** Dates locales au format AAAA-MM-JJ (pas d'UTC : on raisonne en jours du calendrier) */
export const iso = (d: Date): string => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const j = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${j}`
}

export const parse = (s: string): Date => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const addDays = (s: string, n: number): string => {
  const d = parse(s)
  d.setDate(d.getDate() + n)
  return iso(d)
}

export const diffDays = (a: string, b: string): number =>
  Math.round((parse(a).getTime() - parse(b).getTime()) / 86400000)

/** lundi de la semaine qui contient la date */
export const weekStart = (s: string): string => {
  const d = parse(s)
  const dow = (d.getDay() + 6) % 7 // lundi = 0
  return addDays(s, -dow)
}

export const today = (): string => iso(new Date())

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const JOURS_C = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

export const dayName = (s: string) => JOURS[parse(s).getDay()]
export const dayShort = (s: string) => JOURS_C[parse(s).getDay()]
export const dayNum = (s: string) => parse(s).getDate()
export const fmtDate = (s: string) => {
  const d = parse(s)
  return `${d.getDate()} ${MOIS[d.getMonth()]}`
}
/** Une date en fin de phrase : « 31 déc. » ne prend pas un second point */
export const finDate = (s: string) => fmtDate(s).replace(/\.$/, '') + '.'
export const fmtLong = (s: string) => {
  const t = fmtDate(s)
  const n = dayName(s)
  return n.charAt(0).toUpperCase() + n.slice(1) + ' ' + t
}
/** jour de la semaine JS (0 = dimanche) */
export const dow = (s: string) => parse(s).getDay()
export const WEEKDAYS = [1, 2, 3, 4, 5, 6, 0]
export const WEEKDAY_LABEL: Record<number, string> = { 1: 'Lun', 2: 'Mar', 3: 'Mer', 4: 'Jeu', 5: 'Ven', 6: 'Sam', 0: 'Dim' }
