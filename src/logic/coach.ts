import { GESTES, GRADED } from '../data/gestes'
import { SEANCES } from '../data/seances'
import type { Seance, Step } from '../data/types'
import { addDays, diffDays, dow, weekStart } from './dates'
import type { AppState, ClubLog, GesteProgress, Settings } from './state'

/* ---------- Priorité de la semaine ---------- */

export interface Priority {
  text: string
  geste: string | null
  date: string
}

/** La dernière correction du coach (moins de 14 jours) devient la priorité */
export function currentPriority(club: ClubLog[], today: string): Priority | null {
  const recent = club
    .filter(c => c.correction.trim() && diffDays(today, c.date) >= 0 && diffDays(today, c.date) <= 14)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
  const c = recent[0]
  return c ? { text: c.correction.trim(), geste: c.geste, date: c.date } : null
}

/* ---------- Programme ---------- */

export function nextSeance(state: AppState): Seance {
  return SEANCES.find(s => state.seances[s.id] !== 'ok') ?? SEANCES[SEANCES.length - 1]
}

/* ---------- Rappels espacés ---------- */

const INTERVALS = [3, 7, 14, 30, 60]

export function validateGeste(p: GesteProgress | undefined, today: string): GesteProgress {
  return { status: 'acquired', validatedAt: p?.validatedAt ?? today, interval: INTERVALS[0], nextReview: addDays(today, INTERVALS[0]) }
}

/** Résultat d'un rappel : réussi → intervalle suivant, raté → le geste repasse en cours */
export function reviewGeste(p: GesteProgress | undefined, success: boolean, today: string): GesteProgress {
  if (!p || p.status !== 'acquired') return success ? validateGeste(p, today) : { status: 'learning' }
  if (!success) return { ...p, status: 'learning', interval: undefined, nextReview: undefined }
  const i = INTERVALS.indexOf(p.interval ?? INTERVALS[0])
  const next = INTERVALS[Math.min(i + 1, INTERVALS.length - 1)]
  return { ...p, interval: next, nextReview: addDays(today, next) }
}

/** Le geste acquis dont le rappel est le plus en retard */
export function dueReview(gestes: Record<string, GesteProgress>, today: string, exclude: string[] = []): string | null {
  const due = Object.entries(gestes)
    .filter(([k, p]) => p.status === 'acquired' && p.nextReview && p.nextReview <= today && !exclude.includes(k))
    .sort((a, b) => ((a[1].nextReview ?? '') < (b[1].nextReview ?? '') ? -1 : 1))
  return due[0]?.[0] ?? null
}

/* ---------- Construction de la séance du jour ---------- */

export interface BuildOptions {
  minutes: 20 | 30 | 45
  priority: Priority | null
  review: string | null
  /** pas de renfo jambes (veille du club) */
  noLegs: boolean
}

const UPPER = ['Rowing × 10 par bras', 'Pompes × 10', 'Woodchop × 8 par côté', 'Planche 35 s']

export function buildSession(seance: Seance, o: BuildOptions): Step[] {
  let steps = seance.steps.map(s => ({ ...s, list: [...s.list] }))

  if (o.minutes === 20) {
    steps = steps
      .filter(s => s.pk !== 'varier' && s.pk !== 'renfo')
      .map(s => {
        if (s.pk === 'situation') return { ...s, n: Math.min(s.n, 2), rt: s.rt?.slice(0, 2) }
        if (s.g === 'corde') return { ...s, n: Math.min(s.n, 2) }
        if (s.g === 'mobil') return { ...s, w: 150 }
        return s
      })
  } else if (o.minutes === 45) {
    steps = steps.map(s => {
      if (s.pk === 'repeter') return { ...s, n: s.n + 1 }
      if (s.pk === 'situation') return { ...s, n: s.n + 1, rt: s.rt ? [...s.rt, 'Libre : reprends ce qui a été le plus dur.'] : s.rt }
      return s
    })
  }

  if (o.noLegs) {
    steps = steps.map(s => (s.pk === 'renfo' && s.legs ? { ...s, legs: false, list: UPPER, cue: 'Haut du corps seulement : club demain' } : s))
  }

  const p = o.priority
  if (p?.geste && GRADED.includes(p.geste) && GESTES[p.geste]) {
    const coach = `Coach : « ${p.text} »`
    const existing = steps.filter(s => s.g === p.geste && ['ralentir', 'repeter', 'bouger'].includes(s.pk))
    if (existing.length) {
      steps = steps.map(s => (existing.includes(s) ? { ...s, tag: 'priorite' as const, list: [coach, ...s.list] } : s))
    } else {
      const G = GESTES[p.geste]
      const prio: Step = {
        b: 'Priorité coach', t: G.n, w: 120, n: o.minutes === 20 ? 1 : 2, r: 30, pk: 'repeter', g: p.geste,
        cue: p.text, list: ['Séries de 10 à 75 %, pause de contrôle après chacune', 'Compte les répétitions propres'],
        sch: G.sch ?? undefined, v: G.v, tag: 'priorite',
      }
      const at = steps.findIndex(s => s.pk === 'situation')
      steps.splice(at < 0 ? steps.length : at, 0, prio)
    }
  }
  steps = addReview(steps, o)
  if (o.minutes === 45) return steps
  steps = fitDuration(steps, o.minutes)
  return steps
}

/** Raccourcit la séance jusqu'à tenir dans la durée choisie (marge de 10 %) */
function fitDuration(steps: Step[], minutes: number): Step[] {
  const target = minutes * 60 * 1.1
  const cuts: ((s: Step[]) => Step[])[] = [
    s => s.filter(x => x.pk !== 'varier' || x.tag),
    s => s.map(x => (x.pk === 'situation' && x.n > 2 ? { ...x, n: 2 } : x)),
    s => s.map(x => (x.pk === 'repeter' && x.n > 1 && !x.tag ? { ...x, n: 1 } : x)),
    s => s.map(x => (x.pk === 'renfo' && x.n > 1 ? { ...x, n: 1 } : x)),
    s => s.map(x => (x.g === 'corde' && x.n > 2 ? { ...x, n: 2 } : x)),
    s => s.filter(x => x.pk !== 'bouger' || x.tag),
    s => s.map(x => (x.b === 'Priorité coach' && x.n > 1 ? { ...x, n: 1 } : x)),
    s => s.map(x => (x.g === 'mobil' ? { ...x, w: 120 } : x)),
    s => s.map(x => (x.pk === 'situation' && x.n > 1 ? { ...x, n: 1 } : x)),
    s => s.filter(x => x.pk !== 'renfo'),
    s => s.map(x => (x.g === 'corde' ? { ...x, n: 1 } : x)),
  ]
  for (const cut of cuts) {
    if (totalSeconds(steps) <= target) break
    steps = cut(steps)
  }
  return steps
}

function addReview(steps: Step[], o: BuildOptions): Step[] {
  if (o.review && GESTES[o.review] && !steps.some(s => s.g === o.review)) {
    const G = GESTES[o.review]
    const rap: Step = {
      b: 'Rappel', t: G.n, w: 120, n: 1, r: 0, pk: 'rappel', g: o.review,
      cue: G.ok, list: ['Vitesse normale, une seule consigne : le critère', 'Compte les répétitions propres'],
      sch: G.sch ?? undefined, v: G.v, tag: 'rappel',
    }
    let at = 0
    steps.forEach((s, i) => { if (s.pk === 'echauf' || s.pk === 'install') at = i + 1 })
    steps.splice(at, 0, rap)
  }
  return steps
}

/** Durée estimée d'une étape (les étapes « à ton rythme » comptent 90 s par tour) */
export const stepSeconds = (p: Step) => (p.w ? p.w * p.n + p.r * (p.n - 1) : p.r * (p.n - 1) + 90 * p.n)
export const totalSeconds = (steps: Step[]) => steps.reduce((a, p) => a + stepSeconds(p), 0)

/** Étapes où l'on compte les répétitions propres */
export const counts = (s: Step) => !!s.g && GRADED.includes(s.g) && ['ralentir', 'repeter', 'bouger', 'varier', 'rappel'].includes(s.pk)

/* ---------- Planning ---------- */

export type DayKind = 'home' | 'club' | 'run' | 'rest'

export interface DayPlan {
  date: string
  kinds: DayKind[]
  /** séance maison la veille du club : pas de jambes */
  noLegs: boolean
  doneHome: boolean
  /** séance maison prévue par l'app (et pas ajoutée à la main) */
  auto: boolean
}

/** Choisit les jours maison : loin du club, pas les jours de course si possible, bien espacés */
export function pickHomeDays(s: Settings): number[] {
  const cand = s.homeDays.filter(d => !s.clubDays.includes(d))
  const idx = (d: number) => (d + 6) % 7 // lundi = 0
  const adjClub = (d: number) => s.clubDays.some(c => Math.abs(idx(c) - idx(d)) === 1)
  const picked: number[] = []
  while (picked.length < s.homePerWeek && picked.length < cand.length) {
    let best = -1
    let bestScore = -Infinity
    for (const d of cand) {
      if (picked.includes(d)) continue
      let sc = 0
      if (!adjClub(d)) sc += 2
      if (!s.runDays.includes(d)) sc += 1
      const gap = picked.length ? Math.min(...picked.map(p => Math.abs(idx(p) - idx(d)))) : 3
      sc += Math.min(gap, 3)
      if (sc > bestScore) { bestScore = sc; best = d }
    }
    picked.push(best)
  }
  return picked.sort((a, b) => idx(a) - idx(b))
}

export function planWeek(state: AppState, anyDay: string): DayPlan[] {
  const s = state.settings
  const start = weekStart(anyDay)
  const home = pickHomeDays(s)
  const days: DayPlan[] = []
  for (let i = 0; i < 7; i++) {
    const date = addDays(start, i)
    const d = dow(date)
    const kinds: DayKind[] = []
    if (s.clubDays.includes(d)) kinds.push('club')
    const ov = state.overrides[date]
    const planned = ov ? ov === 'home' : home.includes(d)
    const doneHome = state.sessions.some(x => x.date === date && x.completed)
    if (planned || doneHome) kinds.push('home')
    if (s.runDays.includes(d)) kinds.push('run')
    if (!kinds.length) kinds.push('rest')
    const nextIsClub = s.clubDays.includes(dow(addDays(date, 1)))
    days.push({ date, kinds, noLegs: nextIsClub, doneHome, auto: !ov && home.includes(d) })
  }
  return days
}

/** Déplace une séance maison d'un jour à l'autre (dans les overrides) */
export function moveHome(overrides: Record<string, 'home' | 'none'>, from: string, to: string) {
  return { ...overrides, [from]: 'none' as const, [to]: 'home' as const }
}

/* ---------- Régularité et progression ---------- */

/** Nombre de semaines complètes d'affilée (la semaine en cours compte si elle est déjà complète) */
export function weekStreak(state: AppState, today: string): number {
  const per = state.settings.homePerWeek
  const byWeek = new Map<string, number>()
  for (const x of state.sessions) {
    if (!x.completed) continue
    const w = weekStart(x.date)
    byWeek.set(w, (byWeek.get(w) ?? 0) + 1)
  }
  let w = weekStart(today)
  if ((byWeek.get(w) ?? 0) < per) w = addDays(w, -7)
  let n = 0
  while ((byWeek.get(w) ?? 0) >= per) { n++; w = addDays(w, -7) }
  return n
}

export function weekCount(state: AppState, today: string): number {
  const w = weekStart(today)
  return state.sessions.filter(x => x.completed && weekStart(x.date) === w).length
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

export const levelProgress = (state: AppState, gestes: string[]) =>
  gestes.filter(g => state.gestes[g]?.status === 'acquired').length
