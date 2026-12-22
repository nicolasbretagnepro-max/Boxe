import { SEANCES } from '../data/seances'
import type { Seance, Step } from '../data/types'
import { allClub, buildSession, currentPriority, dueReview, nextSeance, type Priority } from './coach'
import { addDays, dow } from './dates'
import type { AppState } from './state'

export interface TodayPlan {
  seance: Seance
  steps: Step[]
  priority: Priority | null
  review: string | null
  noLegs: boolean
  minutes: 20 | 30 | 45
}

/** La séance telle qu'elle sera jouée ce jour-là */
export function sessionFor(state: AppState, date: string, minutes?: 20 | 30 | 45, seanceId?: number): TodayPlan {
  const seance = (seanceId && SEANCES.find(s => s.id === seanceId)) || nextSeance(state)
  const m = minutes ?? state.settings.minutes
  const priority = currentPriority(allClub(state), date)
  const review = dueReview(state.gestes, date, seance.focus)
  const noLegs = state.settings.clubDays.includes(dow(addDays(date, 1)))
  return { seance, steps: buildSession(seance, { minutes: m, priority, review, noLegs }), priority, review, noLegs, minutes: m }
}
