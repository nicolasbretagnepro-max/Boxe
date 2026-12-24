import { describe, expect, it, vi } from 'vitest'
import { POMPES } from '../data/physique'
import { ALL_SEANCES, BILAN, BONUS, LEVELS, SEANCES } from '../data/seances'
import { NOTIONS } from '../data/notions'
import { GESTES, GRADED, MOTS } from '../data/gestes'
import { schemaSvg } from '../data/schemas'
import { addDays, weekStart } from './dates'
import {
  aFroid, allClub, buildSession, counts, currentPriority, dueReviews, feelAdvice, nextSeance,
  restAfter, reviewFromReps, totalSeconds, gestesANoter, etatGeste, noterGeste, pratiques,
} from './coach'
import { attendMedecin, debutant, defaultState as vierge, type AppState, type ClubLog, type GesteProgress, type SessionLog } from './state'
import { sessionFor } from './plan'
import { notionOf } from './pratique'
import { convertir, load, normalize } from './storage'
import { byDate, comparePair, type VideoRec } from './videos'
import { adapte, adapteMobilite, CIRCUITS, HAUT, MOBILITES, REVEIL, REVEIL_HAUT, titreDe, type Physique } from '../data/physique'

/** Un boxeur inscrit en club, équipé, avec les notes de Claude */
const defaultState = (): AppState => {
  const s = vierge()
  return { ...s, settings: { ...s.settings, depart: true, club: true, clubDays: [4], carnet: true, corde: true, halteres: true, doux: false, pompes: 1 } }
}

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
      expect(s.pourquoi.length, s.sub).toBeGreaterThan(20)
    }
  })
  it('pendant l\'effort, la consigne tient en 5 mots', () => {
    for (const g of GRADED) expect(MOTS[g], g).toBeTruthy()
    for (const n of NOTIONS) expect(MOTS[n.geste ?? n.key], n.name).toBeTruthy()
    const mots = [...Object.values(MOTS), ...ALL_SEANCES.flatMap(s => s.steps.flatMap(p => p.mot ?? []))]
    for (const m of mots) expect(m.split(' ').length, m).toBeLessThanOrEqual(5)
  })
  it('chaque séance appartient à un seul niveau, et chaque geste d\'un niveau se note', () => {
    expect(LEVELS).toHaveLength(6)
    const ids = LEVELS.flatMap(l => l.seances)
    expect([...ids].sort()).toEqual(ALL_SEANCES.map(s => s.id).sort())
    const gestes = LEVELS.flatMap(l => l.gestes)
    expect(new Set(gestes).size).toBe(gestes.length)
    for (const g of gestes) expect(GRADED, g).toContain(g)
    // la bibliothèque et les séances ne renvoient jamais à un exercice de sortie sans note
    for (const s of ALL_SEANCES) for (const p of s.steps) if (p.lien) expect(counts(p), p.t).toBe(true)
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

const valide = (d: string) => noterGeste(undefined, 5, false, d)

describe('une note de 0 à 5 par geste', () => {
  it('4 sur 5 en séance : le geste tient, et se vérifie à froid 3 jours après', () => {
    const p = noterGeste(undefined, 4, false, '2026-12-01')
    expect(etatGeste(p)).toBe(2)
    expect(p.nextReview).toBe('2026-12-04')
    expect(etatGeste(noterGeste(undefined, 3, false, '2026-12-01'))).toBe(1)
  })
  it('tient à froid après deux réussites à deux dates différentes, pas deux fois le même jour', () => {
    let p = noterGeste(valide('2026-12-01'), 4, true, '2026-12-04')
    expect(etatGeste(p)).toBe(2)
    expect(etatGeste(noterGeste(p, 5, true, '2026-12-04'))).toBe(2)
    expect(p.nextReview).toBe('2026-12-11')
    p = noterGeste(p, 4, true, '2026-12-11')
    expect(etatGeste(p)).toBe(3)
    expect(p.nextReview).toBe('2026-12-25')
  })
  it('un échec recule d\'une seule étape et revient dès le lendemain', () => {
    const froid: GesteProgress = { status: 'acquired', froid: ['2026-12-01', '2026-12-08'], interval: 14 }
    const a = noterGeste(froid, 2, true, '2026-12-22'), b = noterGeste(a, 0, true, '2026-12-23')
    expect([etatGeste(a), a.nextReview]).toEqual([2, '2026-12-23'])
    expect([etatGeste(b), b.nextReview]).toEqual([1, '2026-12-24'])
  })
  it('réussir en séance un geste qui tient déjà ne remplace pas le rappel à froid', () => {
    const p = valide('2026-12-01')
    expect(noterGeste(p, 5, false, '2026-12-10')).toBe(p)
  })
  it('trouve le rappel le plus en retard', () => {
    const g = { jab: valide('2026-12-01'), pivot: valide('2026-12-10') }
    expect(dueReviews(g, '2026-12-21', 1)).toEqual(['jab'])
    expect(dueReviews(g, '2026-12-21', 2)).toEqual(['jab', 'pivot'])
    expect(dueReviews(g, '2026-12-02', 2)).toEqual([])
  })
  it('demande au plus 2 gestes, tous travaillés aujourd\'hui, et jamais un geste qui tient', () => {
    for (const q of ALL_SEANCES) for (const m of [20, 30, 45] as const) {
      const s = defaultState(), plan = sessionFor(s, '2026-12-22', m, q.id), l = gestesANoter(s.gestes, plan.steps, q.focus)
      expect(l.length, `${q.name} ${m}`).toBeGreaterThan(0)
      expect(l.length).toBeLessThanOrEqual(2)
      for (const g of l) expect(plan.steps.some(x => x.g === g && counts(x)), `${q.name} ${g}`).toBe(true)
      expect(gestesANoter({ [l[0]]: valide('2026-12-20') }, plan.steps, q.focus)).not.toContain(l[0])
    }
  })
  it('un rappel à froid passe avant tout travail du même geste', () => {
    const s = defaultState()
    s.gestes = { carre: valide('2026-11-01'), pivot: valide('2026-11-02') }
    const steps = sessionFor(s, '2026-12-22', 30, 3).steps // la séance 3 prévoit déjà ces deux rappels
    for (const g of ['carre', 'pivot']) {
      const l = steps.filter(x => x.g === g)
      expect(l.map(x => x.tag), g).toEqual(['rappel'])
    }
    expect(gestesANoter(s.gestes, steps, ['jab', 'jabav'])).toEqual(['jab', 'jabav'])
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
  it('compte séances, 5 minutes et cours du mois, sans rien retirer', () => {
    const st = defaultState()
    st.sessions = [sess('2026-11-30'), sess('2026-12-07'), sess('2026-12-09', { mini: 'jab' }), sess('2026-12-10', { completed: false })]
    st.club = [club('2026-12-28', '')]
    expect(pratiques(st, '2026-12')).toBe(4) // + le cours du 21 noté par Claude
    expect(pratiques(st, '2026-11')).toBe(1)
    expect(pratiques(st, '2027-01')).toBe(0)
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
    expect(s.settings.carnet).toBe(true)
  })
  it('refuse un fichier d\'un autre format', () => {
    expect(() => normalize({ v: 9 })).toThrow()
  })
})

describe('données d\'avant le lot 1', () => {
  const ancien = {
    v: 1, settings: { clubDays: [4], homePerWeek: 2, minutes: 30, snd: false, voice: true, calls: 'vif', corde: false, pompes: 2 },
    seances: { 1: 'ok', 2: 'redo' }, gestes: { garde: { status: 'acquired', validatedAt: '2026-10-01', interval: 60, nextReview: '2027-02-01' }, jab: { status: 'learning' } },
    sessions: [{ id: 'a', date: '2026-12-20', seanceId: 1, minutes: 25, completed: true, reps: { garde: [8, 10] } }],
    club: [{ id: 'c', date: '2026-12-17', kind: 'cours', correction: 'x', geste: null, worked: '' }], sparring: { date: '2027-01-10' }, rdv: { date: '2026-12-26' },
  }
  it('garde tout, et remet les gestes acquis à confirmer à froid', () => {
    const s = normalize(structuredClone(ancien))
    for (const k of ['seances', 'sessions', 'club', 'sparring', 'rdv'] as const) expect(s[k], k).toEqual(ancien[k])
    expect(s.settings).toMatchObject({ ...ancien.settings, depart: true, carnet: true, club: true, halteres: true, doux: false })
    expect(etatGeste(s.gestes.garde)).toBe(2)
    expect(s.gestes.garde.validatedAt).toBe('2026-10-01')
    expect(s.gestes.garde.nextReview! < '2027-02-01').toBe(true)
    expect(s.gestes.jab).toEqual({ status: 'learning' })
  })
  it('ne convertit qu\'une fois', () => {
    const s = normalize(structuredClone(ancien))
    s.gestes.garde = { ...s.gestes.garde, froid: ['2026-12-28', '2027-01-04'], interval: 14, nextReview: '2027-01-18' }
    s.settings.carnet = false
    expect(normalize(JSON.parse(JSON.stringify(s)))).toEqual(s)
    expect(convertir(s)).toBe(s)
  })
  it('une simple visite passée ne compte pas : le questionnaire s\'affiche, sans les notes de Nico', () => {
    const s = normalize({ v: 1, settings: { clubDays: [4], homePerWeek: 2, minutes: 30, snd: true, voice: true, calls: 'lent', corde: true, pompes: 1 }, seances: {}, gestes: {}, sessions: [], club: [], sparring: {} })
    expect(s).toEqual(vierge())
    expect(allClub(s)).toEqual([])
  })
  it('met de côté une copie intacte avant de convertir, et des données illisibles', () => {
    const m = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v) } })
    const brut = JSON.stringify(ancien)
    m.set('boxe-app-v1', brut)
    expect(load().sessions).toHaveLength(1)
    expect(m.get('boxe-app-v1-avant-conversion')).toBe(brut)
    m.set('boxe-app-v1', '{cassé')
    expect(load()).toEqual(vierge())
    expect(m.get('boxe-app-v1-illisible')).toBe('{cassé')
    expect(m.get('boxe-app-v1-avant-conversion')).toBe(brut)
    vi.unstubAllGlobals()
  })
})

describe('sans club, débutant, avis médical', () => {
  it('rien n\'est supposé au départ, ni club, ni matériel, ni notes de Nico', () => {
    const s = vierge()
    s.club = [club('2026-12-20', 'Vieille note')]
    const plan = sessionFor(s, '2026-12-22', 30, 1)
    expect([plan.priority, plan.noLegs, debutant(s)]).toEqual([null, false, true])
    expect(JSON.stringify(plan.steps)).not.toMatch(/haltère|Coach|Burpee/)
    expect(plan.steps.some(x => x.g === 'corde')).toBe(false)
  })
  it('cœur ou malaise : séance bloquée jusqu\'à l\'accord du médecin, puis physique léger', () => {
    const s = defaultState()
    s.settings.genes = ['coeur']
    expect(attendMedecin(s)).toBe(true)
    s.settings.avisMedical = true
    expect(attendMedecin(s)).toBe(false)
    expect(JSON.stringify(sessionFor(s, '2026-12-22', 20, 1).steps)).not.toContain('Burpee')
  })
  it('une séance passée laisse la place à la suivante sans être comptée comme réussie', () => {
    const s = vierge()
    s.seances = { 1: 'skip' }
    expect(nextSeance(s).id).toBe(2)
    expect(s.gestes).toEqual({})
  })
})

describe('exercices adaptés au corps et au matériel', () => {
  const ph = (o: Partial<Physique> = {}): Physique => ({ halteres: true, doux: false, genes: [], ...o })
  const LISTES = [...CIRCUITS, HAUT, REVEIL, REVEIL_HAUT]
  const INTERDITS: Record<string, RegExp> = {
    poignet: /Burpee|pompes|Planche haute|Chenille|quatre pattes|Goblet/i,
    epaule: /Burpee|pompes|Planche|Woodchop|Chenille|Goblet/i,
    coude: /Burpee|pompes|Planche|Chenille/i,
    genou: /Burpee|^Squats|Goblet|Fente|^Chaise|Montées de genoux|Talons-fesses|^10 squats|quatre pattes|un genou sur/i,
    mollet: /Burpee|Fente|Montées de genoux|Talons-fesses/i,
    dos: /Burpee|Planche|Woodchop|Goblet|Rowing|Chenille|Fente et rotation/i,
  }
  it('sans gêne et avec haltères, rien ne change', () => {
    for (const l of LISTES) expect(adapte(l, ph())).toEqual(l)
    for (const m of MOBILITES) expect(adapteMobilite(m.list, ph())).toEqual(m.list)
  })
  it('aucun exercice à risque ne reste, seul ou combiné, et le bloc ne se vide pas', () => {
    const cles = Object.keys(INTERDITS) as Physique['genes']
    for (const a of cles) for (const b of cles) for (const doux of [false, true]) for (const halteres of [false, true]) for (const jambes of [false, true]) {
      const p = ph({ genes: [...new Set([a, b])], doux, halteres })
      for (const l of LISTES) {
        const r = adapte(l, p, jambes)
        expect(r.length, `${a} ${b} ${l[0]}`).toBeGreaterThanOrEqual(2)
        expect(new Set(r).size).toBe(r.length)
        for (const g of p.genes) for (const x of r) expect(x, `${g} : ${l.join()}`).not.toMatch(INTERDITS[g])
        if (!halteres) expect(r.join()).not.toMatch(/haltère/)
        if (doux) expect(r.join()).not.toMatch(/Burpee|Planche 35|Fente/)
        if (!jambes) expect(r.join()).not.toMatch(/squat|Chaise contre/i)
      }
      for (const m of MOBILITES) for (const g of p.genes) for (const x of adapteMobilite(m.list, p)) expect(x, g).not.toMatch(INTERDITS[g])
    }
  })
  it('mollet ou genou sensible : ni corde ni sauts, à durée égale, dans toutes les séances', () => {
    for (const gene of ['mollet', 'genou'] as const) for (const q of ALL_SEANCES) for (const m of [20, 30, 45] as const) {
      const s = defaultState(), avant = totalSeconds(sessionFor(s, '2026-12-22', m, q.id).steps)
      s.settings.genes = [gene]
      const { steps } = sessionFor(s, '2026-12-22', m, q.id)
      expect(JSON.stringify(steps.filter(x => x.pk === 'echauf')), `${q.name} ${m}`).not.toMatch(/skip|Rebonds|sauts de|Corde/)
      expect(totalSeconds(steps)).toBe(avant)
    }
  })
  it('le titre du bloc court dit ce qu\'il contient', () => {
    expect(titreDe(REVEIL)).toBe('Burpees, pompes, planche')
    expect(titreDe(adapte(REVEIL, ph({ doux: true })))).toBe('Squats, pompes, planche')
    expect(titreDe(adapte(REVEIL, ph({ genes: ['epaule'] })))).toBe('Squats, pont, chaise contre le mur')
  })
})

describe('échauffement et sortie : jamais coupés', () => {
  const MIN = [20, 30, 45] as const, prio = { text: 'x', geste: 'esq4', date: '2026-12-21' }
  it('6 minutes d\'échauffement au moins, dont 2 en garde et en pas lents, avant tout exercice', () => {
    for (const s of ALL_SEANCES) for (const minutes of MIN) for (const priority of [null, prio]) for (const corde of [true, false]) {
      const steps = buildSession(s, { minutes, priority, reviews: ['garde', 'jab'], noLegs: false, corde })
      const e = steps.filter(x => x.pk === 'echauf')
      expect(e.reduce((a, x) => a + x.w * x.n, 0), `${s.id} ${minutes}`).toBeGreaterThanOrEqual(360)
      expect(e.at(-1)!.t).toBe('Garde et pas lents')
      expect(e.at(-1)!.w * e.at(-1)!.n).toBe(120)
      expect(JSON.stringify(e)).not.toMatch(/Burpee|Pompes/)
      expect(steps.slice(steps.indexOf(e.at(-1)!) + 1).some(x => x.pk === 'echauf')).toBe(false)
      // la garde se vérifie avant de la travailler
      expect(steps.findIndex(x => aFroid(x) && x.g === 'garde')).toBeLessThan(steps.indexOf(e.at(-1)!))
      expect(steps.findIndex(x => aFroid(x) && x.g === 'jab')).not.toBe(0)
    }
  })
  it('l\'exercice qui relie le pas au coup reste à toutes les durées, avec sa note', () => {
    for (const s of ALL_SEANCES) for (const lien of s.steps.filter(x => x.lien)) for (const minutes of MIN) for (const priority of [null, prio]) {
      const steps = buildSession(s, { minutes, priority, reviews: [], noLegs: false })
      expect(steps.some(x => x.t === lien.t && counts(x)), `${s.id} ${minutes} ${lien.t}`).toBe(true)
    }
    const court = sessionFor(defaultState(), '2026-12-22', 20, 6)
    expect(gestesANoter({}, court.steps, court.seance.focus)).toEqual(['undeux', 'c12pas'])
  })
  it('en 20 minutes, le renforcement part avant la technique', () => {
    for (const s of ALL_SEANCES) {
      const steps = buildSession(s, { minutes: 20, priority: null, reviews: [], noLegs: false })
      if (steps.some(x => x.pk === 'renfo')) expect(totalSeconds(steps)).toBeLessThanOrEqual(20 * 66)
    }
  })
})

describe('fin du niveau et entretien', () => {
  const done = () => { const s = defaultState(); for (const q of SEANCES) s.seances[q.id] = 'ok'; return s }
  it('ne repropose pas la séance bilan sans fin', () => {
    const s = done()
    const vues: number[] = []
    let d = '2027-03-01'
    for (let k = 0; k < 11; k++) { const q = nextSeance(s); vues.push(q.id); s.sessions.push(sess(d, { seanceId: q.id })); d = addDays(d, 3) }
    expect(vues).toEqual([1, 2, 3, 4, 9, 5, 6, 10, 7, 11, 12])
    expect(nextSeance(s).id).toBe(1)
  })
  it('commence par la séance qui contient un geste à reprendre', () => {
    const s = done()
    s.gestes.direct = { status: 'learning', validatedAt: '2027-01-01' }
    expect(nextSeance(s).id).toBe(5)
  })
})

describe('rappels : aucun geste oublié', () => {
  it('un geste raté revient à la séance suivante, y compris dans les anciennes données', () => {
    const p = noterGeste(valide('2026-12-01'), 2, true, '2026-12-04')
    expect(dueReviews({ pivot: p }, '2026-12-07', 2)).toEqual(['pivot'])
    expect(dueReviews({ pivot: { status: 'learning', validatedAt: '2026-12-01' } }, '2026-12-07', 2)).toEqual(['pivot'])
    // un geste jamais noté se travaille dans sa séance, pas en rappel
    expect(dueReviews({ pivot: { status: 'learning' } }, '2026-12-07', 2)).toEqual([])
  })
  it('sans répétition comptée, le rappel n\'est pas considéré comme réussi', () => {
    expect(reviewFromReps(undefined)).toBeNull()
    expect(reviewFromReps([0, 0])).toBeNull()
    expect(reviewFromReps([8, 10])).toBe(true)
    expect(reviewFromReps([7, 10])).toBe(false)
    expect(reviewFromReps([5, 10])).toBe(false)
  })
  it('un geste dû retravaillé aujourd\'hui ne se vérifie pas à froid : un autre prend sa place', () => {
    const s = defaultState()
    s.gestes = { pivot: valide('2026-11-01'), pas: valide('2026-11-10'), jab: valide('2026-11-20') }
    const plan = sessionFor(s, '2026-12-22', 30, 2) // la séance 2 travaille le pivot
    expect(plan.reviews).toEqual(['pas', 'jab'])
    expect(plan.steps.filter(x => x.tag === 'rappel').map(x => x.g)).toEqual(['pas', 'jab'])
  })
})

describe('contenu cohérent avec la durée', () => {
  const p0 = { text: 'x', geste: 'esq4', date: '2026-12-21' }
  const toutes = ALL_SEANCES.flatMap(s => ([20, 30, 45] as const).flatMap(minutes => [null, p0].map(priority => ({ s, minutes, steps: buildSession(s, { minutes, priority, reviews: [], noLegs: false }) }))))
  it('un geste jugé en fin de séance est travaillé, même en version courte', () => {
    for (const { s, minutes, steps } of toutes) {
      if (s.id === 7 || s.id === BILAN) continue // révision et bilan : les gestes ont été appris avant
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
    expect(SEANCES.find(s => s.id === BILAN)!.steps.filter(counts).map(x => x.g)).toEqual(['jab', 'undeux'])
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
  it('sans priorité ajoutée, pompes et planche dès 30 minutes, sauf au bilan', () => {
    for (const s of ALL_SEANCES) if (s.id !== BILAN) for (const minutes of [30, 45] as const) for (const tour of [0, 1, 2]) for (const noLegs of [false, true]) {
      const base = { priority: null, reviews: [] }
      const txt = buildSession(s, { ...base, minutes, tour, noLegs }).filter(x => x.g === 'renfo').flatMap(x => x.list).join(' ')
      expect(txt, `${s.id} ${minutes} ${tour}`).toMatch(/Pompes/)
      expect(txt, `${s.id} ${minutes} ${tour}`).toMatch(/Planche/)
      if (noLegs) expect(txt).not.toMatch(/Burpee|squat|Fente/i)
    }
  })
  it('la mobilité et le circuit changent à chaque séance', () => {
    for (const g of ['mobil', 'renfo']) {
      const l = [0, 1, 2].map(tour => buildSession(SEANCES[0], { ...base, priority: null, minutes: 30, tour }).find(x => x.g === g)!.list.join())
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
      const txt = JSON.stringify(buildSession(SEANCES[0], { ...base, priority: null, minutes: 30, pompes }))
      expect(txt).toContain(x.txt)
      expect(txt).not.toContain('@pompes')
    })
  })
})
