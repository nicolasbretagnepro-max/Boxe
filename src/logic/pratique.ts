import { GESTES, GRADED } from '../data/gestes'
import { LIBRE } from '../data/annonces'
import { NOTIONS } from '../data/notions'
import type { Step } from '../data/types'
import { drillOf, dueReviews, etatGeste, palierOf, prioriteClub } from './coach'
import { diffDays } from './dates'
import type { AppState, Draft, GesteProgress, SessionLog } from './state'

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
  parry: ['parades', 'petite tape devant le visage, et la main revient à la joue.'],
  block: ['blocages', 'gant collé à la tempe, coude serré, regard devant.'],
  esquive: ['esquives', 'les genoux fléchissent, regard devant, sans perdre l’équilibre.'],
  c12pas: ['enchaînements', 'mains revenues, puis un pas arrière, même écart de pieds.'],
  c12piv: ['enchaînements', 'mains revenues, puis pivot, et garde complète.'],
  hook3: ['crochets', 'le pied et la hanche tournent, la main droite reste à la joue.'],
  c123: ['enchaînements', 'trois coups équilibrés, et les deux mains reviennent.'],
  retrait: ['retraits', 'mains hautes, menton bas, pieds en place.'],
  upper5: ['uppercuts', 'la main ne descend pas avant de partir.'],
  upper6: ['uppercuts', 'la jambe pousse, la main gauche reste à la joue.'],
}

/** « pas réussis », « ripostes réussies » */
const FEMININ = ['ripostes', 'parades', 'esquives']
export const reussi = (g: string, n = 2) => (FEMININ.includes(UNITS[g][0]) ? 'réussie' : 'réussi') + (n > 1 ? 's' : '')
export const reussis = (g: string) => `${UNITS[g][0]} ${reussi(g)}`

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

export const ETAPES = ['À travailler', 'Tient en séance', 'Tient à froid']
export const PAS_COMMENCE = 'Pas commencé'

/** 0 = pas commencé, 1 = à travailler, 2 = tient en séance, 3 = tient à froid */
export const gesteLevel = (gestes: Record<string, GesteProgress>, sessions: SessionLog[], g: string): number =>
  etatGeste(gestes[g]) || (sessions.some(s => (s.reps[g]?.[1] ?? 0) > 0) ? 1 : 0)

/* ---------- 5 minutes sur un geste ---------- */

/** Le geste à proposer : un rappel en retard, sinon la correction du coach, sinon un geste en cours */
export function miniGeste(state: AppState, today: string): string {
  const ok = (g?: string | null): g is string => !!g && NOTIONS.some(n => n.key === g)
  const learning = Object.keys(state.gestes).filter(g => state.gestes[g].status === 'learning')
  // les 5 minutes ne remplacent pas un rappel à froid : un geste dû n'y revient pas deux fois en 3 jours
  const recent = (g: string) => state.sessions.some(s => s.mini === g && diffDays(today, s.date) < 3)
  const dus = dueReviews(state.gestes, today, 99).filter(g => !recent(g))
  return [dus[0], prioriteClub(state, today)?.geste, ...learning.filter(g => !recent(g)), ...learning].find(ok) ?? 'pas'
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

/** Séance libre : deux minutes pour s'échauffer, puis la voix annonce au hasard les coups choisis */
export function libreSteps(coups: string[], rounds: number): Step[] {
  const annonces = LIBRE.filter(x => coups.includes(x.k)).flatMap(x => x.a)
  return [
    { b: 'Échauffement', t: 'Mise en route', w: 60, n: 1, r: 0, pk: 'echauf', g: 'mobil', cue: 'Sans forcer', list: ['Épaules : grands cercles lents', 'Hanches : 10 cercles', 'Chevilles : 10 rotations par pied'] },
    { b: 'Échauffement', t: 'Garde et pas lents', w: 60, n: 1, r: 0, pk: 'echauf', g: 'pas', cue: 'Petits pas, mains hautes', mot: 'Petits pas, mains hautes', list: ['Épaules relâchées, souffle tranquille'] },
    { b: 'Séance libre', t: 'Shadow à l’annonce', w: 120, n: rounds, r: 45, pk: 'situation', g: 'shadow', cue: 'Réagis à la voix, puis reviens en garde', list: LIBRE.filter(x => coups.includes(x.k)).map(x => x.nom), annonces },
  ]
}

/** Lance 5 minutes sur un geste ; la séance en cours est mise de côté et rendue à la fin */
export const miniDraft = (state: AppState, k: string, today: string): Draft => ({
  seanceId: 0, step: 0, minutes: 20, date: today, reps: {}, checks: [], worked: 0,
  mini: k, after: state.pos?.mini ? state.pos.after : state.pos,
})
export const libreDraft = (state: AppState, coups: string[], rounds: number, today: string): Draft => ({ ...miniDraft(state, 'libre', today), libre: { coups, rounds } })

/** La séance libre se propose avec ce que tu as déjà travaillé ; au tout début, des pas et le jab */
export const libreDefaut = (state: AppState): string[] => {
  const vus = LIBRE.filter(x => etatGeste(state.gestes[x.g]) > 0).map(x => x.k)
  return state.settings.libre ?? (vus.length ? vus : ['pas', 'jab'])
}

/** Le geste a-t-il déjà été travaillé aujourd'hui ? Alors un essai n'est plus « à froid ». */
export const dejaTravaille = (state: AppState, g: string, today: string): boolean =>
  state.sessions.some(s => s.date === today && (s.mini === g || !!s.reps[g]))

/** Révision : le geste revu, mélangé à ceux que tu connais déjà */
export function annoncesRevision(state: AppState, g: string): string[] {
  const lui = LIBRE.filter(x => x.g === g || x.k === g).flatMap(x => x.a)
  const connus = LIBRE.filter(x => x.g !== g && x.k !== g && etatGeste(state.gestes[x.g]) > 0).slice(-2).flatMap(x => x.a)
  const bouge = ['avance', 'recule', 'stop']
  return [...new Set([...lui, ...connus, ...(lui.length + connus.length < 3 ? bouge : bouge.slice(0, 1))])]
}

/** Démarrer une séance efface celle qui est en cours : on ne le fait pas sans prévenir */
export const canReplace = (d: Draft | null | undefined): boolean =>
  !d || d.step === 0 || confirm(`Tu as ${d.mini && d.mini !== 'libre' ? '5 minutes' : 'une séance'} en cours, à l'étape ${d.step + 1}. L'abandonner et en démarrer une nouvelle ?`)
