/** Échauffement et renfo : ce qui tourne d'une séance à l'autre */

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

export const CIRCUITS: string[][] = [
  [BURPEES, P, PLANCHE, ROWING],
  ['Fente arrière × 8 par jambe : grand pas en arrière, genou qui frôle le sol', P, 'Planche latérale 20 s par côté : coude sous l’épaule, hanches hautes', WOODCHOP],
  [BURPEES, 'Goblet squat × 10 : haltère contre la poitrine, dos droit', P, 'Planche haute × 10 : bras tendus, une main touche l’épaule opposée, hanches immobiles'],
]
/** Veille du club : ni jambes ni burpees */
export const HAUT = [ROWING, P, WOODCHOP, PLANCHE]

/** Version 20 minutes : un seul bloc, qui échauffe et renforce */
export const REVEIL = [BURPEES, P, PLANCHE]
export const REVEIL_HAUT = ['Montées de genoux × 20, rythme tranquille', P, PLANCHE]

export const MOBILITES: { cue: string; list: string[] }[] = [
  { cue: 'Délie tout, sans forcer', list: ['Chevilles : 10 rotations par pied', 'Hanches : 10 cercles', 'Bras : 10 grands cercles avant, 10 arrière', 'Buste : 10 rotations, bras relâchés', 'Poignets : 10 rotations', '10 squats lents'] },
  { cue: 'Au sol, puis debout', list: ['Chenille × 5 : debout, mains au sol, avance en planche, reviens', 'Fente et rotation × 5 par côté : tourne le buste vers la jambe avant', 'Dos rond, dos creux × 8 : à quatre pattes, lentement', 'Chevilles et poignets : 10 rotations', 'Bras : 10 grands cercles avant, 10 arrière'] },
  { cue: 'Toujours en mouvement', list: ['Montées de genoux × 20, sans courir', 'Talons-fesses × 20', 'Balancements de jambe × 10 par côté, une main au mur', 'Buste : 10 rotations en garde', 'Épaules : 10 petits cercles, 10 grands', 'Chevilles et poignets : 10 rotations'] },
]

/** À la place de la corde, en intérieur : peu de bruit, pas de hauteur sous plafond */
export const SANS_CORDE: string[][] = [
  ['Boxer skip sans corde : d’un pied sur l’autre, mains en garde.', 'Pas chassés : 3 à gauche, 3 à droite, en garde.', 'Montées de genoux, rythme régulier.'],
  ['Montées de genoux, rythme régulier.', 'Boxer skip sans corde, avec petits déplacements.', 'Rebonds en garde : avant, arrière, gauche, droite.'],
  ['Pas chassés : 3 à gauche, 3 à droite, en garde.', 'Talons-fesses, mains en garde.', 'Boxer skip sans corde : 20 lents, 10 vifs.'],
]
