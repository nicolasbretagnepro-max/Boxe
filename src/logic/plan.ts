import { ALL_SEANCES } from '../data/seances'
import type { Seance, Step } from '../data/types'
import { buildSession, dueReviews, nextSeance, palierOf, prioriteClub, type Priority } from './coach'
import { CLUB_DEPLACE } from '../data/journal'
import { physiqueDe } from '../data/physique'
import { addDays, dow, weekStart } from './dates'
import { libreSteps, miniSteps, notionOf } from './pratique'
import type { AppState, Draft } from './state'

export interface TodayPlan {
  seance: Seance
  steps: Step[]
  priority: Priority | null
  reviews: string[]
  noLegs: boolean
  minutes: 20 | 30 | 45
}

/** Cours au club ce jour-là : le jour habituel, sauf les semaines où il est déplacé */
export const jourDeClub = (state: AppState, d: string): boolean =>
  state.settings.club && ((state.settings.carnet ? CLUB_DEPLACE[weekStart(d)]?.includes(d) : undefined) ?? state.settings.clubDays.includes(dow(d)))

/** Entraînement court : ni critère ni progression */
const COURTE: Seance = { id: 0, name: '5 minutes', short: '5 min', sub: '', pourquoi: '', focus: [], mat: [], goal: '', criteria: [], steps: [] }

/** La séance telle qu'elle sera jouée ce jour-là */
export function sessionFor(state: AppState, date: string, minutes?: 20 | 30 | 45, seanceId?: number, mini?: string, libre?: Draft['libre']): TodayPlan {
  if (libre) {
    const seance: Seance = { ...COURTE, name: 'Séance libre', short: 'Libre', sub: 'Séance libre' }
    return { seance, steps: libreSteps(libre.coups, libre.rounds), priority: null, reviews: [], noLegs: false, minutes: 20 }
  }
  if (mini) {
    const seance: Seance = { ...COURTE, sub: notionOf(mini)?.name ?? '' }
    return { seance, steps: miniSteps(mini, state.sessions), priority: null, reviews: [], noLegs: false, minutes: 20 }
  }
  const base = (seanceId && ALL_SEANCES.find(s => s.id === seanceId)) || nextSeance(state)
  // séance déjà faite : l'espace est prêt et la vidéo de départ existe
  const seance = state.seances[base.id] ? { ...base, steps: base.steps.filter(s => s.pk !== 'install' && !(s.pk === 'test' && s.g === 'test' && s.w > 0)) } : base
  const m = minutes ?? state.settings.minutes
  const priority = prioriteClub(state, date)
  // un geste retravaillé aujourd'hui ne peut pas être vérifié à froid : on rappelle les autres
  const inSeance = [...seance.focus, ...seance.steps.flatMap(s => (s.pk !== 'rappel' && s.g) || [])]
  const reviews = dueReviews(state.gestes, date, m === 20 ? 1 : 2, inSeance)
  const noLegs = jourDeClub(state, addDays(date, 1))
  return { seance, steps: buildSession(seance, { minutes: m, priority, reviews, noLegs, tour: state.sessions.filter(s => s.completed && !s.mini).length, corde: state.settings.corde, pompes: state.settings.pompes, physique: physiqueDe(state.settings), palier: priority?.geste ? palierOf(state.sessions, priority.geste) : 0 }), priority, reviews, noLegs, minutes: m }
}
