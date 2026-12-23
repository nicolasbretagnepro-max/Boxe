import { ALL_SEANCES } from '../data/seances'
import type { Seance, Step } from '../data/types'
import { allClub, buildSession, currentPriority, dueReviews, nextSeance, type Priority } from './coach'
import { addDays, dow } from './dates'
import { miniSteps, notionOf } from './pratique'
import type { AppState } from './state'

export interface TodayPlan {
  seance: Seance
  steps: Step[]
  priority: Priority | null
  reviews: string[]
  noLegs: boolean
  minutes: 20 | 30 | 45
}

/** La séance telle qu'elle sera jouée ce jour-là */
export function sessionFor(state: AppState, date: string, minutes?: 20 | 30 | 45, seanceId?: number, mini?: string): TodayPlan {
  if (mini) {
    const seance: Seance = { id: 0, name: '5 minutes', short: '5 min', sub: notionOf(mini)?.name ?? '', focus: [], mat: [], goal: '', criteria: [], steps: [] }
    return { seance, steps: miniSteps(mini), priority: null, reviews: [], noLegs: false, minutes: 20 }
  }
  const seance = (seanceId && ALL_SEANCES.find(s => s.id === seanceId)) || nextSeance(state)
  const m = minutes ?? state.settings.minutes
  const priority = currentPriority(allClub(state), date)
  // les gestes déjà au programme sont jugés en fin de séance : on rappelle les autres
  const inSeance = [...seance.focus, ...seance.steps.flatMap(s => s.g ?? [])]
  const reviews = dueReviews(state.gestes, date, m === 20 ? 1 : 2, inSeance)
  const noLegs = state.settings.clubDays.includes(dow(addDays(date, 1)))
  return { seance, steps: buildSession(seance, { minutes: m, priority, reviews, noLegs }), priority, reviews, noLegs, minutes: m }
}
