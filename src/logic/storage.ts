import { addDays, today } from './dates'
import { defaultState, type AppState, type GesteProgress } from './state'

const KEY = 'boxe-app-v1'
/** Copie intacte des données d'avant la conversion */
const AVANT = 'boxe-app-v1-avant-conversion'
/** Données illisibles : mises de côté au lieu d'être écrasées */
const ILLISIBLE = 'boxe-app-v1-illisible'

/** Ce que l'app supposait pour tout le monde avant le questionnaire */
const ANCIENS = { clubDays: [4], homePerWeek: 2, minutes: 30, snd: true, voice: true, calls: 'lent', corde: true, pompes: 1 }

/** L'app a-t-elle vraiment servi ? L'ancienne version enregistrait des données dès la première visite. */
const utilise = (r: Partial<AppState>): boolean =>
  !!(r.sessions?.length || r.club?.length || Object.keys(r.gestes ?? {}).length || Object.keys(r.seances ?? {}).length || r.pos || r.rdv || r.sparring?.date)
  || Object.entries(r.settings ?? {}).some(([k, v]) => k in ANCIENS && JSON.stringify(v) !== JSON.stringify(ANCIENS[k as keyof typeof ANCIENS]))

/**
 * Données d'avant le lot 1. Rien n'est perdu : séances, notes, cours et réglages restent tels quels.
 * Un geste « acquis » devient « tient en séance » et sera revu à froid dans les 3 jours.
 */
export function convertir(r: Partial<AppState>, jour = today()): Partial<AppState> {
  if (r.conv === 1) return r
  if (!utilise(r)) return { v: 1 }
  const bientot = addDays(jour, 3)
  const gestes = Object.fromEntries(Object.entries(r.gestes ?? {}).map(([k, p]): [string, GesteProgress] => [k,
    p.status === 'acquired' ? { ...p, froid: [], interval: 3, nextReview: p.nextReview && p.nextReview < bientot ? p.nextReview : bientot } : p]))
  return {
    ...r, conv: 1, gestes,
    settings: { ...defaultState().settings, ...ANCIENS, ...r.settings, depart: true, club: true, carnet: true, halteres: true, doux: false } as AppState['settings'],
  }
}

/** Fusionne des données lues (stockage ou fichier) avec les valeurs par défaut */
export function normalize(raw: unknown): AppState {
  const d = defaultState()
  if (!raw || typeof raw !== 'object') return d
  if ((raw as Partial<AppState>).v !== 1) throw new Error('Format de sauvegarde inconnu')
  const r = convertir(raw as Partial<AppState>)
  return {
    ...d,
    ...r,
    settings: { ...d.settings, ...(r.settings ?? {}) },
    seances: r.seances ?? {},
    gestes: r.gestes ?? {},
    sessions: Array.isArray(r.sessions) ? r.sessions : [],
    club: Array.isArray(r.club) ? r.club : [],
    sparring: r.sparring ?? {},
  }
}

export function load(): AppState {
  let s: string | null = null
  try {
    s = localStorage.getItem(KEY)
    if (!s) return defaultState()
    const raw = JSON.parse(s)
    if (raw?.conv !== 1 && !localStorage.getItem(AVANT)) localStorage.setItem(AVANT, s)
    return normalize(raw)
  } catch {
    try { if (s) localStorage.setItem(ILLISIBLE, s) } catch { /* stockage plein */ }
    return defaultState()
  }
}

/** La copie d'avant la conversion, si elle existe */
export const avantConversion = (): string | null => {
  try { return localStorage.getItem(AVANT) } catch { return null }
}

export function save(state: AppState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* stockage plein ou indisponible : on continue en mémoire */
  }
}

/** Demande au navigateur de ne pas effacer les données (PWA installée) */
export async function askPersist(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false
    if (await navigator.storage.persisted()) return true
    return await navigator.storage.persist()
  } catch {
    return false
  }
}

export const exportFile = (state: AppState) => telecharge(JSON.stringify(state, null, 2), 'boxe-sauvegarde')

export function telecharge(texte: string, nom: string) {
  const blob = new Blob([texte], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${nom}-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export async function importFile(file: File): Promise<AppState> {
  return normalize(JSON.parse(await file.text()))
}
