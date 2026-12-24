export type Feel = 'facile' | 'juste' | 'dur'

/** rythme des annonces en shadow */
export type Rythme = 'lent' | 'moyen' | 'vif' | 'non'

export interface Settings {
  /** jour(s) de club habituels, JS (0 = dimanche) : sert seulement à éviter le renfo jambes la veille */
  clubDays: number[]
  homePerWeek: number
  minutes: 20 | 30 | 45
  snd: boolean
  voice: boolean
  calls: Rythme
  /** corde à sauter disponible ; sinon, cardio sans corde */
  corde: boolean
  /** niveau de pompes, de 0 (mains sur une table) à 3 (au sol) */
  pompes: number
}

export interface GesteProgress {
  status: 'learning' | 'acquired'
  validatedAt?: string
  /** intervalle actuel de rappel, en jours */
  interval?: number
  nextReview?: string
}

/** Note donnée après une série : nombre de répétitions propres sur 10 */
export interface Mark {
  g: string
  /** palier travaillé (ralentir, repeter, bouger…) */
  pk: string
  n: number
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
  marks?: Mark[]
  /** entraînement de 5 minutes sur ce geste ou cette notion : ne compte pas dans l'objectif de la semaine */
  mini?: string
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
  /** entrée notée par Claude à partir de la conversation */
  by?: 'claude'
  title?: string
  /** ce qui a été travaillé, en clair */
  contenu?: string[]
  /** consigne à garder pendant toute la séance, déduite de la correction (ce ne sont pas les mots du coach) */
  fil?: string
  difficultes?: string[]
}

export interface AppState {
  v: 1
  settings: Settings
  seances: Record<number, 'ok' | 'redo'>
  gestes: Record<string, GesteProgress>
  sessions: SessionLog[]
  club: ClubLog[]
  sparring: { date?: string; objectif?: string }
  /** prochaine séance prévue */
  rdv?: { date: string; time?: string }
  /** séance en cours, pour reprendre après une interruption */
  pos?: Draft
}

export const defaultState = (): AppState => ({
  v: 1,
  settings: { clubDays: [4], homePerWeek: 2, minutes: 30, snd: true, voice: true, calls: 'lent', corde: true, pompes: 1 },
  seances: {},
  gestes: {},
  sessions: [],
  club: [],
  sparring: {},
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
  marks?: Mark[]
  /** séries ajoutées après une note trop basse */
  extra?: number
  /** entraînement de 5 minutes : clé du geste ou de la notion */
  mini?: string
  /** séance mise de côté pendant les 5 minutes, rendue à la fin */
  after?: Draft
}
