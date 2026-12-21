export type Feel = 'facile' | 'juste' | 'dur'

export interface Settings {
  /** jours JS (0 = dimanche) */
  clubDays: number[]
  runDays: number[]
  /** jours où une séance maison est possible */
  homeDays: number[]
  homePerWeek: number
  minutes: 20 | 30 | 45
  snd: boolean
  voice: boolean
}

export interface GesteProgress {
  status: 'learning' | 'acquired'
  validatedAt?: string
  /** intervalle actuel de rappel, en jours */
  interval?: number
  nextReview?: string
}

export interface SessionLog {
  id: string
  date: string
  seanceId: number
  minutes: number
  completed: boolean
  feel?: Feel
  /** critères cochés au test vidéo */
  score?: number
  scoreMax?: number
  criterionMet?: boolean
  /** répétitions propres par geste : [propres, total] */
  reps: Record<string, [number, number]>
}

export interface ClubLog {
  id: string
  date: string
  kind: 'cours' | 'sparring'
  correction: string
  geste: string | null
  worked: string
  energy?: 'vide' | 'correct' | 'forme'
  /** sparring : coups pris */
  hit?: string
}

export interface AppState {
  v: 1
  settings: Settings
  seances: Record<number, 'ok' | 'redo'>
  gestes: Record<string, GesteProgress>
  sessions: SessionLog[]
  club: ClubLog[]
  sparring: { date?: string; objectif?: string }
  /** déplacements du planning : date → séance maison ajoutée ou retirée */
  overrides: Record<string, 'home' | 'none'>
  /** séance en cours, pour reprendre après une interruption */
  pos?: Draft
}

export const defaultState = (): AppState => ({
  v: 1,
  settings: { clubDays: [4], runDays: [2, 0], homeDays: [1, 3, 6], homePerWeek: 2, minutes: 30, snd: true, voice: true },
  seances: {},
  gestes: {},
  sessions: [],
  club: [],
  sparring: {},
  overrides: {},
})

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export interface Draft {
  seanceId: number
  step: number
  minutes: 20 | 30 | 45
  date: string
  reps: Record<string, [number, number]>
  /** critères cochés au test vidéo */
  checks: boolean[]
  /** secondes de travail effectuées */
  worked: number
}
