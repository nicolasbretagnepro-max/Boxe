import { SEANCES } from '../data/seances'
import type { Seance, Step } from '../data/types'
import { buildSession, nextSeance, palierOf, prioriteClub, type Priority } from './coach'
import { CLUB_DEPLACE } from '../data/journal'
import { physiqueDe } from '../data/physique'
import { addDays, dow, weekStart } from './dates'
import { libreSteps, miniSteps, notionOf } from './pratique'
import type { AppState, Draft } from './state'

export interface TodayPlan {
  seance: Titre & Pick<Seance, 'before' | 'intention'>
  steps: Step[]
  priority: Priority | null
  noLegs: boolean
  minutes: 20 | 30 | 45
}

/** Cours au club ce jour-là : le jour habituel, sauf les semaines où il est déplacé */
export const jourDeClub = (state: AppState, d: string): boolean =>
  state.settings.club && ((state.settings.carnet ? CLUB_DEPLACE[weekStart(d)]?.includes(d) : undefined) ?? state.settings.clubDays.includes(dow(d)))

/** Entraînement court : ne change pas la progression du programme */
type Titre = Pick<Seance, 'id' | 'name' | 'sub' | 'focus' | 'goal' | 'pourquoi'>
const COURTE: Titre = { id: 0, name: '5 minutes', sub: '', focus: [], goal: '', pourquoi: '' }

/** La séance telle qu'elle sera jouée ce jour-là */
export function sessionFor(state: AppState, date: string, minutes?: 20 | 30 | 45, seanceId?: number, mini?: string, libre?: Draft['libre']): TodayPlan {
  if (libre) {
    const seance = { ...COURTE, name: 'Séance libre', sub: 'Séance libre' }
    return { seance, steps: libreSteps(libre.coups, libre.rounds), priority: null, noLegs: false, minutes: 20 }
  }
  if (mini) {
    const seance = { ...COURTE, sub: notionOf(mini)?.name ?? '' }
    return { seance, steps: miniSteps(mini, state.sessions), priority: null, noLegs: false, minutes: 20 }
  }
  const seance = (seanceId && SEANCES.find(s => s.id === seanceId)) || nextSeance(state)
  const m = minutes ?? state.settings.minutes
  const priority = prioriteClub(state, date)
  const noLegs = jourDeClub(state, addDays(date, 1))
  // en 45 minutes, on revoit le geste de la séance d'avant, s'il a déjà été travaillé
  const avant = SEANCES[SEANCES.findIndex(s => s.id === seance.id) - 1]?.focus[0]
  const revoir = avant && avant !== seance.focus[0] && state.gestes[avant] ? avant : undefined
  return {
    seance, priority, noLegs, minutes: m,
    steps: buildSession(seance, { minutes: m, priority, noLegs, revoir, tour: state.sessions.filter(s => s.completed && !s.mini).length, corde: state.settings.corde, pompes: state.settings.pompes, physique: physiqueDe(state.settings), palier: priority?.geste ? palierOf(state.sessions, priority.geste) : 0 }),
  }
}

/** Ce qu'il faut avoir sous la main */
export const materiel = (steps: Step[]): string[] => {
  const l = steps.flatMap(p => p.list)
  return [steps.some(p => p.g === 'corde') && 'Corde', l.some(x => /haltère/.test(x)) && 'Haltères', l.some(x => /une chaise/.test(x)) && 'Chaise', l.some(x => /une table/.test(x)) && 'Table'].filter(x => !!x) as string[]
}
