import type { Gene, Settings } from '../logic/state'

/** Échauffement et renfo : ce qui tourne d'une séance à l'autre, et ce qui remplace un exercice à risque */

/** Pompes, du plus facile au plus dur. L'inclinaison garde le corps gainé comme au sol, contrairement aux genoux. */
export const POMPES: { nom: string; txt: string }[] = [
  { nom: 'Table', txt: 'Pompes : mains sur une table stable, corps droit' },
  { nom: 'Chaise', txt: 'Pompes : mains sur une chaise calée contre un mur, corps droit' },
  { nom: 'Descente', txt: 'Pompes lentes : au sol, descends en 3 secondes, remonte genoux posés' },
  { nom: 'Sol', txt: 'Pompes : au sol, corps droit' },
]
export const POMPES_REGLE = 'À ton rythme, propres. Tu en fais 12 en 30 secondes ? Passe au cran suivant.'
/** Marque remplacée par les pompes au niveau choisi */
const P = '@pompes'
export const avecPompes = (list: string[], niveau = 1) => list.map(x => (x === P ? POMPES[niveau]?.txt ?? POMPES[1].txt : x))

/* Chaque exercice dure 30 secondes. Les coups se font mains vides : jamais avec un haltère. */
const BURPEES = 'Burpees : mains au sol, pieds en arrière un par un ou en sautant, puis reviens. Sans pompe'
const SQUATJABS = 'Squat, deux jabs : descends, remonte, deux jabs légers'
const SAUTSJABS = 'Jumping jacks, jabs : quatre sauts bras et jambes, puis deux jabs'
const PASJABS = 'Pas de côté, jabs : deux pas, deux jabs, puis de l’autre côté'
const ASSISJABS = 'Assis, jabs légers : buste penché en arrière, pieds au sol, souffle'
const PLANCHE = 'Planche : sur les avant-bras, corps droit, souffle'
const ROWING = 'Rowing, change de bras à la moitié : un genou sur une chaise, tire l’haltère vers la hanche'
const WOODCHOP = 'Woodchop, change de côté à la moitié : haltère à deux mains, de l’épaule à la hanche opposée'
const FENTE = 'Fente arrière : une jambe, puis l’autre, le genou frôle le sol'
const LATERALE = 'Planche latérale, change de côté à la moitié : coude sous l’épaule, hanches hautes'
const GOBLET = 'Goblet squat : haltère contre la poitrine, dos droit'
const HAUTE = 'Planche haute : bras tendus, une main touche l’épaule opposée, hanches immobiles'
/* Remplacements */
const SQUATS = 'Squats lents : descends doucement, talons au sol'
const DEMI = 'Demi-squats : vers une chaise, descends à moitié, sans douleur'
const PONT = 'Pont : couché sur le dos, genoux pliés, pousse dans les talons et lève les hanches'
const SERVIETTE = 'Tirage de serviette : tiens-la devant toi à deux mains, tire vers l’extérieur 5 secondes, relâche'
const MUR = 'Chaise contre le mur : dos collé au mur, genoux à moitié pliés'
const COURTE = 'Planche courte : genoux au sol, corps droit, repose-toi quand tu veux'
const MARCHE = 'Marche active : sur place, dos droit, souffle'

/** Quatre exercices de 30 secondes ; le circuit change à chaque séance */
export const CIRCUITS: string[][] = [
  [SQUATJABS, P, SAUTSJABS, PLANCHE],
  [BURPEES, ROWING, PASJABS, LATERALE],
  [FENTE, P, ASSISJABS, WOODCHOP],
  [GOBLET, SAUTSJABS, HAUTE, ASSISJABS],
]
/** Veille du club : ni jambes ni burpees */
export const HAUT = [PASJABS, P, ASSISJABS, PLANCHE]

const RESPIRE = 'Respire : inspire par le nez, souffle lentement par la bouche'
const EPAULES = 'Épaules : un bras devant la poitrine, change de bras à la moitié'
const HANCHES = 'Hanches : grand pas en avant, bassin vers le bas, change de jambe à la moitié'
const MOLLETS = 'Mollets : mains au mur, talon arrière au sol, change de jambe à la moitié'
const CUISSES = 'Arrière des cuisses : talon devant, jambe tendue, penche-toi dos plat, change de jambe à la moitié'
const POITRINE = 'Poitrine : mains jointes dans le dos, recule les épaules sans te cambrer'
const AVANTBRAS = 'Avant-bras : bras tendu, l’autre main ramène les doigts vers toi, change de bras à la moitié'
/** Pour redescendre : 30 à 45 secondes par position. En 20 minutes, les trois premières ; les étirements changent d'une séance à l'autre */
export const CALMES: string[][] = [
  [RESPIRE, EPAULES, HANCHES, MOLLETS],
  [RESPIRE, CUISSES, POITRINE, AVANTBRAS],
]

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
  [SQUATJABS]: { jambes: true, non: ['genou', 'epaule', 'coude'], sinon: [SQUATS, DEMI, PASJABS, MARCHE] },
  [SAUTSJABS]: { dur: true, jambes: true, non: ['genou', 'mollet', 'epaule', 'coude', 'dos'], sinon: [PASJABS, MARCHE] },
  [PASJABS]: { non: ['epaule', 'coude'], sinon: [MARCHE] },
  [ASSISJABS]: { non: ['dos', 'epaule', 'coude'], sinon: [PONT, MARCHE] },
  [P]: { non: ['poignet', 'epaule', 'coude'], sinon: [PONT, MARCHE] },
  [PLANCHE]: { dur: true, non: ['epaule', 'coude', 'dos'], sinon: [COURTE, MUR, MARCHE] },
  [COURTE]: { non: ['epaule', 'coude', 'dos', 'genou'] },
  [ROWING]: { halt: true, non: ['dos', 'genou'], sinon: [SERVIETTE] },
  [WOODCHOP]: { halt: true, non: ['epaule', 'dos'], sinon: [SERVIETTE, PONT, MARCHE] },
  [FENTE]: { dur: true, jambes: true, non: ['genou', 'mollet'], sinon: [SQUATS, DEMI, MARCHE] },
  [LATERALE]: { dur: true, non: ['epaule', 'coude', 'dos'], sinon: [COURTE, MUR, MARCHE] },
  [GOBLET]: { halt: true, jambes: true, non: ['genou', 'poignet', 'epaule', 'dos'], sinon: [SQUATS, DEMI, PONT, MARCHE] },
  [HAUTE]: { dur: true, non: ['poignet', 'epaule', 'coude', 'dos'], sinon: [COURTE, MUR, MARCHE] },
  [SQUATS]: { jambes: true, non: ['genou'] },
  [DEMI]: { jambes: true },
  [MUR]: { jambes: true, non: ['genou'] },
  // retour au calme : une zone sensible ne s'étire pas, on en étire une autre
  [EPAULES]: { non: ['epaule'] },
  [HANCHES]: { non: ['genou'] },
  [MOLLETS]: { non: ['mollet'] },
  [CUISSES]: { non: ['dos', 'mollet'], sinon: [HANCHES] },
  [POITRINE]: { non: ['epaule'], sinon: [MOLLETS] },
  [AVANTBRAS]: { non: ['poignet', 'coude'], sinon: [EPAULES] },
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

const TOUR = 'Buste : tourne à droite, puis à gauche, bras relâchés'
const CHEVILLES = 'Chevilles et poignets : grands cercles, change de pied à la moitié'
const CERCLES = 'Hanches : grands cercles, change de sens à la moitié'
const BRAS = 'Bras : grands cercles, change de sens à la moitié'
const ROULE = 'Épaules : petits cercles, puis de plus en plus grands'
const BALANCE = 'Balancements de jambe : une main au mur, change de jambe à la moitié'
const FENTE_TOUR = 'Fente et rotation : tourne le buste vers la jambe avant, change de côté à la moitié'
/** Lent et sans grand cercle vers l'arrière : convient à tout le monde, chacun va jusqu'où il veut */
const COU = 'Cou, tout doux : regarde à gauche, à droite, puis penche la tête de chaque côté'
/** Rien à compter : 25 secondes par mouvement, et la voix dit quand changer de côté. En 20 minutes, les quatre premiers. */
export const MOBILITES: { cue: string; list: string[] }[] = [
  { cue: 'Délie tout, sans forcer', list: [CHEVILLES, CERCLES, BRAS, SQUATS, TOUR] },
  { cue: 'Le cou, le sol, puis debout', list: [COU, 'Dos rond, dos creux : à quatre pattes, lentement', 'Chenille : debout, mains au sol, avance en planche, reviens', FENTE_TOUR, CHEVILLES] },
  { cue: 'Toujours en mouvement', list: [BALANCE, CHEVILLES, 'Buste : rotations en garde, sans forcer', ROULE, SQUATS] },
]
/** Séance libre : deux mouvements avant les pas */
export const MOB_COURTE = [ROULE, CERCLES]
/** Début du mouvement → gênes qui l'écartent, et ce qui le remplace */
const MOB: [string, Gene[], string][] = [
  ['Squats lents', ['genou'], DEMI],
  ['Chenille', ['poignet', 'epaule', 'coude', 'dos'], ROULE],
  ['Fente et rotation', ['genou', 'mollet', 'dos'], CERCLES],
  ['Dos rond', ['poignet', 'genou'], TOUR],
]
export const adapteMobilite = (list: string[], p: Physique): string[] => [...new Set(list.map(x => {
  const r = MOB.find(([d]) => x.startsWith(d))
  return r && r[1].some(g => p.genes.includes(g)) ? r[2] : x
}))]

/** Mollet, tendon ou genou sensible : ni corde ni rebonds */
export const sansSaut = (p: Pick<Physique, 'genes'>) => p.genes.some(g => g === 'mollet' || g === 'genou')
/**
 * Cardio : 30 secondes par mouvement, jamais deux fois le même. En 20 minutes, les trois premiers.
 * Au début, la corde se coupe d'une marche : deux minutes d'affilée, c'est trop pour qui apprend.
 */
export const CORDE_DEBUT = ['Rebonds simples : tout doux, sur la pointe des pieds', 'Marche rapide : la corde en main, souffle', 'Boxer skip : d’un pied sur l’autre, relâché', 'Rebonds simples : les poignets tournent, les épaules non']
export const CORDE = ['Rebonds simples : tout doux, sur la pointe des pieds', 'Boxer skip : d’un pied sur l’autre, relâché', 'Rebonds simples : un peu plus vite, les poignets tournent', 'Boxer skip : relâche les épaules, souffle']
export const SANS_SAUT = ['Marche active : sur place, mains hautes', 'Pas de côté lents : trois à gauche, trois à droite', 'Marche active : deux pas en avant, deux en arrière', 'Marche rapide : sur place, bras relâchés']

/** À la place de la corde, en intérieur : peu de bruit, pas de hauteur sous plafond. Du plus doux au plus vif. */
export const SANS_CORDE: string[][] = [
  ['Marche rapide : sur place, bras relâchés', 'Pas chassés : trois à gauche, trois à droite', 'Montées de genoux : rythme régulier', 'Rebonds en garde : avant, arrière, gauche, droite'],
  ['Petit trot : avance, recule, mains hautes', 'Rebonds en garde : avant, arrière, gauche, droite', 'Talons-fesses : mains en garde', 'Pas chassés : trois à gauche, trois à droite'],
  ['Marche rapide : sur place, bras relâchés', PASJABS, 'Petit trot : dix pas lents, dix vifs', 'Montées de genoux : rythme régulier'],
]
