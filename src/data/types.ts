export type PalKey = 'echauf' | 'ralentir' | 'repeter' | 'bouger' | 'situation' | 'renfo' | 'calme'

/** Une minute de travail : une situation, une consigne */
export interface Round {
  /** à lire en plein effort, 5 mots au plus */
  mot: string
  /** la consigne dite par la voix, 80 caractères au plus (deux lignes à l'écran) */
  txt: string
  /** démonstration, si ce n'est pas celle du geste ; « jab+direct » en montre deux, l'une après l'autre */
  demo?: string
  /** annonces dites pendant le round (data/annonces.ts) */
  ann?: string[]
}

export interface Step {
  /** bloc affiché (Échauffement, Le geste…) */
  b: string
  /** titre de l'étape */
  t: string
  /** durée d'un round en secondes */
  w: number
  /** nombre de rounds / tours */
  n: number
  /** repos entre rounds en secondes */
  r: number
  pk: PalKey
  /** geste lié (clé de GESTES) */
  g: string | null
  cue: string
  /** repères à lire avant de commencer ; mouvements montrés un par un pour l'échauffement, le physique et les étirements */
  list: string[]
  /** entre deux mouvements de la liste : secondes pour s'installer, comprises dans `w` */
  tr?: number
  /** une situation différente à chaque round */
  rounds?: Round[]
  /** schéma (clé de SCHEMAS) */
  sch?: string
  /** étape en cours d'un geste complexe : « étape 1 sur 4 » */
  et?: string
  /** vidéo à montrer, si ce n'est pas celle du geste */
  demo?: string
  /** étape ajoutée ou marquée parce que ton coach l'a demandée */
  tag?: 'priorite'
  /** consigne affichée pendant l'effort, 5 mots au plus ; sinon celle du geste (MOTS) */
  mot?: string
  /** annonces choisies par l'utilisateur (séance libre) */
  annonces?: string[]
}

/**
 * Une séance : une seule nouveauté. L'échauffement, le physique et le retour au calme sont ajoutés par buildSession.
 */
export interface Seance {
  id: number
  name: string
  sub: string
  /** nom court, pour le parcours */
  short: string
  /** ce qu'elle t'apporte, en une phrase : la raison affichée sur l'accueil */
  pourquoi: string
  /** gestes travaillés ; le premier est le geste du jour, celui de la question de fin */
  focus: string[]
  /** niveau 6 : pas de geste nouveau, une intention. La question de fin porte sur elle, et ne change l'état d'aucun geste */
  intention?: string
  /** à quoi on reconnaît que le geste est acquis */
  goal: string
  /** les deux repères du geste, dits pendant la préparation */
  points: [string, string]
  /** fin de l'échauffement : deux rounds légers qui préparent le geste */
  prepa: [Round, Round]
  /** le geste du jour : 6 situations ; `coupe` est le round retiré en 20 minutes */
  geste: { t: string; rounds: Round[]; coupe: number }
  /** second travail, en 45 minutes seulement */
  suite: { t: string; g: string; rounds: Round[] }
  /** shadow à thème : 4 rounds, le dernier est libre */
  shadow: { t: string; cue: string; rounds: Round[] }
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
  drill?: { cue: string; list: string[] }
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
