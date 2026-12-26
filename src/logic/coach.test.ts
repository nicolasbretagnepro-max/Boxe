import { describe, expect, it, vi } from 'vitest'
import { ALL, MIN } from './fixtures'
import { demosDe, ENCHAINE, gestesDe, LEVELS, SEANCES } from '../data/seances'
import { NOTIONS } from '../data/notions'
import { GESTES, GRADED, MOTS } from '../data/gestes'
import { ANNONCES } from '../data/annonces'
import { VIDEOS } from '../data/videos'
import { addDays, weekStart } from './dates'
import {
  allClub, buildSession, currentPriority, donnerAvis, dueReviews, etatGeste, nextSeance, palierOf, pratiques, raison,
  defile, moitie, moment, MOUV, PLACE, resteSecondes, restAfter, suiteDe, totalSeconds,
} from './coach'
import { type Gene, attendMedecin, debutant, defaultState as vierge, type AppState, type ClubLog, type GesteProgress, type SessionLog } from './state'
import { sessionFor } from './plan'
import { notionOf } from './pratique'
import { convertir, load, normalize } from './storage'
import { byDate, comparePair, type VideoRec } from './videos'
import { adapte, adapteMobilite, CALMES, CIRCUITS, HAUT, MOBILITES, POMPES, type Physique } from '../data/physique'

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
  const rounds = (s: (typeof SEANCES)[number]) => [...s.prepa, ...s.geste.rounds, ...s.suite.rounds, ...s.shadow.rounds]
  it('24 séances, une seule structure : 2 rounds légers, 6 situations, 3 pour aller plus loin, 4 de shadow', () => {
    expect(SEANCES).toHaveLength(24)
    for (const s of SEANCES) {
      expect([s.prepa.length, s.geste.rounds.length, s.suite.rounds.length, s.shadow.rounds.length], s.sub).toEqual([2, 6, 3, 4])
      for (const g of [...s.focus, s.suite.g]) { expect(GESTES[g], g).toBeTruthy(); expect(GRADED, g).toContain(g) }
      expect(s.pourquoi.length, s.sub).toBeGreaterThan(20)
      expect(s.geste.coupe).toBeLessThan(6)
    }
  })
  it('à chaque minute sa situation : jamais deux fois la même consigne dans une séance', () => {
    for (const s of SEANCES) { const l = rounds(s).map(r => r.txt); expect(new Set(l).size, s.sub).toBe(l.length) }
  })
  it('aucun round ne demande de rester immobile en garde', () => {
    for (const s of SEANCES) for (const r of rounds(s)) expect(r.mot + r.txt, s.sub).not.toMatch(/(tiens|garde) la garde|ne bouge pas\b(?! )/i)
  })
  it('pendant l\'effort : 5 mots au plus, et une consigne qui tient sur deux lignes', () => {
    for (const g of GRADED) expect(MOTS[g], g).toBeTruthy()
    for (const n of NOTIONS) expect(MOTS[n.geste ?? n.key], n.name).toBeTruthy()
    for (const m of [...Object.values(MOTS), ...SEANCES.flatMap(s => rounds(s).map(r => r.mot))]) expect(m.split(' ').length, m).toBeLessThanOrEqual(5)
    for (const s of SEANCES) for (const r of rounds(s)) expect(r.txt.length, r.txt).toBeLessThanOrEqual(80)
  })
  it('chaque démonstration et chaque annonce existent', () => {
    for (const s of SEANCES) for (const r of rounds(s)) {
      for (const d of demosDe(r)) expect(VIDEOS[d], `${s.sub} ${d}`).toBeTruthy()
      for (const a of r.ann ?? []) expect(ANNONCES[a], a).toBeTruthy()
      // à l'oreille, deux annonces d'un même round ne se confondent pas
      const mots = (r.ann ?? []).map(a => ANNONCES[a].mot)
      expect(new Set(mots).size, `${s.sub} ${r.mot}`).toBe(mots.length)
    }
  })
  it('le geste du jour se travaille aussi à l\'annonce, et le dernier shadow est toujours libre et muet', () => {
    for (const s of SEANCES) {
      expect(s.geste.rounds.some((r, k) => r.ann && k !== s.geste.coupe) || s.id === 7, s.sub).toBe(true)
      s.shadow.rounds.forEach((r, k) => { expect(/^Libre/.test(r.mot), r.mot).toBe(k === 3); if (k === 3 || k === 0) expect(r.ann).toBeUndefined(); else expect(r.ann?.length).toBeGreaterThan(1) })
    }
  })
  it('les premières séances n\'annoncent que des coups appris', () => {
    const dit = (id: number) => rounds(SEANCES.find(s => s.id === id)!).flatMap(r => [r.txt, r.mot, ...(r.ann ?? []).flatMap(a => [ANNONCES[a].mot, ANNONCES[a].aide])]).join()
    for (const id of [1, 2, 3]) expect(dit(id)).not.toMatch(/\bdirect\b|1-2|crochet|esquive|pivot/i)
    for (const id of [5, 6, 13, 4]) expect(dit(id)).not.toMatch(/crochet|esquive|uppercut|dessous/i)
    expect(dit(5)).not.toMatch(/1-2/)
  })
  it('niveau 6 : une intention par séance, jamais un geste jamais vu avant, sauf le 1-6-3-2', () => {
    const vus = LEVELS.slice(0, 5).flatMap(l => l.gestes)
    // Un enchaînement du niveau 6 : chacun de ses gestes a été travaillé dans une séance des niveaux 1 à 5
    const montres = SEANCES.filter(s => !s.intention).flatMap(gestesDe)
    for (const s of SEANCES) {
      expect(!!s.intention, s.sub).toBe(LEVELS[5].seances.includes(s.id))
      if (s.intention) for (const g of gestesDe(s)) if (g !== 'c1632') {
        if (ENCHAINE[g]) for (const x of ENCHAINE[g]) expect(montres, `${s.sub} ${g}`).toContain(x)
        else expect(vus, `${s.sub} ${g}`).toContain(g)
      }
      const b = buildSession(s, { minutes: 30, priority: null, noLegs: false }).map(x => x.b)
      expect(b.includes('La situation du jour'), s.sub).toBe(!!s.intention)
    }
  })
  it('chaque séance appartient à un seul niveau, et chaque geste d\'un niveau se suit', () => {
    expect(LEVELS).toHaveLength(6)
    const ids = LEVELS.flatMap(l => l.seances)
    expect(new Set(ids).size).toBe(24)
    expect(ids).toEqual(SEANCES.map(s => s.id))
    const gestes = LEVELS.flatMap(l => l.gestes)
    expect(new Set(gestes).size).toBe(gestes.length)
    for (const g of gestes) { expect(GRADED, g).toContain(g); expect(notionOf(g), g).toBeTruthy() }
    for (const s of SEANCES) for (const g of [...s.focus, s.suite.g]) expect(gestes, g).toContain(g)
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
  it('20, 30 et 45 minutes tiennent leur promesse, même avec une priorité du coach', () => {
    for (const s of ALL) for (const minutes of MIN) for (const priority of [null, { text: 'x', geste: 'esq4', date: '2026-12-17' }]) for (const revoir of [undefined, 'jab']) {
      const m = totalSeconds(buildSession(s, { minutes, priority, noLegs: false, revoir })) / 60
      expect(m, `${s.sub} ${minutes} min`).toBeLessThanOrEqual(minutes * 1.12)
      expect(m, `${s.sub} ${minutes} min`).toBeGreaterThanOrEqual(minutes * 0.9)
    }
  })
  it('la priorité du coach se place entre le geste du jour et le shadow', () => {
    const steps = buildSession(SEANCES[0], { minutes: 30, priority: { text: 'Trop raide', geste: 'esq4', date: '2026-12-17' }, noLegs: false })
    expect(steps.map(s => s.b)).toEqual(['Échauffement', 'Échauffement', 'Échauffement', 'Le geste du jour', 'Priorité coach', 'Shadow', 'Physique', 'Retour au calme'])
  })
  it('elle marque l\'exercice existant quand c\'est déjà le geste du jour', () => {
    const steps = buildSession(SEANCES[0], { minutes: 30, priority: { text: 'Main droite', geste: 'jab', date: '2026-12-17' }, noLegs: false })
    expect(steps.filter(s => s.tag === 'priorite').map(s => s.b)).toEqual(['Le geste du jour'])
  })
  it('retire les jambes du physique la veille du club', () => {
    for (const tour of [0, 1, 2, 3]) {
      const r = buildSession(SEANCES[0], { minutes: 30, priority: null, noLegs: true, tour }).find(s => s.pk === 'renfo')!
      expect(r.list.join(' ')).not.toMatch(/squat|Fente|Burpee|jacks/i)
    }
  })
})

describe('ton avis sur un geste : à revoir, ça vient, acquis', () => {
  it('« Acquis » une fois, ça vient ; à une deuxième date, le geste est acquis', () => {
    const a = donnerAvis(undefined, 'acquis', '2026-12-01')
    expect([etatGeste(a), a.nextReview]).toEqual([2, '2026-12-04'])
    expect(etatGeste(donnerAvis(a, 'acquis', '2026-12-01'))).toBe(2)
    const b = donnerAvis(a, 'acquis', '2026-12-04')
    expect([etatGeste(b), b.nextReview]).toEqual([3, '2026-12-11'])
    expect(donnerAvis(b, 'acquis', '2026-12-11').nextReview).toBe('2026-12-25')
  })
  it('« Ça vient » revient dans 3 jours, « À revoir » dès le lendemain', () => {
    expect([etatGeste(donnerAvis(undefined, 'vient', '2026-12-01')), donnerAvis(undefined, 'vient', '2026-12-01').nextReview]).toEqual([2, '2026-12-04'])
    expect([etatGeste(donnerAvis(undefined, 'revoir', '2026-12-01')), donnerAvis(undefined, 'revoir', '2026-12-01').nextReview]).toEqual([1, '2026-12-02'])
  })
  it('un geste acquis qui faiblit se retrouve en une seule fois', () => {
    const p: GesteProgress = { status: 'acquired', froid: ['2026-12-01', '2026-12-08'], interval: 14 }
    const v = donnerAvis(p, 'vient', '2026-12-22')
    expect(etatGeste(v)).toBe(2)
    expect(etatGeste(donnerAvis(v, 'acquis', '2026-12-25'))).toBe(3)
    expect(etatGeste(donnerAvis(p, 'revoir', '2026-12-22'))).toBe(1)
  })
  it('trouve le geste le plus en retard, et n\'oublie pas un geste raté des anciennes données', () => {
    const g = { jab: donnerAvis(undefined, 'vient', '2026-12-01'), pivot: donnerAvis(undefined, 'vient', '2026-12-10') }
    expect(dueReviews(g, '2026-12-21', 1)).toEqual(['jab'])
    expect(dueReviews(g, '2026-12-21', 2)).toEqual(['jab', 'pivot'])
    expect(dueReviews(g, '2026-12-02', 2)).toEqual([])
    expect(dueReviews({ pivot: { status: 'learning', validatedAt: '2026-12-01' } }, '2026-12-07', 2)).toEqual(['pivot'])
    // un geste travaillé sans avis se retrouve dans sa séance, pas en rappel
    expect(dueReviews({ pivot: { status: 'learning' } }, '2026-12-07', 2)).toEqual([])
  })
})

describe('avancer dans le programme', () => {
  const avec = (n: number) => { const s = defaultState(); s.sessions = Array.from({ length: n }, () => sess('2026-12-01')); return s }
  it('« Acquis » passe à la suite ; sinon deux passages, trois au plus', () => {
    expect(suiteDe(avec(0), 1, 'acquis')).toBe('ok')
    for (const a of [undefined, 'vient', 'revoir'] as const) expect(suiteDe(avec(0), 1, a)).toBe('redo')
    expect([suiteDe(avec(1), 1), suiteDe(avec(1), 1, 'vient'), suiteDe(avec(1), 1, 'revoir')]).toEqual(['ok', 'ok', 'redo'])
    expect(suiteDe(avec(2), 1, 'revoir')).toBe('ok')
  })
  it('une séance déjà faite ou passée le reste ; un arrêt et des 5 minutes ne comptent pas', () => {
    const s = avec(0); s.seances = { 1: 'ok', 2: 'skip' }
    expect([suiteDe(s, 1, 'revoir'), suiteDe(s, 2, 'revoir')]).toEqual(['ok', 'skip'])
    const t = defaultState(); t.sessions = [sess('2026-12-01', { arret: true }), sess('2026-12-01', { mini: 'jab' })]
    expect(suiteDe(t, 1)).toBe('redo')
  })
  it('dit pourquoi on refait une séance', () => {
    const s = defaultState(); s.seances = { 1: 'redo' }
    expect(raison(s, SEANCES[0])).toMatch(/Encore une fois/)
    s.sessions = [sess('2026-12-01'), sess('2026-12-02')]
    expect(raison(s, SEANCES[0])).toMatch(/Une dernière fois/)
    expect(raison(defaultState(), SEANCES[0])).toBe(SEANCES[0].pourquoi)
  })
})

describe('journal du club', () => {
  it('le cours raconté à Claude devient la priorité, avec son exercice maison', () => {
    const st = defaultState()
    const p = currentPriority(allClub(st), '2026-12-22')
    expect(p?.geste).toBe('esq4')
    const steps = buildSession(SEANCES[0], { minutes: 30, priority: p, noLegs: false })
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
  it('données d\'avant la refonte : la progression reste, une séance en cours repart de son début', () => {
    const s = normalize({ v: 1, conv: 1, settings: { ...vierge().settings, depart: true }, seances: { 1: 'ok', 8: 'ok', 101: 'redo' }, gestes: { jab: { status: 'acquired', froid: ['2026-12-01', '2026-12-08'], interval: 14 } },
      sessions: [{ id: 'a', date: '2026-12-20', seanceId: 8, minutes: 25, completed: true, criterionMet: true, reps: { jab: [8, 10] } }], club: [], sparring: {}, pos: { seanceId: 3, step: 9, minutes: 30, date: '2026-12-20', worked: 600 } })
    expect(s.conv).toBe(2)
    expect(s.pos).toMatchObject({ seanceId: 3, step: 0 })
    expect([etatGeste(s.gestes.jab), s.sessions.length, s.seances[101]]).toEqual([3, 1, 'redo'])
    expect(nextSeance(s).id).toBe(2)
    // la séance mise de côté pendant 5 minutes repart aussi de son début
    const m = normalize({ v: 1, conv: 1, settings: vierge().settings, seances: {}, gestes: {}, sessions: [], club: [], sparring: {},
      pos: { seanceId: 0, mini: 'jab', step: 2, minutes: 20, date: '2026-12-20', worked: 60, after: { seanceId: 3, step: 11, minutes: 30, date: '2026-12-20', worked: 600 } } })
    expect([m.pos!.step, m.pos!.after!.step, m.pos!.after!.seanceId]).toEqual([0, 0, 3])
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
    expect(m.get('boxe-app-v1-avant-refonte')).toBe(brut)
    m.set('boxe-app-v1', '{cassé')
    expect(load()).toEqual(vierge())
    expect(m.get('boxe-app-v1-illisible')).toBe('{cassé')
    expect(m.get('boxe-app-v1-avant-refonte')).toBe(brut)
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
  const LISTES = [...CIRCUITS, HAUT]
  const INTERDITS: Record<string, RegExp> = {
    poignet: /Burpee|pompes|Planche haute|Chenille|quatre pattes|Goblet/i,
    epaule: /Burpee|pompes|Planche|Woodchop|Chenille|Goblet|jabs|jacks/i,
    coude: /Burpee|pompes|Planche|Chenille|jabs|jacks/i,
    genou: /Burpee|^Squat|jacks|Planche courte|Goblet|Fente|^Chaise|Montées de genoux|Talons-fesses|^10 squats|quatre pattes|un genou sur/i,
    mollet: /Burpee|jacks|Fente|Montées de genoux|Talons-fesses/i,
    dos: /Burpee|jacks|^Assis|Planche|Woodchop|Goblet|Rowing|Chenille|Fente et rotation/i,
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
        if (doux) expect(r.join()).not.toMatch(/Burpee|jacks|Planche :|Planche latérale|Planche haute|Fente/)
        if (!jambes) expect(r.join()).not.toMatch(/squat|Chaise contre|Fente|Burpee|jacks/i)
      }
      for (const m of MOBILITES) for (const g of p.genes) for (const x of adapteMobilite(m.list, p)) expect(x, g).not.toMatch(INTERDITS[g])
    }
  })
  it('retour au calme : une zone sensible ne s\'étire pas, et il reste toujours la respiration', () => {
    const NON: Partial<Record<Gene, RegExp>> = { epaule: /^Épaules|^Poitrine/, poignet: /^Avant-bras/, coude: /^Avant-bras/, mollet: /^Mollets|^Arrière/, dos: /^Arrière/, genou: /^Hanches/ }
    const cles = Object.keys(NON) as Gene[]
    for (const l of CALMES) for (const a of cles) for (const b of cles) {
      const r = adapte(l, ph({ genes: [...new Set([a, b])] }))
      expect(r[0]).toBe(l[0]); expect(new Set(r).size).toBe(r.length); expect(r.length, `${a} ${b}`).toBeGreaterThanOrEqual(2)
      for (const x of r) for (const g of [a, b]) expect(x, g).not.toMatch(NON[g]!)
    }
  })
  it('mollet ou genou sensible : ni corde ni sauts à l\'échauffement, à durée égale', () => {
    for (const gene of ['mollet', 'genou'] as const) for (const q of ALL) for (const m of MIN) {
      const s = defaultState(), duree = (x: AppState) => sessionFor(x, '2026-12-22', m, q.id).steps.filter(y => y.pk === 'echauf').reduce((a, y) => a + y.w * y.n, 0), avant = duree(s)
      s.settings.genes = [gene]
      expect(JSON.stringify(sessionFor(s, '2026-12-22', m, q.id).steps.filter(x => x.pk === 'echauf')), `${q.name} ${m}`).not.toMatch(/skip|Rebonds|sauts de|Corde|trot/)
      expect(duree(s)).toBe(avant)
    }
  })
  it('jamais de coups avec un haltère en main', () => {
    for (const l of LISTES) for (const x of l) if (/haltère/.test(x)) expect(x).not.toMatch(/jab|direct|crochet|coup/i)
  })
})

describe('les cinq blocs d\'une séance', () => {
  const p = { text: 'Un peu trop raide.', geste: 'esq4', date: '2026-12-21' }
  it('échauffement de 5 minutes au moins, terminé par deux minutes légères qui préparent le geste', () => {
    for (const s of ALL) for (const minutes of MIN) for (const corde of [true, false]) for (const tour of [0, 1, 2]) {
      const e = buildSession(s, { minutes, priority: p, noLegs: false, corde, tour }).filter(x => x.pk === 'echauf')
      expect(e.reduce((a, x) => a + x.w * x.n, 0)).toBeGreaterThanOrEqual(300)
      expect(e.at(-1)!.rounds).toBe(s.prepa)
      expect(JSON.stringify(e)).not.toMatch(/Burpee|Pompes/)
      if (!corde) expect(e.some(x => x.g === 'corde')).toBe(false)
    }
  })
  it('six situations en 30 minutes, cinq en 20, et le shadow garde son round libre', () => {
    for (const s of ALL) for (const minutes of MIN) for (const priority of [null, p]) {
      const steps = buildSession(s, { minutes, priority, noLegs: false }), geste = steps.find(x => x.pk === 'repeter')!, sh = steps.find(x => x.pk === 'situation')!
      expect(geste.n).toBe(minutes === 20 ? 5 : 6)
      expect(sh.n).toBe(minutes === 20 ? 2 : priority ? 3 : 4)
      expect(sh.rounds!.at(-1)!.mot).toMatch(/^Libre/)
      for (const x of steps) if (x.rounds) expect(x.rounds, x.t).toHaveLength(x.n)
    }
  })
  it('45 minutes ajoutent une révision et un second travail, pas des répétitions', () => {
    const blocs = (m: 30 | 45) => buildSession(SEANCES[4], { minutes: m, priority: null, noLegs: false, revoir: 'direct' }).map(x => x.b)
    expect(blocs(45).filter(x => !blocs(30).includes(x))).toEqual(['Révision', 'Pour aller plus loin'])
    const s = defaultState()
    expect(sessionFor(s, '2026-12-22', 45, 6).steps.some(x => x.b === 'Révision')).toBe(false)
    s.gestes = { direct: { status: 'learning' } }
    expect(sessionFor(s, '2026-12-22', 45, 6).steps.find(x => x.b === 'Révision')?.g).toBe('direct')
  })
  it('le physique dure 30 secondes par exercice, et change à chaque séance', () => {
    const l = CIRCUITS.map((_, tour) => buildSession(SEANCES[0], { minutes: 30, priority: null, noLegs: false, tour }).find(x => x.pk === 'renfo')!)
    for (const x of l) { expect([x.w, x.n]).toEqual([4 * MOUV + 3 * PLACE, 2]); expect(x.list.join()).not.toContain('@pompes') }
    expect(new Set(l.map(x => x.list.join())).size).toBe(CIRCUITS.length)
    for (const c of [...CIRCUITS, HAUT]) expect(c.join(), c[0]).toMatch(/jabs/)
    POMPES.forEach((x, pompes) => expect(JSON.stringify(buildSession(SEANCES[0], { minutes: 30, priority: null, noLegs: false, pompes }))).toContain(x.txt))
  })
  it('un mouvement dure de 25 à 45 secondes, sans compter, et le cardio ne se répète pas', () => {
    for (const s of ALL) for (const minutes of MIN) for (const corde of [true, false]) for (const tour of [0, 1, 2]) for (const x of buildSession(s, { minutes, priority: p, noLegs: false, corde, tour }).filter(defile)) {
      const { duree } = moment(x, x.w), ici = `${s.sub}, ${x.t}, ${minutes} min`
      expect(duree, ici).toBeGreaterThanOrEqual(25); expect(duree, ici).toBeLessThanOrEqual(45)
      if (x.pk === 'echauf') expect(x.list.join(), ici).not.toMatch(/×|\d/)
      if (x.g === 'cardio' || x.t === 'Mobilité') expect(new Set(x.list.map(y => y.split(/ :|,/)[0])).size, ici).toBe(x.list.length)
      // deux côtés à travailler : au moins 12 secondes de chaque
      for (const y of x.list) if (/change de/.test(y)) { expect(moitie(y), y).toMatch(/^Change de/); expect(duree / 2, ici).toBeGreaterThanOrEqual(12) }
    }
  })
  it('chaque mouvement a son chrono, et le temps de s’installer avant le suivant', () => {
    const x = { ...buildSession(SEANCES[0], { minutes: 30, priority: null, noLegs: false }).find(y => y.pk === 'renfo')! }
    expect(moment(x, x.w)).toEqual({ k: 0, place: false, duree: 30, reste: 30 })
    expect(moment(x, x.w - 29)).toMatchObject({ k: 0, place: false, reste: 1 })
    expect(moment(x, x.w - 30)).toMatchObject({ k: 1, place: true, reste: PLACE })
    expect(moment(x, x.w - 38)).toMatchObject({ k: 1, place: false, reste: 30 })
    expect(moment(x, 0.5)).toMatchObject({ k: 3, place: false }); expect(moment(x, -9).k).toBe(3)
    let avant = -1; for (let t = 0; t <= x.w; t += 0.2) { const m = moment(x, x.w - t); expect(m.k).toBeGreaterThanOrEqual(avant); expect(m.reste).toBeGreaterThan(0); avant = m.k }
  })
  it('le temps restant part de la durée annoncée et finit à zéro', () => {
    const l = buildSession(SEANCES[0], { minutes: 30, priority: null, noLegs: false })
    expect(resteSecondes(l, 0, 'idle', 1, l[0].w)).toBe(totalSeconds(l))
    let avant = totalSeconds(l)
    l.forEach((x, i) => { for (let r = 1; r <= x.n; r++) {
      const a = resteSecondes(l, i, 'work', r, x.w); expect(a, x.t).toBeLessThanOrEqual(avant); avant = resteSecondes(l, i, 'work', r, 0)
      if (r < x.n && x.r) expect(resteSecondes(l, i, 'rest', r, x.r)).toBe(avant)
    } })
    expect(avant).toBe(0)
  })
  it('chaque étape a un titre unique, et rien ne parle de se filmer, de compter ou de noter', () => {
    for (const s of ALL) for (const minutes of MIN) {
      const steps = buildSession(s, { minutes, priority: p, noLegs: false, revoir: 'jab' }), t = steps.map(x => x.t)
      expect(new Set(t).size, s.sub).toBe(t.length)
      expect(JSON.stringify(steps), s.sub).not.toMatch(/film|vidéo|sur 10|sur 5|compte tes (jab|direct)/i)
    }
  })
  it('une correction qui décrit l\'erreur ne devient jamais la consigne', () => {
    const text = 'Je baisse la main droite'
    const x = buildSession(SEANCES[0], { minutes: 30, priority: { text, geste: 'pivot', date: '2026-12-21' }, noLegs: false }).find(y => y.tag === 'priorite')!
    expect(x.cue).not.toContain(text)
    expect(x.list.join()).toContain(text)
  })
  it('l\'enchaînement du coach avance d\'une étape par entraînement, sauf « À revoir »', () => {
    const s = defaultState(), titre = () => sessionFor(s, '2026-12-22', 30, 3).steps.find(x => x.tag === 'priorite')!.t
    expect(titre()).toBe('L’esquive à gauche')
    s.sessions = [sess('2026-12-22', { etape: 'esq4' }), sess('2026-12-22', { mini: 'esq4', avis: 'revoir' })]
    expect(titre()).toBe('Esquive et pas à gauche')
    s.sessions = [sess('2026-12-22', { etape: 'esq4' }), sess('2026-12-22', { mini: 'esq4', avis: 'vient' }), sess('2026-12-22', { reps: { esq4: [8, 10] } })]
    expect(palierOf(s.sessions, 'esq4')).toBe(3)
    expect(titre()).toBe('Esquive, pivot et crochet au corps')
  })
  it('le repos d\'un exercice en un seul round est pris avant le suivant', () => {
    const step = SEANCES[0] && buildSession(SEANCES[0], { minutes: 20, priority: p, noLegs: false }).find(x => x.b === 'Priorité coach')!
    expect([restAfter(step), restAfter({ ...step, n: 2 })]).toEqual([30, 0])
  })
})

describe('fin du niveau et entretien', () => {
  const done = () => { const s = defaultState(); for (const q of SEANCES) s.seances[q.id] = 'ok'; return s }
  it('un geste à revoir ramène sa séance, jamais celle d’une intention, qui tournerait en boucle', () => {
    const s = defaultState()
    s.seances = Object.fromEntries(SEANCES.map(q => [q.id, 'ok' as const]))
    s.gestes = { c1632: { status: 'learning' }, jabrec: { status: 'learning' } }
    expect(nextSeance(s).intention).toBeUndefined()
  })
  it('fait tourner toutes les séances', () => {
    const s = done()
    const vues: number[] = []
    let d = '2027-03-01'
    for (let k = 0; k < SEANCES.length; k++) { const q = nextSeance(s); vues.push(q.id); s.sessions.push(sess(d, { seanceId: q.id })); d = addDays(d, 3) }
    expect(vues).toEqual(SEANCES.map(q => q.id))
    expect(nextSeance(s).id).toBe(1)
  })
  it('commence par la séance qui contient un geste à reprendre', () => {
    const s = done()
    s.gestes.direct = { status: 'learning', validatedAt: '2027-01-01' }
    expect(nextSeance(s).id).toBe(5)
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
