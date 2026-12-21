import { defaultState, type AppState } from './state'

const KEY = 'boxe-app-v1'

/** Fusionne des données lues (stockage ou fichier) avec les valeurs par défaut */
export function normalize(raw: unknown): AppState {
  const d = defaultState()
  if (!raw || typeof raw !== 'object') return d
  const r = raw as Partial<AppState>
  if (r.v !== 1) throw new Error('Format de sauvegarde inconnu')
  return {
    ...d,
    ...r,
    settings: { ...d.settings, ...(r.settings ?? {}) },
    seances: r.seances ?? {},
    gestes: r.gestes ?? {},
    sessions: Array.isArray(r.sessions) ? r.sessions : [],
    club: Array.isArray(r.club) ? r.club : [],
    sparring: r.sparring ?? {},
    overrides: r.overrides ?? {},
  }
}

export function load(): AppState {
  try {
    const s = localStorage.getItem(KEY)
    return s ? normalize(JSON.parse(s)) : defaultState()
  } catch {
    return defaultState()
  }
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

export function exportFile(state: AppState) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `boxe-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export async function importFile(file: File): Promise<AppState> {
  return normalize(JSON.parse(await file.text()))
}
