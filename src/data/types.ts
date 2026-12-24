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
  /** à quoi on reconnaît une répétition réussie, si ce n'est pas le critère habituel du geste */
  ok?: string
  /** étape en cours d'un geste complexe : « étape 1 sur 4 » */
  et?: string
  /** vidéo à montrer, si ce n'est pas celle du geste */
  demo?: string
  /** démonstration propre à chaque round */
  demos?: string[]
  /** étape ajoutée par l'app */
  tag?: 'priorite' | 'rappel'
  /** le dernier round se filme : il est gardé quand la séance est raccourcie */
  film?: boolean
  /** tous les rounds se filment */
  filmAll?: boolean
  /** renfo qui sollicite les jambes */
  legs?: boolean
  /** relie un pas à un coup : jamais retiré, même en version courte */
  lien?: boolean
  /** consigne affichée pendant l'effort, 5 mots au plus ; sinon celle du geste (MOTS) */
  mot?: string
  /** annonces choisies par l'utilisateur (séance libre) */
  annonces?: string[]
}

export interface Seance {
  id: number
  name: string
  sub: string
  /** nom court, pour le parcours */
  short: string
  /** ce qu'elle t'apporte, en une phrase : la raison affichée sur l'accueil */
  pourquoi: string
  /** gestes validés quand le critère est atteint */
  focus: string[]
  mat: string[]
  goal: string
  /** critères du test vidéo */
  criteria: string[]
  steps: Step[]
  /** séance à la carte, hors progression du niveau */
  bonus?: boolean
  /** critères sans lesquels la séance n'est pas validée (numéros dans criteria) */
  must?: number[]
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
  /** geste complexe : étapes à franchir une par une, avant l'exercice complet (drill) */
  paliers?: { t: string; cue: string; list: string[]; ok: string; demo?: string }[]
}

export interface Level {
  id: number
  name: string
  sub: string
  gestes: string[]
  /** séances du niveau, dans l'ordre */
  seances: number[]
  /** ce qu'il faut réussir pour passer à la suite */
  passage: string
}
