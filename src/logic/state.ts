export type Feel = 'facile' | 'juste' | 'dur'

/** rythme des annonces en shadow */
export type Rythme = 'lent' | 'moyen' | 'vif' | 'non'

/** niveau déclaré au questionnaire */
export type Niveau = 'jamais' | 'mois' | 'an' | 'reprise'

/** gêne physique déclarée : l'exercice à risque est remplacé (data/physique.ts) */
export type Gene = 'poignet' | 'epaule' | 'coude' | 'genou' | 'mollet' | 'dos' | 'coeur'

export interface Settings {
  /** questionnaire de départ fait ou passé */
  depart: boolean
  niveau?: Niveau
  /** cours en club ; sinon, l'app n'affiche rien sur le club */
  club: boolean
  /** jour(s) de club habituels, JS (0 = dimanche) : sert seulement à éviter le renfo jambes la veille */
  clubDays: number[]
  /** affiche les cours racontés à Claude (data/journal.ts) : réservé au téléphone de Nico */
  carnet: boolean
  minutes: 20 | 30 | 45
  snd: boolean
  voice: boolean
  calls: Rythme
  /** corde à sauter disponible ; sinon, cardio sans corde */
  corde: boolean
  halteres: boolean
  /** physique allégé : débutant ou reprise */
  doux: boolean
  genes: Gene[]
  /** problème de cœur ou malaises : le médecin a donné son accord */
  avisMedical: boolean
  /** niveau de pompes, de 0 (mains sur une table) à 3 (au sol) */
  pompes: number
  /** derniers coups choisis en séance libre */
  libre?: string[]
}

/**
 * learning = à travailler ; acquired = tient en séance, puis « tient à froid » après 2 réussites à froid.
 */
export interface GesteProgress {
  status: 'learning' | 'acquired'
  /** dates des réussites à froid (sans démonstration, avant tout travail du geste), 2 au plus */
  froid?: string[]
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
  /** noté à froid, sans démonstration */
  froid?: boolean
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
  /** entraînement court sur ce geste ou cette notion (« libre » : séance libre) : compte comme une pratique, pas comme une séance */
  mini?: string
  /** révision à froid de 4 minutes */
  revision?: true
  /** arrêtée à cause d'une douleur */
  arret?: true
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
  /** données converties au format du lot 1 (logic/storage.ts) */
  conv: 1
  settings: Settings
  /** skip : séance déjà maîtrisée, passée sans la faire */
  seances: Record<number, 'ok' | 'redo' | 'skip'>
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
  conv: 1,
  // sans réponse au questionnaire : rien de supposé, ni club, ni matériel, et un physique léger
  settings: { depart: false, club: false, clubDays: [], carnet: false, minutes: 30, snd: true, voice: true, calls: 'lent', corde: false, halteres: false, doux: true, genes: [], avisMedical: false, pompes: 0 },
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
  /** entraînement court : clé du geste ou de la notion, ou « libre » */
  mini?: string
  /** séance libre : coups annoncés et nombre de rounds */
  libre?: { coups: string[]; rounds: number }
  /** arrêtée à cause d'une douleur : le bilan ne demande aucun essai de plus */
  arret?: boolean
  /** séance mise de côté pendant les 5 minutes, rendue à la fin */
  after?: Draft
}

/** Première fois en boxe (ou questionnaire passé) : on ne lui propose pas de coups qu'il n'a pas appris */
export const debutant = (s: AppState): boolean => s.settings.niveau === 'jamais' || (!s.settings.niveau && s.settings.doux)

/** Cœur, malaises, douleur à la poitrine : pas de séance sans l'accord d'un médecin */
export const attendMedecin = (s: AppState): boolean => s.settings.genes.includes('coeur') && !s.settings.avisMedical
