import { GESTES, GRADED } from '../data/gestes'
import { BILAN, SEANCES } from '../data/seances'
import { adapte, adapteMobilite, avecPompes, CIRCUITS, HAUT, MOBILITES, REVEIL, REVEIL_HAUT, SANS_CORDE, SANS_SAUT, sansSaut, titreDe, type Physique } from '../data/physique'
import type { Seance, Step } from '../data/types'
import { addDays, diffDays } from './dates'
import { CLUB_NOTES } from '../data/journal'
import { UNITS } from './pratique'
import type { AppState, ClubLog, GesteProgress, SessionLog } from './state'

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

/** Séance validée, ou passée parce que déjà maîtrisée */
export const passee = (state: AppState, id: number) => ['ok', 'skip'].includes(state.seances[id])

/** Plus aucune séance à découvrir : l'app passe en entretien */
export const levelDone = (state: AppState) => SEANCES.every(s => passee(state, s.id))

/**
 * La première séance non validée. Une fois le niveau fini, on entretient : d'abord la séance
 * qui contient le plus de gestes à reprendre, puis celle qui n'a pas été faite depuis le plus longtemps.
 */
export function nextSeance(state: AppState): Seance {
  const todo = SEANCES.find(s => !passee(state, s.id))
  if (todo) return todo
  const weak = (s: Seance) => s.focus.filter(g => state.gestes[g]?.status === 'learning').length
  const last = (s: Seance) => state.sessions.reduce((a, x) => (x.seanceId === s.id && x.date > a ? x.date : a), '')
  // la dernière séance est un bilan, pas un entraînement
  return SEANCES.filter(s => s.id !== BILAN).sort((a, b) => weak(b) - weak(a) || (last(a) < last(b) ? -1 : last(a) > last(b) ? 1 : 0))[0]
}

/** Pourquoi cette séance, en une phrase */
export function raison(state: AppState, s: Seance): string {
  if (levelDone(state)) return s.focus.some(g => state.gestes[g]?.status === 'learning') ? 'Un geste de cette séance est à retravailler.' : 'Pour entretenir : c’est celle que tu as faite il y a le plus longtemps.'
  return `${state.seances[s.id] === 'redo' ? 'Tu n’as pas encore validé son critère. ' : ''}${s.pourquoi}`
}

/* ---------- Rappels espacés ---------- */

const INTERVALS = [3, 7, 14, 30, 60]
/** Réussis sur 5 pour qu'un geste tienne */
export const REUSSI = 4
/** Dates différentes à réussir à froid */
export const FROID = 2

/** Où en est un geste : 0 pas commencé, 1 à travailler, 2 tient en séance, 3 tient à froid */
export const etatGeste = (p: GesteProgress | undefined): 0 | 1 | 2 | 3 =>
  !p ? 0 : p.status === 'learning' ? 1 : (p.froid?.length ?? 0) >= FROID ? 3 : 2

/**
 * Une note de 0 à 5 sur un geste.
 * En séance, 4 sur 5 : le geste tient, à revoir à froid dans 3 jours.
 * À froid, 4 sur 5 : le rappel suivant s'éloigne ; à la deuxième date, le geste tient à froid.
 * En dessous, il recule d'une étape et revient dès la prochaine séance.
 */
export function noterGeste(p: GesteProgress | undefined, n: number, froid: boolean, today: string): GesteProgress {
  const etat = etatGeste(p)
  if (n < REUSSI) {
    const demain = addDays(today, 1)
    return etat === 3 ? { ...p!, froid: [], interval: INTERVALS[0], nextReview: demain }
      : { ...p, status: 'learning', froid: undefined, interval: undefined, nextReview: demain }
  }
  // réussir en séance un geste qui tient déjà ne dit rien de plus : seul un essai à froid le confirme
  if (!froid && etat >= 2) return p!
  if (etat < 2) return { status: 'acquired', validatedAt: p?.validatedAt ?? today, froid: froid ? [today] : [], interval: INTERVALS[0], nextReview: addDays(today, INTERVALS[0]) }
  const next = INTERVALS[Math.min(INTERVALS.indexOf(p!.interval ?? INTERVALS[0]) + 1, INTERVALS.length - 1)]
  return { ...p!, froid: [...new Set([...(p!.froid ?? []), today])].slice(0, FROID), interval: next, nextReview: addDays(today, next) }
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

/** Étape de rappel à froid ajoutée par l'app */
export const aFroid = (s: Step) => s.tag === 'rappel'

/** Les gestes à noter en fin de séance : 2 au plus, travaillés aujourd'hui et qui ne tiennent pas encore. Ceux du jour d'abord. */
export const gestesANoter = (gestes: Record<string, GesteProgress>, steps: Step[], focus: string[]): string[] => {
  const vus = steps.filter(s => counts(s) && !aFroid(s)).map(s => s.g!)
  const froids = steps.filter(aFroid).map(s => s.g)
  return [...new Set([...focus.filter(g => vus.includes(g)), ...vus])].filter(g => !froids.includes(g) && etatGeste(gestes[g]) < 2).slice(0, 2)
}

/** Avis tiré des répétitions comptées ; null si rien n'a été compté */
export const reviewFromReps = (r: [number, number] | undefined): boolean | null => (r && r[1] ? r[0] / r[1] >= 0.8 : null)

/* ---------- Construction de la séance du jour ---------- */

export interface BuildOptions {
  minutes: 20 | 30 | 45
  priority: Priority | null
  /** gestes à rappeler après l'échauffement */
  reviews: string[]
  /** pas de renfo jambes (veille du club) */
  noLegs: boolean
  /** numéro de la séance : fait tourner l'échauffement et le renfo */
  tour?: number
  /** corde disponible (sinon, cardio sans corde) */
  corde?: boolean
  /** niveau de pompes (data/physique.ts) */
  pompes?: number
  /** ce que le corps et le matériel permettent ; absent : aucune adaptation */
  physique?: Physique
  /** geste complexe : étapes déjà franchies */
  palier?: number
}

/** Change le nombre de rounds en gardant le dernier quand c'est lui qu'on filme */
function cutRounds(s: Step, n: number): Step {
  if (n >= s.n) return s
  const rt = s.rt && (s.film || s.filmAll ? [...s.rt.slice(0, n - 1), s.rt[s.n - 1]] : s.rt.slice(0, n))
  return { ...s, n, rt }
}
const isCorde = (s: Step) => s.g === 'corde' || s.g === 'cardio' || s.t === SANS_SAUT.t
const FREE = 'Libre : reprends ce qui a été le plus dur.'


/** Étapes franchies sur un geste complexe : une par séance où la moyenne atteint 8 sur 10 */
export const palierOf = (sessions: SessionLog[], g: string): number =>
  sessions.filter(s => reviewFromReps(s.reps[g]) === true).length

/** L'exercice du moment sur un geste : l'étape à franchir, ou l'exercice complet */
export function drillOf(g: string, palier = 0) {
  const G = GESTES[g], e = G?.paliers?.[palier]
  if (e) return { ...e, rt: undefined, pk: 'ralentir' as const, et: `étape ${palier + 1} sur ${G.paliers!.length + 1}` }
  return G?.drill ? { ...G.drill, t: G.n, ok: undefined, demo: undefined, et: undefined, pk: 'repeter' as const } : undefined
}

/** Fin de l'échauffement : la garde, puis des pas lents */
const GARDE_PAS: Step = {
  b: 'Échauffement', t: 'Garde et pas lents', w: 60, n: 2, r: 0, pk: 'echauf', g: 'garde', cue: 'Petits pas, mains hautes', mot: 'Petits pas, mains hautes', demos: ['garde', 'pas'],
  list: ['Épaules relâchées, souffle tranquille', 'Avant, arrière, puis sur les côtés'], rt: ['Monte la garde, puis relâche les épaules.', 'Petits pas lents dans tous les sens, mains hautes.'],
}

/**
 * La séance du jour. L'échauffement dure 6 minutes et n'est jamais coupé : mobilité, mise en route, garde et pas lents.
 */
export function buildSession(seance: Seance, o: BuildOptions): Step[] {
  const tour = o.tour ?? 0
  let steps = seance.steps.map((s): Step => {
    if (s.g === 'mobil') return { ...s, ...MOBILITES[tour % MOBILITES.length], w: 120 }
    if (s.pk === 'renfo') return { ...s, list: CIRCUITS[tour % CIRCUITS.length] }
    // la version longue a un round de plus pour monter en température
    if (s.g === 'corde') return { ...s, w: 120, n: o.minutes === 45 ? 2 : 1, rt: s.rt && (o.minutes === 45 ? [s.rt[0], s.rt[s.rt.length - 1]] : s.rt.slice(-1)) }
    return { ...s, list: [...s.list] }
  })
  steps.splice(finEchauf(steps), 0, GARDE_PAS)

  if (o.minutes === 20) {
    steps = steps
      .filter(s => s.pk !== 'varier' || s.lien)
      .map(s => {
        if (s.pk === 'situation') return cutRounds(s, 2)
        // version courte : un petit bloc, gardé seulement s'il reste du temps
        if (s.pk === 'renfo') return { ...s, t: '', w: 120, n: 1, r: 15, legs: false, cue: 'Sans te presser', list: o.noLegs ? REVEIL_HAUT : REVEIL }
        return s
      })
  } else if (o.minutes === 45) {
    steps = steps.map(s => {
      if (s.pk === 'repeter') return { ...s, n: s.n + 1, rt: s.rt && [...s.rt, s.rt[s.rt.length - 1]] }
      if (s.pk === 'situation') return { ...s, n: s.n + 1, rt: s.rt && (s.film ? [...s.rt.slice(0, -1), FREE, ...s.rt.slice(-1)] : [...s.rt, FREE]) }
      return s
    })
  }

  if (o.noLegs) {
    steps = steps.map(s => (s.pk === 'renfo' && s.legs ? { ...s, legs: false, list: HAUT, cue: 'Haut du corps seulement : club demain' } : s))
  }

  if (o.corde === false) {
    steps = steps.map(s => (s.g === 'corde' ? { ...s, t: 'Cardio sans corde', g: 'cardio', cue: 'Réceptions souples, sans bruit', list: ['Sur la pointe des pieds', 'Mains en garde, épaules relâchées'], v: undefined, rt: SANS_CORDE[tour % SANS_CORDE.length] } : s))
  }
  const ph = o.physique
  if (ph) {
    steps = steps.map(s => {
      if (s.g === 'mobil') { const list = adapteMobilite(s.list, ph); return list.join() === s.list.join() ? s : { ...s, list, cue: 'Délie tout, sans forcer' } }
      if (s.g === 'renfo') return { ...s, n: ph.doux ? 1 : s.n, list: adapte(s.list, ph, !o.noLegs) }
      // ni corde ni rebonds quand un tendon ou un genou fait mal
      if (isCorde(s) && sansSaut(ph)) return { ...s, ...SANS_SAUT, g: null, v: undefined }
      return s
    })
  }
  // version courte : le titre dit ce qu'il y a vraiment dans le bloc
  steps = steps.map(s => (s.g === 'renfo' ? { ...s, t: s.t || titreDe(s.list), list: avecPompes(s.list, o.pompes) } : s))

  const p = o.priority
  // la séance 8 est un bilan : on n'y ajoute pas d'exercice
  if (p?.geste && seance.id !== BILAN && GRADED.includes(p.geste) && GESTES[p.geste]) {
    const coach = `Coach : « ${p.text} »`
    const existing = steps.filter(s => s.g === p.geste && ['ralentir', 'repeter', 'bouger'].includes(s.pk))
    if (existing.length) {
      steps = steps.map(s => (existing.includes(s) ? { ...s, tag: 'priorite' as const, list: [coach, ...s.list] } : s))
    } else {
      const G = GESTES[p.geste], d = drillOf(p.geste, o.palier)
      const prio: Step = {
        b: 'Priorité coach', t: d?.t ?? G.n, w: 120, n: o.minutes === 20 || d?.pk === 'ralentir' ? 1 : 2, r: 30, pk: d?.pk ?? 'repeter', g: p.geste,
        // la correction peut décrire l'erreur (« ta main descend ») : elle s'affiche comme un rappel, jamais comme un ordre
        cue: d?.cue ?? 'Un seul point : la correction de ton coach',
        list: d ? [...d.list, coach] : [coach, 'Séries de 10 à 75 %, pause de contrôle après chacune', `Réussi si : ${G.ok.replace(/^./, c => c.toLowerCase())}`],
        ok: d?.ok, et: d?.et, demo: d?.demo, rt: d?.rt, sch: G.sch ?? undefined, v: G.v, tag: 'priorite',
      }
      const at = steps.findIndex(s => s.pk === 'situation')
      steps.splice(at < 0 ? steps.length : at, 0, prio)
    }
  }
  steps = addReview(steps, o)
  steps = fitDuration(steps, o.minutes, seance.focus)
  return steps
}

/** Place après l'installation et l'échauffement */
const finEchauf = (steps: Step[]) => steps.reduce((at, s, i) => (s.pk === 'echauf' || s.pk === 'install' ? i + 1 : at), 0)

/**
 * Raccourcit la séance jusqu'à tenir dans la durée choisie (marge de 10 %). Le renforcement part en premier.
 * Jamais coupés : l'échauffement, l'exercice qui relie un pas à un coup, deux rounds de shadow.
 */
function fitDuration(steps: Step[], minutes: number, focus: string[]): Step[] {
  const target = minutes * 60 * 1.1
  // un geste jugé en fin de séance garde toujours au moins un exercice
  const only = (x: Step, all: Step[]) => !!x.g && focus.includes(x.g) && !all.some(y => y !== x && y.g === x.g && !['situation', 'test', 'rappel'].includes(y.pk))
  const garde = (x: Step, all: Step[]) => !!x.tag || !!x.lien || only(x, all)
  const cuts: ((s: Step[]) => Step[])[] = [
    // la version longue perd d'abord ses rounds en plus
    ...(minutes === 45 ? [
      (s: Step[]) => s.map(x => (x.pk === 'situation' && x.n > 3 ? cutRounds(x, 3) : x)),
      (s: Step[]) => s.map(x => (x.pk === 'repeter' && x.n > 2 && !x.tag ? cutRounds(x, x.n - 1) : x)),
    ] : []),
    s => s.map(x => (x.pk === 'renfo' && x.n > 1 ? { ...x, n: 1 } : x)),
    ...(minutes === 20 ? [(s: Step[]) => s.filter(x => x.pk !== 'renfo')] : []),
    s => s.filter(x => x.pk !== 'varier' || garde(x, s)),
    s => s.map(x => (x.pk === 'rappel' && x.n > 1 ? cutRounds(x, 1) : x)),
    s => s.filter((x, i) => x.pk !== 'rappel' || x.tag || s[i - 1]?.pk !== 'rappel'),
    s => s.map(x => (x.pk === 'situation' ? cutRounds(x, 2) : x)),
    s => s.map(x => (x.w && x.n === 1 && x.r > 15 ? { ...x, r: 15 } : x)),
    s => s.filter(x => x.pk !== 'renfo'),
    s => s.map(x => (x.pk === 'repeter' && x.n > 1 && !x.tag ? cutRounds(x, 1) : x)),
    s => s.filter(x => x.pk !== 'rappel' || x.tag),
    s => s.map(x => (x.b === 'Priorité coach' && x.n > 1 ? { ...x, n: 1 } : x)),
    s => s.filter(x => x.pk !== 'bouger' || garde(x, s)),
    s => s.filter(x => x.b !== 'Défense'),
    s => s.map(x => (x.pk === 'situation' ? { ...x, w: Math.min(x.w, 90) } : x)),
    s => s.map(x => (x.w > 90 && ['comprendre', 'ralentir', 'repeter', 'bouger', 'varier'].includes(x.pk) ? { ...x, w: 90 } : x)),
    s => s.map(x => (x.w > 75 && ['comprendre', 'ralentir', 'repeter', 'bouger', 'varier'].includes(x.pk) ? { ...x, w: 75 } : x)),
  ]
  for (const cut of cuts) {
    if (totalSeconds(steps) <= target) break
    steps = cut(steps)
  }
  return steps
}

/** Rappel à froid : juste après l'échauffement, sans démonstration ni travail du geste avant */
function addReview(steps: Step[], o: BuildOptions): Step[] {
  // le rappel prévu par la séance sur le même geste laisse sa place
  steps = steps.filter(s => s.pk !== 'rappel' || !s.g || !o.reviews.includes(s.g))
  const raps = o.reviews.filter(g => GESTES[g] && !steps.some(s => s.g === g && s.b !== 'Priorité coach')).map((g): Step => {
    const G = GESTES[g]
    return {
      b: 'Rappel', t: G.n, w: 60, n: 1, r: 0, pk: 'rappel', g,
      cue: 'De mémoire, sans revoir la démonstration', list: ['5 essais à vitesse normale, une pause en garde après chacun', `Réussi si : ${UNITS[g]?.[1] ?? G.ok}`, 'Après les 5 essais, continue tranquillement jusqu’au bip'],
      sch: G.sch ?? undefined, v: G.v, tag: 'rappel',
    }
  })
  // la garde et les pas se vérifient avant « Garde et pas lents », sinon ils ne seraient plus à froid
  const base = raps.filter(s => ['garde', 'pas', 'lateral'].includes(s.g!))
  steps.splice(finEchauf(steps), 0, ...raps.filter(s => !base.includes(s)))
  const avant = steps.indexOf(GARDE_PAS)
  steps.splice(avant < 0 ? finEchauf(steps) : avant, 0, ...base)
  return steps
}

/** Repos avant l'étape suivante : un exercice en un seul round se repose après, pas entre les rounds */
export const restAfter = (p: Step) => (p.w && p.n === 1 ? Math.min(p.r, 30) : 0)

/** Durée estimée d'une étape (lecture et repos compris ; « à ton rythme » : 90 s, un tour de renfo : 2 min 30) */
export const stepSeconds = (p: Step) => {
  const gap = counts(p) ? Math.max(20, p.r) : p.r
  const tour = p.w || (p.pk === 'renfo' ? 150 : 90)
  return (p.w ? prepOf(p) : 0) + tour * p.n + gap * (p.n - 1)
}
/** Temps pour lire avant de commencer : plus long quand le geste est nouveau */
export const prepOf = (p: Step) => Math.max(['comprendre', 'ralentir'].includes(p.pk) ? 30 : 15, restAfter(p))
/** La première étape démarre quand on appuie : pas de temps de préparation */
export const totalSeconds = (steps: Step[]) => steps.reduce((a, p) => a + stepSeconds(p), 0) - (steps[0]?.w ? prepOf(steps[0]) : 0)

/** Étapes où l'on compte les répétitions propres */
export const counts = (s: Step) => !!s.g && GRADED.includes(s.g) && (['ralentir', 'repeter', 'bouger', 'varier', 'rappel'].includes(s.pk) || (s.pk === 'test' && !s.w))

/* ---------- Régularité et progression ---------- */

/**
 * Pratiques du mois (« 2026-12 ») : séances, 5 minutes et cours comptent. Un simple total : rien à perdre en s'arrêtant.
 */
export function pratiques(state: AppState, mois: string): number {
  const du = (d: string) => d.startsWith(mois)
  return state.sessions.filter(x => x.completed && du(x.date)).length + allClub(state).filter(c => du(c.date)).length
}

/** Pourcentage de répétitions propres sur un geste, séance par séance */
export function repsHistory(state: AppState, geste: string, max = 6): { date: string; pct: number }[] {
  return state.sessions
    .filter(x => x.reps[geste] && x.reps[geste][1] > 0)
    .slice(-max)
    .map(x => ({ date: x.date, pct: Math.round((100 * x.reps[geste][0]) / x.reps[geste][1]) }))
}

/** Ajustement proposé d'après le ressenti des deux dernières séances */
export function feelAdvice(state: AppState): 20 | 45 | null {
  const f = state.sessions.filter(x => x.feel).slice(-2).map(x => x.feel)
  if (f.length === 2 && f.every(x => x === 'dur')) return 20
  if (f.length === 2 && f.every(x => x === 'facile')) return 45
  return null
}
