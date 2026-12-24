import type { Gene, Settings } from '../logic/state'

/** Échauffement et renfo : ce qui tourne d'une séance à l'autre, et ce qui remplace un exercice à risque */

/** Pompes, du plus facile au plus dur. L'inclinaison garde le corps gainé comme au sol, contrairement aux genoux. */
export const POMPES: { nom: string; txt: string }[] = [
  { nom: 'Table', txt: 'Pompes × 8 : mains sur une table stable, corps droit' },
  { nom: 'Chaise', txt: 'Pompes × 8 : mains sur une chaise calée contre un mur, corps droit' },
  { nom: 'Descente', txt: 'Pompes × 5 : au sol, descends en 3 secondes, remonte genoux posés' },
  { nom: 'Sol', txt: 'Pompes × 8 : au sol, corps droit' },
]
export const POMPES_REGLE = 'Ajoute 1 répétition par séance. À 12 propres (8 en descente), passe au cran suivant.'
/** Marque remplacée par les pompes au niveau choisi */
const P = '@pompes'
export const avecPompes = (list: string[], niveau = 1) => list.map(x => (x === P ? POMPES[niveau]?.txt ?? POMPES[1].txt : x))

const BURPEES = 'Burpees × 6 : mains au sol, pieds en arrière un par un ou en sautant, puis reviens. Sans pompe'
const PLANCHE = 'Planche 35 s : sur les avant-bras, corps droit'
const ROWING = 'Rowing × 10 par bras : un genou sur une chaise, tire l’haltère vers la hanche'
const WOODCHOP = 'Woodchop × 8 par côté : haltère à deux mains, de l’épaule à la hanche opposée'
const FENTE = 'Fente arrière × 8 par jambe : grand pas en arrière, genou qui frôle le sol'
const LATERALE = 'Planche latérale 20 s par côté : coude sous l’épaule, hanches hautes'
const GOBLET = 'Goblet squat × 10 : haltère contre la poitrine, dos droit'
const HAUTE = 'Planche haute × 10 : bras tendus, une main touche l’épaule opposée, hanches immobiles'
const MONTEES = 'Montées de genoux × 20, rythme tranquille'
/* Remplacements */
const SQUATS = 'Squats × 8 : descends lentement, talons au sol'
const DEMI = 'Demi-squats × 8 : vers une chaise, descends à moitié, sans douleur'
const PONT = 'Pont × 10 : couché sur le dos, genoux pliés, pousse dans les talons et lève les hanches'
const SERVIETTE = 'Tirage de serviette × 6 : tiens-la devant toi à deux mains, tire vers l’extérieur 5 secondes'
const MUR = 'Chaise contre le mur 20 s : dos collé au mur, genoux à moitié pliés'
const COURTE = 'Planche 20 s : sur les avant-bras, corps droit'
const MARCHE = 'Marche active 1 min : sur place, dos droit, souffle'

export const CIRCUITS: string[][] = [
  [BURPEES, P, PLANCHE, ROWING],
  [FENTE, P, LATERALE, WOODCHOP],
  [BURPEES, GOBLET, P, HAUTE],
]
/** Veille du club : ni jambes ni burpees */
export const HAUT = [ROWING, P, WOODCHOP, PLANCHE]

/** Version 20 minutes : un seul bloc, qui échauffe et renforce */
export const REVEIL = [BURPEES, P, PLANCHE]
export const REVEIL_HAUT = [MONTEES, P, PLANCHE]

/* ---------- Adapter au corps et au matériel ---------- */

export type Physique = Pick<Settings, 'halteres' | 'doux' | 'genes'>
/** Avec un problème de cœur, même suivi par un médecin, le physique reste léger */
export const physiqueDe = (s: Settings): Physique => ({ halteres: s.halteres, genes: s.genes, doux: s.doux || s.genes.includes('coeur') })

interface Regle {
  /** gênes qui écartent l'exercice */
  non?: Gene[]
  /** demande des haltères */
  halt?: true
  /** trop dur pour un début ou une reprise */
  dur?: true
  /** sollicite les jambes : écarté la veille du club */
  jambes?: true
  /** remplaçants, du plus proche au plus doux */
  sinon?: string[]
}
/** À faire relire par un kiné. Un exercice sans règle convient à tout le monde. */
const REGLES: Record<string, Regle> = {
  [BURPEES]: { dur: true, jambes: true, non: ['poignet', 'epaule', 'coude', 'genou', 'mollet', 'dos'], sinon: [SQUATS, DEMI, MARCHE] },
  [P]: { non: ['poignet', 'epaule', 'coude'], sinon: [PONT, MARCHE] },
  [PLANCHE]: { dur: true, non: ['epaule', 'coude', 'dos'], sinon: [COURTE, MUR, MARCHE] },
  [COURTE]: { non: ['epaule', 'coude', 'dos'] },
  [ROWING]: { halt: true, non: ['dos', 'genou'], sinon: [SERVIETTE] },
  [WOODCHOP]: { halt: true, non: ['epaule', 'dos'], sinon: [SERVIETTE, PONT, MARCHE] },
  [FENTE]: { dur: true, jambes: true, non: ['genou', 'mollet'], sinon: [SQUATS, DEMI, MARCHE] },
  [LATERALE]: { dur: true, non: ['epaule', 'coude', 'dos'], sinon: [COURTE, MUR, MARCHE] },
  [GOBLET]: { halt: true, jambes: true, non: ['genou', 'poignet', 'epaule', 'dos'], sinon: [SQUATS, DEMI, PONT, MARCHE] },
  [HAUTE]: { dur: true, non: ['poignet', 'epaule', 'coude', 'dos'], sinon: [COURTE, MUR, MARCHE] },
  [MONTEES]: { non: ['genou', 'mollet'], sinon: [MARCHE] },
  [SQUATS]: { jambes: true, non: ['genou'] },
  [DEMI]: { jambes: true },
  [MUR]: { jambes: true, non: ['genou'] },
}
const convient = (x: string, p: Physique, jambes: boolean): boolean => {
  const r = REGLES[x]
  return !r || !((r.halt && !p.halteres) || (r.dur && p.doux) || (r.jambes && !jambes) || r.non?.some(g => p.genes.includes(g)))
}
/** Remplace chaque exercice à risque ou infaisable par le plus proche qui convient, sans doublon */
export function adapte(list: string[], p: Physique, jambes = true): string[] {
  const out: string[] = []
  for (const x of list) {
    const y = [x, ...(REGLES[x]?.sinon ?? [])].find(e => convient(e, p, jambes) && !out.includes(e) && (e === x || !list.includes(e)))
    if (y) out.push(y)
  }
  return out
}

/** Titre d'un bloc court, d'après ce qu'il contient vraiment : « Burpees, pompes, planche » */
export const titreDe = (list: string[]): string =>
  list.map(x => (x === P ? 'Pompes' : x.replace(/ (×|\d|:).*$/, ''))).map((x, i) => (i ? x.toLowerCase() : x)).join(', ')

const TOUR = 'Buste : 10 rotations, bras relâchés'
export const MOBILITES: { cue: string; list: string[] }[] = [
  { cue: 'Délie tout, sans forcer', list: ['Chevilles : 10 rotations par pied', 'Hanches : 10 cercles', 'Bras : 10 grands cercles avant, 10 arrière', TOUR, 'Poignets : 10 rotations', '10 squats lents'] },
  { cue: 'Au sol, puis debout', list: ['Chenille × 5 : debout, mains au sol, avance en planche, reviens', 'Fente et rotation × 5 par côté : tourne le buste vers la jambe avant', 'Dos rond, dos creux × 8 : à quatre pattes, lentement', 'Chevilles et poignets : 10 rotations', 'Bras : 10 grands cercles avant, 10 arrière'] },
  { cue: 'Toujours en mouvement', list: ['Montées de genoux × 20, sans courir', 'Talons-fesses × 20', 'Balancements de jambe × 10 par côté, une main au mur', 'Buste : 10 rotations en garde', 'Épaules : 10 petits cercles, 10 grands', 'Chevilles et poignets : 10 rotations'] },
]
/** Début du mouvement → gênes qui l'écartent, et ce qui le remplace */
const MOB: [string, Gene[], string][] = [
  ['10 squats', ['genou'], '10 demi-squats lents vers une chaise'],
  ['Chenille', ['poignet', 'epaule', 'coude', 'dos'], 'Épaules : 10 petits cercles, puis 10 grands, sans forcer'],
  ['Fente et rotation', ['genou', 'mollet', 'dos'], 'Hanches : 10 cercles'],
  ['Dos rond', ['poignet', 'genou'], TOUR],
  ['Montées de genoux', ['genou', 'mollet'], 'Marche active sur place, 1 minute'],
  ['Talons-fesses', ['genou', 'mollet'], 'Hanches : 10 cercles'],
]
export const adapteMobilite = (list: string[], p: Physique): string[] => [...new Set(list.map(x => {
  const r = MOB.find(([d]) => x.startsWith(d))
  return r && r[1].some(g => p.genes.includes(g)) ? r[2] : x
}))]

/** Mollet, tendon ou genou sensible : ni corde ni rebonds */
export const sansSaut = (p: Pick<Physique, 'genes'>) => p.genes.some(g => g === 'mollet' || g === 'genou')
export const SANS_SAUT = {
  t: 'Mise en route sans sauts', cue: 'Pose le pied en douceur, sans rebond', list: ['Mains hautes, épaules relâchées', 'Garde un rythme où tu peux parler'],
  rt: ['Marche active sur place.', 'Pas de côté lents : 3 à gauche, 3 à droite, sans croiser les pieds.', 'Marche active : deux pas en avant, deux pas en arrière.'],
}

/** À la place de la corde, en intérieur : peu de bruit, pas de hauteur sous plafond */
export const SANS_CORDE: string[][] = [
  ['Boxer skip sans corde : d’un pied sur l’autre, mains en garde.', 'Pas chassés : 3 à gauche, 3 à droite, en garde.', 'Montées de genoux, rythme régulier.'],
  ['Montées de genoux, rythme régulier.', 'Boxer skip sans corde, avec petits déplacements.', 'Rebonds en garde : avant, arrière, gauche, droite.'],
  ['Pas chassés : 3 à gauche, 3 à droite, en garde.', 'Talons-fesses, mains en garde.', 'Boxer skip sans corde : 20 lents, 10 vifs.'],
]
