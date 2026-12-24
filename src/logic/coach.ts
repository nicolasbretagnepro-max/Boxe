import { GESTES, GRADED } from '../data/gestes'
import { SEANCES } from '../data/seances'
import { avecPompes, CIRCUITS, HAUT, MOBILITES, REVEIL, REVEIL_HAUT, SANS_CORDE } from '../data/physique'
import type { Seance, Step } from '../data/types'
import { addDays, diffDays, weekStart } from './dates'
import { CLUB_NOTES } from '../data/journal'
import type { AppState, ClubLog, GesteProgress, SessionLog } from './state'

/* ---------- Journal du club ---------- */

/** Entrées notées par Claude (dans le code) + entrées ajoutées à la main dans l'app */
export function allClub(state: AppState): ClubLog[] {
  const ids = new Set(CLUB_NOTES.map(c => c.id))
  return [...CLUB_NOTES, ...state.club.filter(c => !ids.has(c.id))].sort((a, b) => (a.date < b.date ? 1 : -1))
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

/* ---------- Programme ---------- */

/** Toutes les séances sont validées : l'app passe en entretien */
export const levelDone = (state: AppState) => SEANCES.every(s => state.seances[s.id] === 'ok')

/**
 * La première séance non validée. Une fois le niveau fini, on entretient : d'abord la séance
 * qui contient le plus de gestes à reprendre, puis celle qui n'a pas été faite depuis le plus longtemps.
 */
export function nextSeance(state: AppState): Seance {
  const todo = SEANCES.find(s => state.seances[s.id] !== 'ok')
  if (todo) return todo
  const weak = (s: Seance) => s.focus.filter(g => state.gestes[g]?.status === 'learning').length
  const last = (s: Seance) => state.sessions.reduce((a, x) => (x.seanceId === s.id && x.date > a ? x.date : a), '')
  // la dernière séance est un bilan, pas un entraînement
  return SEANCES.slice(0, -1).sort((a, b) => weak(b) - weak(a) || (last(a) < last(b) ? -1 : last(a) > last(b) ? 1 : a.id - b.id))[0]
}

/* ---------- Rappels espacés ---------- */

const INTERVALS = [3, 7, 14, 30, 60]

export function validateGeste(p: GesteProgress | undefined, today: string): GesteProgress {
  return { status: 'acquired', validatedAt: p?.validatedAt ?? today, interval: INTERVALS[0], nextReview: addDays(today, INTERVALS[0]) }
}

/** Résultat d'un rappel : réussi → intervalle suivant, raté → le geste repasse en cours et revient dès la séance suivante */
export function reviewGeste(p: GesteProgress | undefined, success: boolean, today: string): GesteProgress {
  if (!p || p.status !== 'acquired') return success ? validateGeste(p, today) : { ...p, status: 'learning', interval: undefined, nextReview: addDays(today, 1) }
  if (!success) return { ...p, status: 'learning', interval: undefined, nextReview: addDays(today, 1) }
  const i = INTERVALS.indexOf(p.interval ?? INTERVALS[0])
  const next = INTERVALS[Math.min(i + 1, INTERVALS.length - 1)]
  return { ...p, interval: next, nextReview: addDays(today, next) }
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

/** Les rappels à juger en fin de séance : tout geste dû travaillé aujourd'hui, hors gestes du jour (jugés par le critère) */
export const reviewsToJudge = (gestes: Record<string, GesteProgress>, steps: Step[], focus: string[], today: string): string[] =>
  [...new Set(steps.map(s => s.g))].filter((g): g is string => !!g && !focus.includes(g) && isDue(gestes[g], today))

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
  /** geste complexe : étapes déjà franchies */
  palier?: number
}

/** Change le nombre de rounds en gardant le dernier quand c'est lui qu'on filme */
function cutRounds(s: Step, n: number): Step {
  if (n >= s.n) return s
  const rt = s.rt && (s.film || s.filmAll ? [...s.rt.slice(0, n - 1), s.rt[s.n - 1]] : s.rt.slice(0, n))
  return { ...s, n, rt }
}
const isCorde = (s: Step) => s.g === 'corde' || s.g === 'cardio'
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

export function buildSession(seance: Seance, o: BuildOptions): Step[] {
  const tour = o.tour ?? 0
  // séance à la carte de 30 minutes : échauffement plus court et un seul tour de renfo, pour garder les deux rounds de chaque geste
  let steps = seance.steps.map((s): Step => {
    if (s.g === 'mobil') return { ...s, ...MOBILITES[tour % MOBILITES.length], w: seance.bonus && o.minutes === 30 ? 180 : s.w }
    if (s.pk === 'renfo') return { ...s, n: seance.bonus && o.minutes === 30 ? 1 : s.n, list: CIRCUITS[tour % CIRCUITS.length] }
    if (s.g === 'corde' && seance.bonus && o.minutes === 30) return cutRounds(s, 1)
    return { ...s, list: [...s.list] }
  })

  if (o.minutes === 20) {
    steps = steps
      .filter(s => s.pk !== 'varier' && s.pk !== 'renfo')
      .map(s => {
        if (s.pk === 'situation') return cutRounds(s, 2)
        // version courte : un bloc qui échauffe et renforce remplace la corde et le circuit (sauf au bilan)
        if (s.g === 'corde') return seance.id === 8 ? { ...s, n: Math.min(s.n, 2) } : {
          ...s, t: o.noLegs ? 'Pompes et planche' : 'Burpees, pompes, planche', w: 120, n: 1, r: 15, g: 'renfo', rt: undefined, v: undefined,
          cue: 'Sans te presser : il faut être chaud, pas fatigué', list: o.noLegs ? REVEIL_HAUT : REVEIL,
        }
        if (s.g === 'mobil') return { ...s, w: 150 }
        return s
      })
  } else if (o.minutes === 45) {
    steps = steps.map(s => {
      if (s.pk === 'repeter') return { ...s, n: s.n + 1 }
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
  steps = steps.map(s => ({ ...s, list: avecPompes(s.list, o.pompes) }))

  const p = o.priority
  // la séance 8 est un bilan : on n'y ajoute pas d'exercice
  if (p?.geste && seance.id !== 8 && GRADED.includes(p.geste) && GESTES[p.geste]) {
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

/** Raccourcit la séance jusqu'à tenir dans la durée choisie (marge de 10 %) */
function fitDuration(steps: Step[], minutes: number, focus: string[]): Step[] {
  const target = minutes * 60 * 1.1
  // un geste jugé en fin de séance garde toujours au moins un exercice
  const only = (x: Step, all: Step[]) => !!x.g && focus.includes(x.g) && !all.some(y => y !== x && y.g === x.g && !['situation', 'test', 'rappel'].includes(y.pk))
  const cuts: ((s: Step[]) => Step[])[] = [
    // la version longue perd d'abord ses rounds en plus
    ...(minutes === 45 ? [
      (s: Step[]) => s.map(x => (x.pk === 'situation' && x.n > 3 ? cutRounds(x, 3) : x)),
      (s: Step[]) => s.map(x => (x.pk === 'repeter' && x.n > 2 && !x.tag ? cutRounds(x, x.n - 1) : x)),
    ] : []),
    s => s.filter(x => x.pk !== 'varier' || x.tag || only(x, s)),
    s => s.map(x => (x.pk === 'situation' ? cutRounds(x, 2) : x)),
    s => s.map(x => (x.pk === 'repeter' && x.n > 1 && !x.tag ? { ...x, n: 1 } : x)),
    s => s.map(x => (x.pk === 'renfo' && x.n > 1 ? { ...x, n: 1 } : x)),
    s => s.map(x => (isCorde(x) && x.n > 2 ? { ...x, n: 2 } : x)),
    s => s.map(x => (x.w && x.n === 1 && x.r > 15 ? { ...x, r: 15 } : x)),
    s => s.filter(x => x.pk !== 'bouger' || x.tag || only(x, s)),
    s => s.map(x => (x.pk === 'rappel' && x.n > 1 ? cutRounds(x, 1) : x)),
    s => s.map(x => (x.b === 'Priorité coach' && x.n > 1 ? { ...x, n: 1 } : x)),
    s => s.map(x => (x.g === 'mobil' ? { ...x, w: 120 } : x)),
    s => s.map(x => (isCorde(x) ? { ...x, n: 1 } : x)),
    s => s.filter((x, i) => x.pk !== 'rappel' || x.tag || s[i - 1]?.pk !== 'rappel'),
    s => s.filter(x => x.pk !== 'rappel' || x.tag),
    // le shadow garde toujours deux rounds : c'est lui qui prépare au sparring
    s => s.filter(x => x.b !== 'Défense'),
    s => s.map(x => (x.pk === 'situation' ? { ...x, w: Math.min(x.w, 90) } : x)),
    s => s.filter(x => x.pk !== 'renfo'),
  ]
  for (const cut of cuts) {
    if (totalSeconds(steps) <= target) break
    steps = cut(steps)
  }
  return steps
}

function addReview(steps: Step[], o: BuildOptions): Step[] {
  const raps = o.reviews.filter(g => GESTES[g] && !steps.some(s => s.g === g)).map((g): Step => {
    const G = GESTES[g]
    return {
      b: 'Rappel', t: G.n, w: o.reviews.length > 1 ? 90 : 120, n: 1, r: 0, pk: 'rappel', g,
      cue: G.ok, list: G.drill?.list ?? ['Séries de 10 à vitesse normale', 'Un seul point à surveiller : la consigne ci-dessus'],
      sch: G.sch ?? undefined, v: G.v, tag: 'rappel',
    }
  })
  let at = 0
  steps.forEach((s, i) => { if (s.pk === 'echauf' || s.pk === 'install') at = i + 1 })
  steps.splice(at, 0, ...raps)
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
 * Semaines de suite avec l'objectif atteint (la semaine en cours compte dès qu'elle est complète).
 * Un joker par mois : une semaine manquée entre deux semaines réussies ne casse pas la série, sans s'y ajouter.
 */
export function serie(state: AppState, today: string): { semaines: number; joker: boolean } {
  const per = state.settings.homePerWeek
  const byWeek = new Map<string, number>()
  for (const x of state.sessions) {
    if (!x.completed || x.mini) continue
    const w = weekStart(x.date)
    byWeek.set(w, (byWeek.get(w) ?? 0) + 1)
  }
  const ok = (w: string) => (byWeek.get(w) ?? 0) >= per
  const mois = (w: string) => w.slice(0, 7)
  const pris = new Set<string>()
  const ici = weekStart(today)
  let w = ok(ici) ? ici : addDays(ici, -7), semaines = 0
  for (;;) {
    if (ok(w)) semaines++
    else if (!pris.has(mois(w)) && ok(addDays(w, -7))) pris.add(mois(w))
    else break
    w = addDays(w, -7)
  }
  return { semaines, joker: !pris.has(mois(ici)) }
}

export const weekStreak = (state: AppState, today: string): number => serie(state, today).semaines

export function weekCount(state: AppState, today: string): number {
  const w = weekStart(today)
  return state.sessions.filter(x => x.completed && !x.mini && weekStart(x.date) === w).length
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
