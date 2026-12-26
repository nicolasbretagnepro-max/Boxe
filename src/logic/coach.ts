import { GESTES, GRADED } from '../data/gestes'
import { SEANCES } from '../data/seances'
import { adapte, adapteMobilite, avecPompes, CALMES, CIRCUITS, CORDE, CORDE_DEBUT, HAUT, MOBILITES, SANS_CORDE, SANS_SAUT, sansSaut, type Physique } from '../data/physique'
import type { Seance, Step } from '../data/types'
import { addDays, diffDays } from './dates'
import { CLUB_NOTES } from '../data/journal'
import type { AppState, Avis, ClubLog, GesteProgress, SessionLog } from './state'

/* ---------- Journal du club ---------- */

/** Entrées ajoutées dans l'app + celles notées par Claude (dans le code), affichées seulement si « C'est mon carnet » est activé */
export function allClub(state: AppState): ClubLog[] {
  const notes = state.settings.carnet ? CLUB_NOTES : []
  const ids = new Set(notes.map(c => c.id))
  return [...notes, ...state.club.filter(c => !ids.has(c.id))].sort((a, b) => (a.date < b.date ? 1 : -1))
}

/* ---------- Priorité de la semaine ---------- */

export interface Priority {
  text: string
  geste: string | null
  date: string
  /** consigne à garder pendant toute la séance */
  fil?: string
}

/** La dernière correction du coach (moins de 14 jours) devient la priorité */
export function currentPriority(club: ClubLog[], today: string): Priority | null {
  const recent = club
    .filter(c => c.correction.trim() && diffDays(today, c.date) >= 0 && diffDays(today, c.date) <= 14)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
  const c = recent[0]
  return c ? { text: c.correction.trim(), geste: c.geste, date: c.date, ...(c.fil ? { fil: c.fil } : {}) } : null
}

/** La correction du coach à suivre, pour qui va en club */
export const prioriteClub = (state: AppState, d: string): Priority | null =>
  state.settings.club ? currentPriority(allClub(state), d) : null

/* ---------- Programme ---------- */

/** Séance faite, ou passée parce que déjà maîtrisée : elle n'est plus proposée */
export const passee = (state: AppState, id: number) => ['ok', 'skip'].includes(state.seances[id])

/** Plus aucune séance à découvrir : l'app passe en entretien */
export const levelDone = (state: AppState) => SEANCES.every(s => passee(state, s.id))

/** Combien de fois cette séance a été jouée jusqu'au bout */
export const passages = (state: AppState, id: number): number => state.sessions.filter(x => x.completed && !x.arret && !x.mini && x.seanceId === id).length

/** Passages conseillés sur une séance ; trois au plus, même si le geste reste à revoir : il revient alors dans Réviser */
const CONSEILLES = 2, MAX = 3

/**
 * Après une séance : la suivante, ou la même encore une fois. « Acquis » suffit pour avancer.
 * Sans réponse, ou « Ça vient » : deux passages. « À revoir » : jusqu'à trois. Une séance déjà faite le reste.
 */
export function suiteDe(state: AppState, id: number, avis?: Avis): 'ok' | 'redo' | 'skip' {
  const avant = state.seances[id]
  if (avant === 'ok' || avant === 'skip') return avant
  const n = passages(state, id) + 1
  return avis === 'acquis' || n >= (avis === 'revoir' ? MAX : CONSEILLES) ? 'ok' : 'redo'
}

/** Les gestes à reprendre dans une séance. Une intention ne valide aucun geste : la refaire n'y changerait rien. */
const aReprendre = (state: AppState, s: Pick<Seance, 'focus' | 'intention'>) => (s.intention ? [] : s.focus.filter(g => state.gestes[g]?.status === 'learning'))

/**
 * La première séance qui n'est pas faite. Une fois le programme fini, on entretient : d'abord la séance
 * qui contient le plus de gestes à reprendre, puis celle qui n'a pas été faite depuis le plus longtemps.
 */
export function nextSeance(state: AppState): Seance {
  const todo = SEANCES.find(s => !passee(state, s.id))
  if (todo) return todo
  const weak = (s: Seance) => aReprendre(state, s).length
  const last = (s: Seance) => state.sessions.reduce((a, x) => (x.seanceId === s.id && x.date > a ? x.date : a), '')
  return [...SEANCES].sort((a, b) => weak(b) - weak(a) || (last(a) < last(b) ? -1 : last(a) > last(b) ? 1 : 0))[0]
}

/** Pourquoi cette séance, en une phrase */
export function raison(state: AppState, s: Pick<Seance, 'id' | 'focus' | 'pourquoi' | 'intention'>): string {
  if (levelDone(state)) return aReprendre(state, s).length ? 'Un geste de cette séance est à revoir.' : 'Pour entretenir : c’est celle que tu n’as pas faite depuis le plus longtemps.'
  if (state.seances[s.id] !== 'redo') return s.pourquoi
  return passages(state, s.id) < CONSEILLES ? 'Encore une fois : c’est au deuxième passage que le geste s’installe.' : 'Une dernière fois : il te manquait un détail. Tu peux aussi passer à la suite.'
}

/* ---------- Où en est un geste ---------- */

const INTERVALS = [3, 7, 14, 30, 60]
/** « Acquis » à deux dates différentes : le geste est acquis */
export const CONFIRME = 2

/** Où en est un geste : 0 pas commencé, 1 à revoir, 2 ça vient, 3 acquis */
export const etatGeste = (p: GesteProgress | undefined): 0 | 1 | 2 | 3 =>
  !p ? 0 : p.status === 'learning' ? 1 : (p.froid?.length ?? 0) >= CONFIRME ? 3 : 2

/**
 * Ton avis sur un geste, en fin de séance ou en révision.
 * « Acquis » une première fois : ça vient, on confirme un autre jour ; la deuxième date le rend acquis et espace les rappels.
 * « Ça vient » : à reprendre dans 3 jours. « À revoir » : dès le lendemain.
 */
export function donnerAvis(p: GesteProgress | undefined, avis: Avis, today: string): GesteProgress {
  const depuis = { validatedAt: p?.validatedAt ?? today }
  if (avis === 'revoir') return { ...p, status: 'learning', froid: [], interval: undefined, nextReview: addDays(today, 1) }
  // un geste acquis qui faiblit garde sa première réussite : une seule fois suffira pour le retrouver
  if (avis === 'vient') return { ...depuis, status: 'acquired', froid: (p?.froid ?? []).slice(0, 1), interval: INTERVALS[0], nextReview: addDays(today, INTERVALS[0]) }
  const deja = p?.status === 'acquired' ? p.froid ?? [] : []
  // deux fois le même jour ne prouve rien de plus
  if (deja.includes(today)) return p!
  const interval = deja.length ? INTERVALS[Math.min(INTERVALS.indexOf(p!.interval ?? INTERVALS[0]) + 1, INTERVALS.length - 1)] : INTERVALS[0]
  return { ...depuis, status: 'acquired', froid: [...deja, today].slice(0, CONFIRME), interval, nextReview: addDays(today, interval) }
}

/** Rappel dû : la date est passée, ou le geste a déjà été validé puis raté (anciennes données sans date) */
export const isDue = (p: GesteProgress | undefined, today: string): boolean =>
  !!p && (p.nextReview ? p.nextReview <= today : p.status === 'learning' && !!p.validatedAt)

/** Les gestes à rappeler, du plus en retard au moins en retard */
export function dueReviews(gestes: Record<string, GesteProgress>, today: string, max: number, exclude: string[] = []): string[] {
  return Object.entries(gestes)
    .filter(([k, p]) => isDue(p, today) && !exclude.includes(k))
    .sort((a, b) => ((a[1].nextReview ?? '') < (b[1].nextReview ?? '') ? -1 : 1))
    .slice(0, max)
    .map(([k]) => k)
}

/* ---------- Construction de la séance du jour ---------- */

export interface BuildOptions {
  minutes: 20 | 30 | 45
  priority: Priority | null
  /** pas de jambes dans le physique (veille du club) */
  noLegs: boolean
  /** numéro de la séance : fait tourner l'échauffement et le physique */
  tour?: number
  /** corde disponible (sinon, cardio sans corde) */
  corde?: boolean
  /** niveau de pompes (data/physique.ts) */
  pompes?: number
  /** ce que le corps et le matériel permettent ; absent : aucune adaptation */
  physique?: Physique
  /** geste complexe : étapes déjà franchies */
  palier?: number
  /** en 45 minutes : le geste de la séance d'avant, à revoir */
  revoir?: string
}

/** Étapes franchies sur un geste complexe : une par entraînement qui l'a fait travailler, sauf si tu l'as jugé « à revoir » */
export const palierOf = (sessions: SessionLog[], g: string): number =>
  sessions.filter(s => {
    const r = s.reps[g]
    return s.etape === g || (!!r?.[1] && r[0] / r[1] >= 0.8) || (s.mini === g && !!s.avis && s.avis !== 'revoir')
  }).length

/** L'exercice du moment sur un geste : l'étape à franchir, ou l'exercice complet */
export function drillOf(g: string, palier = 0) {
  const G = GESTES[g], e = G?.paliers?.[palier]
  if (e) return { ...e, pk: 'ralentir' as const, et: `étape ${palier + 1} sur ${G.paliers!.length + 1}` }
  return G?.drill ? { ...G.drill, t: G.n, ok: undefined, demo: undefined, et: undefined, pk: 'repeter' as const } : undefined
}

/** Secondes par mouvement de cardio ou de renfo, et pour s'installer entre deux exercices de renfo */
export const MOUV = 30, PLACE = 8

const minuscule = (x: string) => x.replace(/^./, c => c.toLowerCase())

/**
 * La séance du jour, en cinq blocs : échauffement, geste du jour (une situation par minute), shadow à thème, physique, retour au calme.
 * 20 minutes : chaque bloc est plus court. 45 minutes : une révision et un second travail en plus, pas des répétitions en plus.
 */
export function buildSession(seance: Seance, o: BuildOptions): Step[] {
  const tour = o.tour ?? 0, court = o.minutes === 20, long = o.minutes === 45, ph = o.physique
  const niveau = +(seance.name.match(/\d/)?.[0] ?? 1)
  const pris = <T,>(l: T[], quoi: number[]) => quoi.map(k => l[k])
  const steps: Step[] = []

  /* ---------- Échauffement : 5 minutes au moins ---------- */
  const E = 'Échauffement', nb = court ? 3 : 4, cardio = nb * MOUV
  const corde = niveau <= 2 ? CORDE_DEBUT : CORDE, sans = SANS_CORDE[tour % SANS_CORDE.length].slice(0, nb)
  if (ph && sansSaut(ph)) steps.push({ b: E, t: 'Mise en route sans sauts', w: cardio, n: 1, r: 0, pk: 'echauf', g: null, cue: 'Pose le pied en douceur, garde un rythme où tu peux parler', list: SANS_SAUT.slice(0, nb) })
  else if (o.corde === false) steps.push({ b: E, t: 'Cardio sans corde', w: cardio, n: 1, r: 0, pk: 'echauf', g: 'cardio', cue: 'Commence doucement, sans bruit', list: ph ? adapte(sans, ph) : sans })
  else steps.push({ b: E, t: 'Corde', w: cardio, n: 1, r: 0, pk: 'echauf', g: 'corde', cue: 'Commence doucement. Trop dur : saute sans la corde, en mimant', list: corde.slice(0, nb) })
  const mob = MOBILITES[tour % MOBILITES.length], base = mob.list.slice(0, court ? 4 : 5), mobList = ph ? adapteMobilite(base, ph) : base
  steps.push({ b: E, t: 'Mobilité', w: base.length * 25, n: 1, r: 0, pk: 'echauf', g: 'mobil', cue: mobList.join() === base.join() ? mob.cue : 'Délie tout, sans forcer', list: mobList })
  steps.push({ b: E, t: 'En garde, tout léger', w: 60, n: 2, r: 0, pk: 'echauf', g: seance.focus[0], cue: `Deux minutes sans forcer pour préparer ${seance.intention ? 'la situation' : 'le geste'} du jour`, list: [], rounds: seance.prepa })

  if (long && o.revoir && GESTES[o.revoir]) steps.push({
    b: 'Révision', t: GESTES[o.revoir].n, w: 60, n: 2, r: 30, pk: 'repeter', g: o.revoir, cue: 'Le geste de la séance d’avant', list: GESTES[o.revoir].how.slice(0, 2),
    rounds: [{ mot: 'Tranquille, puis juste', txt: 'Retrouve le geste sans te presser.' }, { mot: 'En changeant de place', txt: 'Le même geste, avec deux pas entre chaque.' }],
  })

  /* ---------- Le geste du jour ---------- */
  const G = seance.geste, rounds = court ? G.rounds.filter((_, k) => k !== G.coupe) : G.rounds
  steps.push({ b: seance.intention ? 'La situation du jour' : 'Le geste du jour', t: G.t, w: 60, n: rounds.length, r: 30, pk: 'repeter', g: seance.focus[0], cue: seance.points[0], list: [...seance.points], rounds })
  if (long) steps.push({ b: 'Pour aller plus loin', t: seance.suite.t, w: 60, n: 3, r: 30, pk: 'repeter', g: seance.suite.g, cue: GESTES[seance.suite.g].how[0], list: GESTES[seance.suite.g].how.slice(0, 2), rounds: seance.suite.rounds })

  /* ---------- La correction du coach ---------- */
  const p = o.priority, coach = p ? `Coach : « ${p.text} »` : ''
  let ajout = false
  if (p?.geste && GRADED.includes(p.geste) && GESTES[p.geste]) {
    const deja = steps.filter(s => s.g === p.geste && s.pk === 'repeter')
    if (deja.length) for (const s of deja) { s.tag = 'priorite'; s.list = [coach, ...s.list] }
    else {
      const C = GESTES[p.geste], d = drillOf(p.geste, o.palier)
      ajout = true
      steps.push({
        b: 'Priorité coach', t: d?.t ?? C.n, w: 60, n: court ? 1 : 2, r: 30, pk: d?.pk ?? 'repeter', g: p.geste,
        // la correction peut décrire l'erreur (« ta main descend ») : elle s'affiche comme un rappel, jamais comme un ordre
        cue: d?.cue ?? 'Un seul point : la correction de ton coach',
        list: [...(d ? d.list : [coach, 'Sans te presser, une pause en garde après chaque geste']), ...(d ? [coach] : []), `C’est bon si : ${minuscule(d?.ok ?? C.ok)}`],
        et: d?.et, demo: d?.demo, sch: C.sch ?? undefined, tag: 'priorite',
      })
    }
  }

  /* ---------- Shadow : le dernier round est toujours libre ---------- */
  const S = seance.shadow, quels = court ? [1, 3] : ajout ? [0, 1, 3] : [0, 1, 2, 3]
  steps.push({ b: 'Shadow', t: S.t, w: long || (!court && niveau >= 4) ? 120 : 90, n: quels.length, r: long ? 45 : 30, pk: 'situation', g: 'shadow', cue: S.cue, list: ['Place ton adversaire à deux pas devant toi', 'Relâché, à 60 % de ta vitesse : souffle sur chaque coup'], rounds: pris(S.rounds, quels) })

  /* ---------- Physique, puis retour au calme ---------- */
  const circuit = o.noLegs ? HAUT : CIRCUITS[tour % CIRCUITS.length]
  // un exercice du coach en plus : un exercice de renfo en moins, la durée promise est tenue
  const liste = avecPompes(ph ? adapte(circuit, ph, !o.noLegs) : circuit, o.pompes).slice(0, ajout && !long ? 3 : 4)
  steps.push({ b: 'Physique', t: o.noLegs ? 'Physique, haut du corps' : 'Physique', w: MOUV * liste.length + PLACE * (liste.length - 1), tr: PLACE, n: court || ph?.genes.includes('coeur') ? 1 : long ? 3 : 2, r: 30, pk: 'renfo', g: 'renfo', cue: o.noLegs ? 'Tes jambes se reposent : club demain' : 'À ton rythme : tu dois pouvoir parler', list: liste })
  const etire = CALMES[tour % CALMES.length], calme = ph ? adapte(etire, ph) : etire
  // de 30 à 45 secondes par position, même quand une gêne en retire une
  const pos = court ? calme.slice(0, 3) : calme
  steps.push({ b: 'Retour au calme', t: 'Souffle et étire-toi', w: (long ? 45 : MOUV) * pos.length, n: 1, r: 0, pk: 'calme', g: null, cue: 'Sans forcer, sans à-coups', list: pos })
  return steps
}

/** Étape faite de mouvements qui s'enchaînent tout seuls : échauffement, physique, étirements */
export const defile = (p: Step) => !p.rounds && p.list.length > 1 && ['echauf', 'renfo', 'calme'].includes(p.pk)

/** Où en est une étape à mouvements : lequel, combien de secondes il lui reste, et si l'on est en train de s'installer */
export function moment(p: Step, left: number): { k: number; reste: number; duree: number; place: boolean } {
  const n = p.list.length, tr = p.tr ?? 0, duree = (p.w - tr * (n - 1)) / n
  const t = Math.min(Math.max(0, p.w - left), p.w - 0.001), k = Math.min(n - 1, Math.floor((t + tr) / (duree + tr)))
  // chaque mouvement, sauf le premier, commence par le temps de s'installer
  const debut = k * (duree + tr), place = t < debut
  return { k, place, duree, reste: place ? debut - t : debut + duree - t }
}

/** « change de bras à la moitié » : ce que la voix dit au milieu du mouvement */
export const moitie = (x: string): string | undefined => x.match(/change de (bras|côté|jambe|pied|sens) à la moitié/)?.[0].replace(' à la moitié', '').replace(/^c/, 'C')

/** Repos avant l'étape suivante : un exercice en un seul round se repose après, pas entre les rounds */
export const restAfter = (p: Step) => (p.n === 1 ? Math.min(p.r, 30) : 0)

/** Temps pour lire et récupérer avant de commencer : plus long pour le geste du jour et le shadow */
export const prepOf = (p: Step) => (p.pk === 'ralentir' || (p.rounds && p.pk === 'repeter') ? 30 : p.rounds && p.pk === 'situation' ? 25 : 15)
/** Durée d'une étape, préparation et repos compris */
export const stepSeconds = (p: Step) => prepOf(p) + p.w * p.n + p.r * (p.n - 1)
/** La première étape démarre quand on appuie : pas de temps de préparation */
export const totalSeconds = (steps: Step[]) => steps.reduce((a, p) => a + stepSeconds(p), 0) - (steps[0] ? prepOf(steps[0]) : 0)

/** Ce qu'il reste à faire de la séance, à partir de l'étape i, dans l'état du lecteur */
export function resteSecondes(steps: Step[], i: number, ph: string, r: number, left: number): number {
  const p = steps[i], suite = totalSeconds(steps.slice(i + 1)) + (steps[i + 1] ? prepOf(steps[i + 1]) : 0)
  if (!p) return 0
  const apres = (p.n - r) * (p.w + p.r)
  return suite + (ph === 'work' ? left + apres : ph === 'rest' ? left + apres - p.r : (ph === 'prep' ? left : 0) + p.w * p.n + p.r * (p.n - 1))
}

/* ---------- Régularité ---------- */

/**
 * Pratiques du mois (« 2026-12 ») : séances, 5 minutes et cours comptent. Un simple total : rien à perdre en s'arrêtant.
 */
export function pratiques(state: AppState, mois: string): number {
  const du = (d: string) => d.startsWith(mois)
  return state.sessions.filter(x => x.completed && du(x.date)).length + allClub(state).filter(c => du(c.date)).length
}
