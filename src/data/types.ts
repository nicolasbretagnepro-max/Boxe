export type PalKey =
  | 'install' | 'echauf' | 'rappel' | 'comprendre' | 'ralentir'
  | 'repeter' | 'bouger' | 'varier' | 'situation' | 'renfo' | 'bilan' | 'test'

export interface Step {
  /** bloc affiché (Échauffement, Le geste…) */
  b: string
  /** titre de l'étape */
  t: string
  /** durée d'un round en secondes (0 = à ton rythme) */
  w: number
  /** nombre de rounds / tours */
  n: number
  /** repos entre rounds en secondes */
  r: number
  pk: PalKey
  /** geste lié (clé de GESTES) */
  g: string | null
  cue: string
  list: string[]
  /** vidéos de démo (clés de VIDEOS) */
  v?: string[]
  /** schéma (clé de SCHEMAS) */
  sch?: string
  /** consigne spécifique à chaque round */
  rt?: string[]
  /** étape ajoutée par l'app */
  tag?: 'priorite' | 'rappel'
  /** le dernier round se filme : il est gardé quand la séance est raccourcie */
  film?: boolean
  /** tous les rounds se filment */
  filmAll?: boolean
  /** renfo qui sollicite les jambes */
  legs?: boolean
}

export interface Seance {
  id: number
  name: string
  sub: string
  /** nom court, pour le parcours */
  short: string
  /** gestes validés quand le critère est atteint */
  focus: string[]
  mat: string[]
  goal: string
  /** critères du test vidéo */
  criteria: string[]
  steps: Step[]
  /** séance à la carte, hors progression du niveau */
  bonus?: boolean
  /** à savoir avant de commencer, et la fiche à revoir */
  before?: [string, string]
}

export interface Geste {
  n: string
  aka: string
  brief: string
  why: string
  how: string[]
  bad: string[]
  ok: string
  reuse: string
  sch: string | null
  v: string[]
  /** exercice maison utilisé quand ce geste devient la priorité du coach */
  drill?: { cue: string; list: string[]; rt?: string[] }
}

export interface Level {
  id: number
  name: string
  sub: string
  /** gestes disponibles dans l'app */
  gestes: string[]
  /** gestes prévus, contenu à venir */
  upcoming: string[]
}
