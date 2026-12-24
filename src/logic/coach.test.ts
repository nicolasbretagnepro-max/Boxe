import { describe, expect, it } from 'vitest'
import { POMPES } from '../data/physique'
import { ALL_SEANCES, BONUS, SEANCES } from '../data/seances'
import { GESTES } from '../data/gestes'
import { schemaSvg } from '../data/schemas'
import { addDays, weekStart } from './dates'
import {
  allClub, buildSession, counts, currentPriority, dueReviews, feelAdvice, nextSeance,
  restAfter, reviewFromReps, reviewGeste, reviewsToJudge, totalSeconds, validateGeste, weekStreak,
} from './coach'
import { defaultState, type ClubLog, type SessionLog } from './state'
import { sessionFor } from './plan'
import { notionOf } from './pratique'
import { normalize } from './storage'
import { byDate, comparePair, type VideoRec } from './videos'

const club = (date: string, correction: string, geste: string | null = 'jab'): ClubLog =>
  ({ id: date, date, kind: 'cours', correction, geste, worked: '' })
const sess = (date: string, extra: Partial<SessionLog> = {}): SessionLog =>
  ({ id: date + Math.random(), date, seanceId: 1, minutes: 30, completed: true, reps: {}, ...extra })

describe('dates', () => {
  it('la semaine commence le lundi', () => {
    expect(weekStart('2026-12-21')).toBe('2026-12-21') // lundi
    expect(weekStart('2026-12-27')).toBe('2026-12-21') // dimanche
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
})

describe('contenu', () => {
  it('chaque étape renvoie à un geste et un schéma existants', () => {
    for (const s of ALL_SEANCES) for (const p of s.steps) {
      if (p.g) expect(GESTES[p.g] ?? notionOf(p.g), `${s.name} ${p.t}`).toBeTruthy()
      if (p.sch) expect(schemaSvg(p.sch), p.sch).toContain('<svg')
      if (p.rt) expect(p.rt.length).toBeGreaterThanOrEqual(p.n)
    }
  })
  it('chaque séance a 5 critères et des gestes suivis', () => {
    for (const s of ALL_SEANCES) {
      expect(s.criteria).toHaveLength(5)
      for (const g of s.focus) expect(GESTES[g]).toBeTruthy()
    }
  })
})

describe('priorité de la semaine', () => {
  it('prend la correction la plus récente de moins de 14 jours', () => {
    const p = currentPriority([club('2026-12-10', 'Ancienne'), club('2026-12-17', 'Main droite qui descend')], '2026-12-21')
    expect(p?.text).toBe('Main droite qui descend')
  })
  it('ignore une correction trop ancienne', () => {
    expect(currentPriority([club('2026-11-01', 'Vieille')], '2026-12-21')).toBeNull()
  })
})

describe('séance du jour', () => {
  it('reprend à la première séance non validée', () => {
    const s = defaultState()
    s.seances = { 1: 'ok', 2: 'redo' }
    expect(nextSeance(s).id).toBe(2)
  })
  it('20 min est plus court que 30, et 30 que 45', () => {
    const base = { priority: null, reviews: [], noLegs: false }
    const s = SEANCES[2]
    const t20 = totalSeconds(buildSession(s, { ...base, minutes: 20 }))
    const t30 = totalSeconds(buildSession(s, { ...base, minutes: 30 }))
    const t45 = totalSeconds(buildSession(s, { ...base, minutes: 45 }))
    expect(t20).toBeLessThan(t30)
    expect(t30).toBeLessThan(t45)
  })
  it('tient dans la durée choisie, même avec priorité et rappel', () => {
    for (const s of ALL_SEANCES) for (const m of [20, 30] as const) {
      const steps = buildSession(s, { minutes: m, priority: { text: 'x', geste: 'jab', date: '2026-12-17' }, reviews: ['pivot'], noLegs: false })
      expect(totalSeconds(steps) / 60, `${s.name} ${m} min`).toBeLessThanOrEqual(m === 20 ? 25 : 34)
    }
  })
  it('ajoute une étape priorité coach quand le geste n\'est pas déjà travaillé', () => {
    const steps = buildSession(SEANCES[0], { minutes: 30, priority: { text: 'Main droite', geste: 'jab', date: '2026-12-17' }, reviews: [], noLegs: false })
    const p = steps.find(s => s.tag === 'priorite')
    expect(p?.g).toBe('jab')
    expect(steps.indexOf(p!)).toBeLessThan(steps.findIndex(s => s.pk === 'situation'))
  })
  it('marque les étapes existantes quand le geste est déjà au programme', () => {
    const steps = buildSession(SEANCES[2], { minutes: 30, priority: { text: 'Main droite', geste: 'jab', date: '2026-12-17' }, reviews: [], noLegs: false })
    expect(steps.filter(s => s.tag === 'priorite').length).toBeGreaterThan(1)
    expect(steps.filter(s => s.b === 'Priorité coach')).toHaveLength(0)
  })
  it('insère un rappel après l\'échauffement', () => {
    const steps = buildSession(SEANCES[2], { minutes: 30, priority: null, reviews: ['lateral'], noLegs: false })
    const i = steps.findIndex(s => s.tag === 'rappel')
    expect(steps[i - 1].pk).toBe('echauf')
  })
  it('retire les jambes du renfo la veille du club', () => {
    const steps = buildSession(SEANCES[0], { minutes: 30, priority: null, reviews: [], noLegs: true })
    const r = steps.find(s => s.pk === 'renfo')!
    expect(r.list.join(' ')).not.toMatch(/squat|Fente/i)
  })
})

describe('rappels espacés', () => {
  it('allonge l\'intervalle après un rappel réussi', () => {
    let p = validateGeste(undefined, '2026-12-01')
    expect(p.nextReview).toBe('2026-12-04')
    p = reviewGeste(p, true, '2026-12-04')
    expect(p.interval).toBe(7)
    expect(p.nextReview).toBe('2026-12-11')
  })
  it('repasse en cours après un rappel raté', () => {
    const p = reviewGeste(validateGeste(undefined, '2026-12-01'), false, '2026-12-04')
    expect(p.status).toBe('learning')
  })
  it('trouve le rappel le plus en retard', () => {
    const g = { jab: validateGeste(undefined, '2026-12-01'), pivot: validateGeste(undefined, '2026-12-10') }
    expect(dueReviews(g, '2026-12-21', 1)).toEqual(['jab'])
    expect(dueReviews(g, '2026-12-21', 2)).toEqual(['jab', 'pivot'])
    expect(dueReviews(g, '2026-12-02', 2)).toEqual([])
  })
})

describe('journal du club', () => {
  it('le cours raconté à Claude devient la priorité, avec son exercice maison', () => {
    const st = defaultState()
    const p = currentPriority(allClub(st), '2026-12-22')
    expect(p?.geste).toBe('esq4')
    const steps = buildSession(SEANCES[0], { minutes: 30, priority: p, reviews: [], noLegs: false })
    const prio = steps.find(s => s.b === 'Priorité coach')!
    expect(prio.et).toBe('étape 1 sur 4')
    expect(prio.list.join()).toMatch(/Coach : « Un peu trop raide/)
  })
  it('les notes saisies dans l\'app s\'ajoutent à celles de Claude', () => {
    const st = defaultState()
    st.club = [club('2026-12-28', 'Garde trop basse', 'garde')]
    expect(allClub(st)[0].date).toBe('2026-12-28')
    expect(allClub(st).length).toBe(2)
  })
})

describe('régularité', () => {
  it('compte les semaines complètes d\'affilée', () => {
    const st = defaultState()
    st.sessions = [sess('2026-12-07'), sess('2026-12-09'), sess('2026-12-14'), sess('2026-12-16'), sess('2026-12-21')]
    expect(weekStreak(st, '2026-12-21')).toBe(2)
    st.sessions.push(sess('2026-12-23'))
    expect(weekStreak(st, '2026-12-23')).toBe(3)
  })
  it('propose 20 min après deux séances trop dures', () => {
    const st = defaultState()
    st.sessions = [sess('2026-12-14', { feel: 'dur' }), sess('2026-12-16', { feel: 'dur' })]
    expect(feelAdvice(st)).toBe(20)
  })
})

describe('sauvegarde', () => {
  it('complète une sauvegarde partielle', () => {
    const s = normalize({ v: 1, settings: { minutes: 45 } })
    expect(s.settings.minutes).toBe(45)
    expect(s.settings.clubDays).toEqual([4])
    expect(s.sessions).toEqual([])
  })
  it('refuse un fichier d\'un autre format', () => {
    expect(() => normalize({ v: 9 })).toThrow()
  })
})

describe('fin du niveau et entretien', () => {
  const done = () => { const s = defaultState(); for (const q of SEANCES) s.seances[q.id] = 'ok'; return s }
  it('ne repropose pas la séance bilan sans fin', () => {
    const s = done()
    const vues: number[] = []
    let d = '2027-03-01'
    for (let k = 0; k < 7; k++) { const q = nextSeance(s); vues.push(q.id); s.sessions.push(sess(d, { seanceId: q.id })); d = addDays(d, 3) }
    expect(vues).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(nextSeance(s).id).toBe(1)
  })
  it('commence par la séance qui contient un geste à reprendre', () => {
    const s = done()
    s.gestes.direct = { status: 'learning', validatedAt: '2027-01-01' }
    expect(nextSeance(s).id).toBe(5)
  })
})

describe('rappels : aucun geste oublié', () => {
  it('un rappel raté revient à la séance suivante, y compris dans les anciennes données', () => {
    const p = reviewGeste(validateGeste(undefined, '2026-12-01'), false, '2026-12-04')
    expect(dueReviews({ pivot: p }, '2026-12-07', 2)).toEqual(['pivot'])
    expect(dueReviews({ pivot: { status: 'learning', validatedAt: '2026-12-01' } }, '2026-12-07', 2)).toEqual(['pivot'])
    // un geste jamais validé se travaille dans sa séance, pas en rappel
    expect(dueReviews({ pivot: { status: 'learning' } }, '2026-12-07', 2)).toEqual([])
  })
  it('sans répétition comptée, le rappel n\'est pas considéré comme réussi', () => {
    expect(reviewFromReps(undefined)).toBeNull()
    expect(reviewFromReps([0, 0])).toBeNull()
    expect(reviewFromReps([8, 10])).toBe(true)
    expect(reviewFromReps([7, 10])).toBe(false)
    expect(reviewFromReps([5, 10])).toBe(false)
  })
  it('un geste dû déjà au programme ne bloque pas les autres rappels, et se juge à la fin', () => {
    const s = defaultState()
    s.gestes = { pas: validateGeste(undefined, '2026-11-01'), jab: validateGeste(undefined, '2026-11-20') }
    const plan = sessionFor(s, '2026-12-22', 30, 2) // la séance 2 rappelle déjà le pas glissé
    expect(plan.reviews).toEqual(['jab'])
    expect(reviewsToJudge(s.gestes, plan.steps, plan.seance.focus, '2026-12-22').sort()).toEqual(['jab', 'pas'])
  })
})

describe('contenu cohérent avec la durée', () => {
  const p0 = { text: 'x', geste: 'esq4', date: '2026-12-21' }
  const toutes = ALL_SEANCES.flatMap(s => ([20, 30, 45] as const).flatMap(minutes => [null, p0].map(priority => ({ s, minutes, steps: buildSession(s, { minutes, priority, reviews: [], noLegs: false }) }))))
  it('un geste jugé en fin de séance est travaillé, même en version courte', () => {
    for (const { s, minutes, steps } of toutes) {
      if (s.id >= 7 && !s.bonus) continue // révision et bilan : les gestes ont été appris avant
      for (const g of s.focus) expect(steps.some(x => x.g === g && !['situation', 'test'].includes(x.pk)), `${s.name} ${minutes} min : ${g}`).toBe(true)
    }
  })
  it('le shadow garde au moins deux rounds, à toutes les durées', () => {
    for (const { s, minutes, steps } of toutes) expect(steps.find(x => x.pk === 'situation')!.n, `${s.name} ${minutes}`).toBeGreaterThanOrEqual(2)
  })
  it('aucune consigne à vitesse réelle ne fait toucher le mur', () => {
    for (const s of ALL_SEANCES) for (const x of s.steps) if (['repeter', 'bouger', 'rappel', 'test'].includes(x.pk)) expect(x.list.join(), `${s.name} ${x.t}`).not.toMatch(/effleur/)
  })
  it('une correction qui décrit l\'erreur ne devient jamais la consigne', () => {
    const text = 'Je baisse la main droite'
    const x = buildSession(SEANCES[0], { minutes: 30, priority: { text, geste: 'jab', date: '2026-12-21' }, reviews: [], noLegs: false }).find(y => y.tag === 'priorite')!
    expect(x.cue).not.toContain(text)
    expect(x.list.join()).toContain(text)
  })
  it('l\'enchaînement du coach avance d\'une étape par séance réussie', () => {
    const s = defaultState(), titre = () => sessionFor(s, '2026-12-22', 30, 3).steps.find(x => x.tag === 'priorite')!.t
    expect(titre()).toBe('L’esquive à gauche')
    s.sessions = [sess('2026-12-22', { reps: { esq4: [9, 10] } }), sess('2026-12-22', { reps: { esq4: [4, 10] } })]
    expect(titre()).toBe('Esquive et pas à gauche')
    s.sessions = [1, 2, 3].map(() => sess('2026-12-22', { reps: { esq4: [8, 10] } }))
    expect(titre()).toBe('Esquive, pivot et crochet au corps')
    expect(sessionFor(s, '2026-12-22', 30, 8).steps.some(x => x.tag === 'priorite')).toBe(false)
  })
  it('refaire une séance saute l\'installation et la vidéo de départ', () => {
    const s = defaultState()
    const noms = () => sessionFor(s, '2026-12-22', 30, 1).steps.map(x => x.t).join()
    expect(noms()).toMatch(/Préparer l'espace.*Ta vidéo de départ/)
    s.seances = { 1: 'redo' }
    expect(noms()).not.toMatch(/Préparer l'espace|Ta vidéo de départ/)
  })
  it('la durée réelle reste proche de la durée choisie', () => {
    for (const { s, minutes, steps } of toutes) expect(totalSeconds(steps) / 60, `${s.name} ${minutes}`).toBeLessThanOrEqual(minutes === 20 ? 25 : minutes * 1.12)
  })
  it('chaque étape a un titre parlant et unique dans sa séance', () => {
    for (const s of ALL_SEANCES) {
      const t = s.steps.map(x => x.t)
      expect(new Set(t).size, s.name).toBe(t.length)
      expect(t.join(), s.name).not.toMatch(/(^|,)(Ralentir|Répéter|Bouger|Varier|Enchaînement)(,|$)/)
    }
  })
  it('le round à filmer existe toujours, et c\'est le dernier', () => {
    const p = { text: 'x', geste: 'esq4', date: '2026-12-21' }
    for (const s of ALL_SEANCES) for (const minutes of [20, 30, 45] as const) for (const priority of [null, p]) {
      const film = buildSession(s, { minutes, priority, reviews: [], noLegs: false }).find(x => x.film)
      if (!film) continue
      expect(film.rt, `${s.name} ${minutes}`).toHaveLength(film.n)
      expect(film.rt![film.n - 1]).toMatch(/round à filmer/)
      expect(film.rt!.slice(0, -1).join()).not.toMatch(/round à filmer/)
    }
    expect(JSON.stringify(SEANCES)).not.toMatch(/round 3|3 rounds/)
  })
  it('le repos d\'un exercice en un seul round est pris avant le suivant', () => {
    const step = SEANCES[1].steps.find(x => x.t === 'Pas latéraux, lents')!
    expect(restAfter(step)).toBe(30)
    expect(restAfter({ ...step, n: 2 })).toBe(0)
  })
  it('le bilan compte les répétitions quand il en demande', () => {
    expect(SEANCES[7].steps.filter(counts).map(x => x.g)).toEqual(['jab', 'undeux'])
  })
})

describe('vidéos de test', () => {
  const v = (id: string, date: string, extra: Partial<VideoRec> = {}): VideoRec => ({ id, date, seanceId: 1, blob: new Blob(), ...extra })
  const id = (r: string, t: number) => r + t.toString(36)
  it('compare la vidéo du jour à la vidéo de départ, même filmée le même jour', () => {
    const dep = v(id('zz', 1798000000000), '2026-12-23', { depart: true })
    const fin = v(id('aa', 1798000900000), '2026-12-23')
    const all = [fin, dep].sort(byDate)
    expect(all.map(x => x.id)).toEqual([dep.id, fin.id])
    expect(comparePair([dep], '2026-12-23', 1)).toEqual({ ref: dep, current: undefined })
    expect(comparePair(all, '2026-12-23', 1)).toEqual({ ref: dep, current: fin })
  })
  it('retrouve aussi le départ des vidéos déjà enregistrées', () => {
    const a = v(id('zz', 1798000000000), '2026-12-23'), b = v(id('aa', 1798000900000), '2026-12-23')
    expect(comparePair([a, b], '2026-12-23', 1)).toEqual({ ref: a, current: b })
  })
})

describe('séances à la carte', () => {
  it('ne changent ni la prochaine séance ni la fin du niveau', () => {
    const s = defaultState()
    s.seances = { 1: 'ok', [BONUS[0].id]: 'redo' }
    expect(nextSeance(s).id).toBe(2)
    expect(sessionFor(s, '2026-12-23', 30, BONUS[0].id).seance.sub).toBe('Défendre et répondre')
  })
  it('gardent les trois couples défense-riposte, quelle que soit la durée', () => {
    const p = { text: 'Un peu trop raide.', geste: 'esq4', date: '2026-12-21' }
    for (const minutes of [20, 30, 45] as const) {
      const g = buildSession(BONUS[0], { minutes, priority: p, reviews: ['jab'], noLegs: false }).map(x => x.g)
      for (const k of ['contre2', 'contre3', 'roll32', 'esq4', 'shadow']) expect(g, `${minutes} min`).toContain(k)
    }
  })
  it('gardent le round lent et le round en rythme en 30 minutes', () => {
    const p = { text: 'Un peu trop raide.', geste: 'esq4', date: '2026-12-21' }
    const steps = buildSession(BONUS[0], { minutes: 30, priority: p, reviews: [], noLegs: false })
    for (const k of ['contre2', 'contre3', 'roll32']) expect(steps.find(x => x.g === k)!.n).toBe(2)
  })
  it('« Entrer, toucher, sortir » garde ses cinq exercices, et ses deux rounds en 30 minutes', () => {
    const p = { text: 'Un peu trop raide.', geste: 'esq4', date: '2026-12-21' }
    for (const minutes of [20, 30, 45] as const) {
      const steps = buildSession(BONUS[1], { minutes, priority: p, reviews: [], noLegs: false })
      for (const k of BONUS[1].focus) {
        const s = steps.find(x => x.g === k)
        expect(s, `${k} ${minutes}`).toBeTruthy()
        if (minutes === 30) expect(s!.n).toBe(2)
      }
    }
  })
})

describe('échauffement et renfo', () => {
  const p = { text: 'Un peu trop raide.', geste: 'esq4', date: '2026-12-21' }
  const base = { priority: p, reviews: [], noLegs: false }
  const MIN = [20, 30, 45] as const
  it('pompes et planche dans toutes les séances et toutes les durées, sauf au bilan', () => {
    for (const s of ALL_SEANCES) if (s.id !== 8) for (const minutes of MIN) for (const tour of [0, 1, 2]) for (const noLegs of [false, true]) {
      const txt = buildSession(s, { ...base, minutes, tour, noLegs }).filter(x => x.g === 'renfo').flatMap(x => x.list).join(' ')
      expect(txt, `${s.id} ${minutes} ${tour}`).toMatch(/Pompes/)
      expect(txt, `${s.id} ${minutes} ${tour}`).toMatch(/Planche/)
      if (noLegs) expect(txt).not.toMatch(/Burpee|squat|Fente/i)
    }
  })
  it('la mobilité et le circuit changent à chaque séance', () => {
    for (const g of ['mobil', 'renfo']) {
      const l = [0, 1, 2].map(tour => buildSession(SEANCES[0], { ...base, minutes: 30, tour }).find(x => x.g === g)!.list.join())
      expect(new Set(l).size, g).toBe(3)
    }
  })
  it('sans corde, plus aucune étape ne la demande et la durée ne change pas', () => {
    for (const s of ALL_SEANCES) for (const minutes of MIN) for (const tour of [0, 1, 2]) {
      const a = buildSession(s, { ...base, minutes, tour }), b = buildSession(s, { ...base, minutes, tour, corde: false })
      expect(b.some(x => x.g === 'corde')).toBe(false)
      expect(b).toHaveLength(a.length)
      expect(totalSeconds(b)).toBe(totalSeconds(a))
      for (const x of b) if (x.rt) expect(x.rt.length).toBeGreaterThanOrEqual(x.n)
    }
  })
  it('les pompes suivent le niveau choisi, sans marque oubliée', () => {
    POMPES.forEach((x, pompes) => {
      const txt = JSON.stringify(buildSession(SEANCES[0], { ...base, minutes: 30, pompes }))
      expect(txt).toContain(x.txt)
      expect(txt).not.toContain('@pompes')
    })
  })
})
