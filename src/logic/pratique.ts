import { GESTES, GRADED } from '../data/gestes'
import { NOTIONS } from '../data/notions'
import type { Step } from '../data/types'
import { allClub, currentPriority, drillOf, dueReviews, palierOf } from './coach'
import type { AppState, Draft, GesteProgress, Mark, SessionLog } from './state'

/* ---------- La note sur 10, après une série ---------- */

/** Objectif des paliers : 8 répétitions propres sur 10 */
export const GOAL = 8

/** Ce que l'on compte, et à quoi on reconnaît une répétition réussie */
export const UNITS: Record<string, [string, string]> = {
  garde: ['retours en garde', 'poings aux pommettes, pieds sur deux rails.'],
  pas: ['pas', "l'écart de tes pieds n'a pas changé."],
  lateral: ['pas', 'face au même mur, les pieds ne se croisent pas.'],
  carre: ['pas', 'garde haute, les pieds ne se croisent pas.'],
  pivot: ['pivots', 'sur la plante du pied, et tu finis en garde.'],
  jab: ['jabs', "la main droite n'a pas quitté la joue."],
  jabav: ['jabs', "même écart de pieds qu'au départ."],
  jabrec: ['jabs', "même écart de pieds qu'au départ."],
  djab: ['doubles jabs', 'un court, un complet.'],
  jabpivot: ['jabs + pivot', 'poing revenu, pivot, garde complète.'],
  direct: ['directs', 'le talon arrière tourne, la main gauche reste à la joue.'],
  undeux: ['1-2', 'le 2 part pendant que le 1 revient, et les deux mains reviennent en garde.'],
  contre2: ['ripostes', 'esquive et direct en un seul temps, main gauche haute.'],
  contre3: ['ripostes', 'esquive et crochet en un seul temps, main droite à la joue.'],
  roll32: ['enchaînements', 'le U, le crochet et le direct sans arrêt.'],
  jabcorps: ['jabs', "bras à l'horizontale, la main droite n'a pas quitté la joue."],
  c112: ['enchaînements', "même écart de pieds au moment du direct qu'au départ."],
  c121: ['enchaînements', 'le dernier jab part avec le recul du pied arrière.'],
  parade2: ['ripostes', 'parade et direct en un seul temps, main gauche haute.'],
  feinte2: ['enchaînements', 'la feinte ressemble au départ de ton vrai jab.'],
  esq4: ['enchaînements', 'sans temps mort, épaules relâchées.'],
}

/** « pas réussis », « ripostes réussies » */
export const reussis = (g: string) => `${UNITS[g][0]} ${UNITS[g][0] === 'ripostes' ? 'réussies' : 'réussis'}`

export interface NoteResult {
  /** refaire une série du même exercice, ou passer à la suite */
  to: 'round' | 'next'
  /** la série suivante se fait au ralenti */
  slow: boolean
  /** cette série n'était pas prévue */
  added: boolean
}

/**
 * Ce que l'app fait de la note : 8 et plus, on passe à la suite ; en dessous, encore une série ;
 * en dessous de 5, elle se fait au ralenti.
 */
export function afterNote(p: Step, note: number, round: number, rounds: number, canAdd: boolean): NoteResult {
  const left = round < rounds
  if (note >= GOAL) {
    // des consignes différentes à chaque round : on les fait toutes
    const same = ['ralentir', 'repeter'].includes(p.pk) && !p.rt
    return { to: left && !same ? 'round' : 'next', slow: false, added: false }
  }
  if (left) return { to: 'round', slow: note < 5, added: false }
  if (canAdd && p.w > 0 && p.pk !== 'test') return { to: 'round', slow: note < 5, added: true }
  return { to: 'next', slow: false, added: false }
}

/* ---------- Où tu en es sur un geste ---------- */

export const ETAPES = ['Découvert', 'Réussi au ralenti', 'Réussi à vitesse normale', 'Confirmé quelques jours plus tard']

const hasReps = (s: SessionLog, g: string) => (s.reps[g]?.[1] ?? 0) > 0

/** 0 = jamais travaillé, 3 = séance validée, 4 = encore réussi au premier rappel */
export function gesteLevel(gestes: Record<string, GesteProgress>, sessions: SessionLog[], g: string): number {
  if (gestes[g]?.status === 'acquired') return (gestes[g].interval ?? 0) > 3 ? 4 : 3
  const good = sessions.flatMap(s => s.marks ?? []).filter((m: Mark) => m.g === g && m.n >= GOAL)
  if (good.some(m => m.pk !== 'ralentir')) return 3
  if (good.length) return 2
  return gestes[g] || sessions.some(s => hasReps(s, g)) ? 1 : 0
}

/* ---------- 5 minutes sur un geste ---------- */

/** Le geste à proposer : un rappel en retard, sinon la correction du coach, sinon un geste en cours */
export function miniGeste(state: AppState, today: string): string {
  const ok = (g?: string | null): g is string => !!g && NOTIONS.some(n => n.key === g)
  const learning = Object.keys(state.gestes).filter(g => state.gestes[g].status === 'learning')
  return [dueReviews(state.gestes, today, 1)[0], currentPriority(allClub(state), today)?.geste, ...learning].find(ok) ?? 'pas'
}

/** La notion de la bibliothèque qui correspond à un geste (certaines n'ont pas la même clé) */
export const notionOf = (k: string) => NOTIONS.find(n => n.key === k) ?? NOTIONS.find(n => n.geste === k)
export const canPractice = (k: string) => !!notionOf(k)

/** Troisième exercice des 5 minutes : un déplacement ne s'ajoute pas à un déplacement, il se varie */
const MOVE: Record<string, [string, string, string[]]> = {
  coup: ['En te déplaçant', 'Un déplacement entre chaque répétition', ['Pas avant, arrière ou sur le côté', 'Reviens en garde avant de recommencer']],
  pas: ['Change de rythme', 'Trois pas lents, trois pas vifs', ['En avançant, puis en reculant', 'Regard devant, jamais sur tes pieds']],
  lateral: ['Change de côté', 'Deux pas à gauche, un à droite, puis l’inverse', ['Toujours face au même mur', 'Garde haute à chaque changement']],
  carre: ['Change de sens', 'Un tour dans un sens, un tour dans l’autre', ['Toujours face au même mur', 'Accélère sur un côté du carré']],
  pivot: ['Un pas, puis le pivot', 'Un pas avant ou arrière, puis pivote', ['Pose tes deux pieds avant de pivoter', 'Garde haute pendant toute la rotation']],
}

/** Quatre exercices courts, sans matériel. Le premier, très lent, sert d'échauffement. */
export function miniSteps(k: string, sessions: SessionLog[] = []): Step[] {
  const n = notionOf(k)
  if (!n) return []
  const g = n.geste && GRADED.includes(n.geste) ? n.geste : null
  const base = { b: '5 minutes', n: 1, r: 15, g: g ?? n.key }
  const drill = g ? drillOf(g, palierOf(sessions, g)) : undefined
  if (drill?.pk === 'ralentir') {
    // geste complexe : quatre fois la même étape, de plus en plus libre
    const e = { b: '5 minutes', n: 1, r: 10, g: g!, w: 50, t: drill.t, et: drill.et, demo: drill.demo, ok: drill.ok, pk: 'ralentir' as const, list: drill.list }
    return [
      { ...e, cue: drill.cue },
      { ...e, t: 'La même étape, plus fluide', cue: drill.cue },
      { ...e, t: 'Avec un déplacement', cue: 'Deux pas, puis la même étape', list: ['Pas avant, arrière ou sur le côté', ...drill.list.slice(0, 2)] },
      { ...e, r: 0, t: 'Shadow libre', pk: 'situation', cue: 'Place cette étape au bon moment', list: [n.when, 'Relâché : souffle sur chaque coup'] },
    ]
  }
  const list = drill?.list ?? n.keys
  const move = MOVE[n.key] ?? MOVE.coup
  return [
    { ...base, t: 'Au ralenti', w: 60, pk: 'ralentir', cue: n.keys[0], list },
    { ...base, t: 'À vitesse normale', w: 60, pk: 'repeter', cue: drill?.cue ?? n.keys[1] ?? n.keys[0], list: ['Séries de 10, 5 s de pause en garde', ...n.keys.slice(0, 2)] },
    { ...base, t: move[0], w: 60, pk: 'bouger', cue: move[1], list: [...move[2], n.keys[2] ?? n.keys[0]] },
    { ...base, r: 0, t: 'Shadow libre', w: 60, pk: 'situation', cue: 'Place le geste au bon moment', list: [n.when, 'Relâché : souffle sur chaque coup'] },
  ]
}

/** Lance 5 minutes sur un geste ; la séance en cours est mise de côté et rendue à la fin */
export const miniDraft = (state: AppState, k: string, today: string): Draft => ({
  seanceId: 0, step: 0, minutes: 20, date: today, reps: {}, checks: [], worked: 0,
  mini: k, after: state.pos?.mini ? state.pos.after : state.pos,
})

/** Démarrer une séance efface celle qui est en cours : on ne le fait pas sans prévenir */
export const canReplace = (d: Draft | null | undefined): boolean =>
  !d || d.step === 0 || confirm(`Tu as ${d.mini ? '5 minutes' : 'une séance'} en cours, à l'étape ${d.step + 1}. L'abandonner et en démarrer une nouvelle ?`)
