import type { Level, Round, Seance } from './types'

/** Une minute : [mot à l'effort, consigne, démonstration, annonces] */
const R = (mot: string, txt: string, demo?: string | null, ann?: string[]): Round => ({ mot, txt, ...(demo ? { demo } : {}), ...(ann ? { ann } : {}) })

/**
 * Le programme : une seule nouveauté par séance, travaillée en 6 situations d'une minute
 * (sur place, avant et arrière, sur le côté, avec une défense, à l'annonce, enchaînée), puis en shadow à thème.
 * Au niveau 6, plus de geste nouveau : une intention, face à un adversaire précis.
 * À faire relire par un coach.
 */
const PROGRAMME: Seance[] = [
  /* ---------- Niveau 1 : bouger et toucher ---------- */
  {
    id: 1, name: '', short: 'Pas et jab', sub: 'Les pas et ton premier jab', focus: ['jab', 'pas', 'garde'],
    pourquoi: 'Bouger sans perdre l’équilibre, et toucher dès le premier jour.',
    goal: 'tu avances, tu recules et tu jabes sans que ta main droite quitte ta joue.',
    points: ['Pour avancer, le pied avant part. Pour reculer, le pied arrière part', 'Le jab va tout droit et revient à la joue, le bras jamais tendu à fond'],
    prepa: [R('Genoux souples, épaules relâchées', 'Passe ton poids d’un pied sur l’autre, puis deux petits pas. Recommence.', 'poids+pas'), R('Petits pas, mains hautes', 'Pied gauche devant. Petits pas en avant et en arrière.', 'pas')],
    geste: { t: 'Les pas, puis le jab', coupe: 1, rounds: [
      R('Avance, recule', 'Deux pas en avant, deux pas en arrière. Garde le même écart de pieds.', 'pas'),
      R('Pas à l’annonce', 'Il avance : tu recules. Il recule : tu avances.', 'pas', ['avance', 'recule']),
      R('Bouge, puis mains hautes', 'Bouge bras relâchés. Au signal, remonte les mains d’un seul coup.', 'pas+garde', ['mains']),
      R('Jab sur place', 'Tout droit, puis retour à la joue. Main droite collée à la joue.', 'jab'),
      R('Un pas, un jab', 'Avance avec le jab, puis recule d’un pas. Recommence ailleurs.', 'jabav'),
      R('Jab à l’annonce', 'Bouge tout le temps. Au signal, un jab, puis repars.', 'jab+pas', ['jab', 'avance', 'recule']),
    ] },
    suite: { t: 'Changer de rythme', g: 'jabav', rounds: [
      R('Trois pas, un jab', 'Trois petits pas, puis le jab part tout de suite.', 'pas+jab'),
      R('Pas lents, jab vif', 'Bouge lentement, puis le jab part d’un coup.', 'pas+jab'),
      R('Jab, puis recule', 'Touche, puis le pied arrière recule tout de suite.', 'jabsors'),
    ] },
    shadow: { t: 'Shadow : toucher et repartir', cue: 'Jamais deux jabs au même endroit', rounds: [
      R('Bouge, jab, bouge', 'Imagine quelqu’un devant toi. Un jab, puis change de place.'),
      R('Suis ses mouvements', 'Il avance : tu recules. Il recule : tu avances. Jab quand tu l’entends.', null, ['avance', 'recule', 'jab']),
      R('Mains hautes en bougeant', 'Même jeu, et au signal, vérifie que tes mains sont remontées.', null, ['jab', 'mains', 'recule']),
      R('Libre et relâché', 'Libre : des pas, des jabs, à ton idée. Souffle sur chaque jab.'),
    ] },
  },
  {
    id: 2, name: '', short: 'Parade', sub: 'Pas de côté et parade', focus: ['parry', 'lateral'],
    pourquoi: 'Ta première défense : dévier son jab, puis ne plus être en face.',
    goal: 'à chaque « Son jab ! », ta main droite dévie d’une petite tape et revient à la joue.',
    points: ['Pour aller à gauche, le pied gauche part. À droite, c’est le pied droit', 'La parade est une petite tape de la main droite, juste devant ton visage'],
    prepa: [R('Petits pas, tous les sens', 'Avant, arrière, puis un pas de côté. Mains hautes.', 'pas+lateral'), R('Un jab, trois pas', 'Jab léger, sans forcer. La main droite reste à la joue.', 'jab+pas')],
    geste: { t: 'Pas de côté, puis parade', coupe: 1, rounds: [
      R('Deux pas, change de côté', 'Face au même mur. Les pieds ne se croisent jamais.', 'lateral'),
      R('Côté à l’annonce', 'À gauche ou à droite : un pas, puis reviens en garde.', 'lateral', ['gauche', 'droite', 'stop']),
      R('Petite tape, main revient', 'Sur place : dévie son jab de la main droite, reviens à la joue.', 'parry'),
      R('Parade, puis ton jab', 'Dévie, puis réponds aussitôt de la main gauche.', 'parade1'),
      R('Parade à l’annonce', 'Bouge. Son jab arrive : dévie, puis réponds.', 'parade1', ['sonjab', 'avance', 'recule']),
      R('Parade, jab, côté', 'Réponds, puis fais un pas de côté : tu n’es plus en face.', 'par1cote'),
    ] },
    suite: { t: 'Le carré', g: 'carre', rounds: [
      R('Un carré au sol', 'Deux pas en avant, à droite, en arrière, à gauche.'),
      R('Le carré, autre sens', 'Même carré dans l’autre sens, toujours face au même mur.'),
      R('Un jab par coin', 'À chaque coin : un jab, puis tu repars.', 'carre+jab'),
    ] },
    shadow: { t: 'Shadow : dévier et répondre', cue: 'Une défense, une réponse, un pas', rounds: [
      R('Tourne autour de lui', 'Deux pas de côté, un jab, puis deux pas de l’autre côté.'),
      R('Son jab arrive', 'Il jabe : dévie et réponds. Sinon, tourne autour de lui.', null, ['sonjab', 'gauche', 'droite']),
      R('Attaque et défends', 'Il avance ou il jabe : réagis tout de suite.', null, ['sonjab', 'avance', 'jab']),
      R('Libre et relâché', 'Libre : jabs, parades et pas de côté, à ton idée.'),
    ] },
  },
  {
    id: 3, name: '', short: 'Double jab', sub: 'Avancer avec le jab', focus: ['djab', 'jabav'],
    pourquoi: 'Entrer à distance sans te découvrir, puis ressortir.',
    goal: 'tu avances sur deux jabs avec le même écart de pieds, et tu ressors.',
    points: ['Le pied avant et le poing partent ensemble, le pied arrière suit', 'Double jab : le premier est court, le second va au bout'],
    prepa: [R('Un pas, un jab', 'Tout doux : le pied avant et le poing partent ensemble.', 'jabav'), R('Parade, jab, côté', 'Une parade, un jab, un pas de côté. Sans forcer.', 'par1cote')],
    geste: { t: 'Entrer avec le jab', coupe: 1, rounds: [
      R('Petit pas, jab', 'Le pied arrière revient vite : même écart qu’au départ.', 'jabav'),
      R('Jab, puis ressors', 'Entre avec le jab, ressors d’un pas en arrière.', 'jabav'),
      R('Un court, un complet', 'Sur place : premier jab à mi-distance, le second va au bout.', 'djab'),
      R('Double jab en avançant', 'Un petit pas à chaque jab. Main droite à la joue.', 'djabav'),
      R('Un ou deux jabs', 'Écoute : entre avec un jab, ou avec deux. Puis recule.', 'jabav+djabav', ['entre', 'djab']),
      R('Double jab, puis côté', 'Deux jabs pour entrer, un pas de côté pour sortir.', 'djabcote'),
    ] },
    suite: { t: 'Parade, double jab', g: 'djab', rounds: [
      R('Parade, double jab', 'Dévie son jab, réponds par deux.', 'par11'),
      R('Un lent, deux rapides', 'Un jab lent, puis deux jabs rapides. Bouge entre les séries.', 'jab+djab'),
      R('Parade à l’annonce', 'Son jab arrive : dévie. Sinon, attaque au double jab.', 'parade1+djab', ['sonjab', 'djab']),
    ] },
    shadow: { t: 'Shadow : entrer et ressortir', cue: 'Tu entres avec un jab, tu ressors toujours', rounds: [
      R('Mesure ta distance', 'Des jabs courts pour mesurer, un jab complet pour toucher.'),
      R('Entre et ressors', 'Il ne bouge pas : entre avec un ou deux jabs, puis ressors.', null, ['entre', 'djab']),
      R('Il répond', 'Après ton attaque, il répond : dévie ou recule.', null, ['djab', 'sonjab', 'avance']),
      R('Libre et relâché', 'Libre : entre, touche, ressors, à ton rythme.'),
    ] },
  },
  /* ---------- Niveau 2 : les directs ---------- */
  {
    id: 5, name: '', short: 'Direct', sub: 'Le direct arrière', focus: ['direct'],
    pourquoi: 'Ton coup le plus fort à distance : il part du sol, pas du bras.',
    goal: 'ton talon arrière tourne à chaque direct et ta main gauche reste à la joue.',
    points: ['Le talon arrière tourne, puis la hanche, puis le bras', 'La main gauche reste à la joue, et le bras n’est jamais tendu à fond'],
    prepa: [R('Pas et jabs légers', 'Avance, recule, et un jab de temps en temps.', 'pas+jab'), R('Le talon arrière tourne', 'Sans frapper : tourne le pied arrière, la hanche suit, puis un pas.', 'direct+pas')],
    geste: { t: 'Le direct', coupe: 2, rounds: [
      R('Sur place, lentement', 'Talon, hanche, puis bras. Reviens en garde après chaque coup.', 'direct'),
      R('Un pas, un direct', 'Pose d’abord le pied avant, puis le direct part.', 'directav'),
      R('Recule, puis direct', 'Un pas en arrière, tu te poses, et le direct part.', 'recdir'),
      R('Parade, puis direct', 'Dévie son jab : la même main repart en direct.', 'parade2'),
      R('Direct à l’annonce', 'Un jab ou un direct, un seul coup, puis bouge.', 'jab+direct', ['jab', 'direct', 'recule']),
      R('Jab, un pas, direct', 'Le jab mesure, tu te rapproches d’un pas, le direct touche.', 'jabpas2'),
    ] },
    suite: { t: 'Parade, direct', g: 'parade2', rounds: [
      R('Dévie, pause, frappe', 'Lentement : la parade, une seconde de pause, le direct.'),
      R('En un seul temps', 'La même main dévie et frappe, sans pause.'),
      R('Parade à l’annonce', 'Son jab arrive : dévie et réponds du direct. Bouge entre deux.', null, ['sonjab2', 'avance', 'recule']),
    ] },
    shadow: { t: 'Shadow : placer ton direct', cue: 'Le direct quand il est à portée', rounds: [
      R('Cherche ta distance', 'Des jabs pour mesurer, un direct quand il est à portée.'),
      R('Il avance, tu frappes', 'Il avance : un pas en arrière, puis réponds. Suis les annonces.', null, ['avance', 'direct', 'jab']),
      R('Défends, puis direct', 'Il jabe : dévie, puis réponds du direct.', null, ['sonjab2', 'direct', 'recule']),
      R('Libre et relâché', 'Libre : jabs, directs et déplacements, à ton idée.'),
    ] },
  },
  {
    id: 6, name: '', short: '1-2', sub: 'Le 1-2 : jab, direct', focus: ['undeux'],
    pourquoi: 'L’enchaînement que tu utiliseras toute ta vie de boxeur.',
    goal: 'le direct part pendant que le jab revient, et tes deux mains reviennent à la joue.',
    points: ['Le direct part pendant que le jab revient', 'Après le 2, les deux mains reviennent à la joue'],
    prepa: [R('Jab, un pas, direct', 'Des coups séparés, légers, en te déplaçant.', 'jabpas2'), R('Les épaules tournent', 'Tourne le buste à droite, à gauche, puis deux pas. Bras relâchés.', 'buste+pas')],
    geste: { t: 'Le 1-2', coupe: 1, rounds: [
      R('Un, deux, lentement', 'Sur place. Le direct part pendant que le jab revient.', 'undeux'),
      R('1-2 relâché', 'Épaules basses. Souffle sur chaque coup.', 'undeux'),
      R('Entre avec le 1-2', 'Un petit pas avec le jab, puis le direct part.', 'undeuxav'),
      R('Parade, puis 1-2', 'Dévie son jab, puis réponds par deux coups.', 'par12'),
      R('1-2 à l’annonce', 'Un jab ou un 1-2, puis change de place.', 'jab+undeux', ['jab', 'undeux', 'recule']),
      R('1-2, puis côté', 'Frappe, un pas de côté, et recommence ailleurs.', 'c12cote'),
    ] },
    suite: { t: 'Le 1-1-2', g: 'c112', rounds: [
      R('Deux jabs, un direct', 'Lentement : deux petits pas avec les jabs, puis le direct.'),
      R('En rythme', 'Deux petits pas avec les jabs, sans pause, le direct arrive derrière.'),
      R('Deux ou trois coups', 'À l’annonce : 1-2 ou 1-1-2, puis change de place.', 'undeux+c112', ['undeux', 'c112']),
    ] },
    shadow: { t: 'Shadow : le jab ouvre la porte', cue: 'Pas de direct sans jab avant', rounds: [
      R('Le jab d’abord', 'Des jabs pour mesurer, puis un 1-2 quand tu es à distance.'),
      R('Il recule, tu entres', 'Il recule : avance. Au signal, place ton 1-2.', null, ['recule', 'undeux', 'jab']),
      R('Défends, puis 1-2', 'Il jabe : dévie, puis réponds par ton 1-2.', null, ['sonjab12', 'undeux', 'avance']),
      R('Libre et relâché', 'Libre : un ou deux coups à la fois, puis tu bouges.'),
    ] },
  },
  {
    id: 13, name: '', short: '1-2, sortie', sub: 'Frapper, puis sortir', focus: ['c12pas'],
    pourquoi: 'Juste après ton 1-2, tu es à portée de ses coups : il faut partir.',
    goal: 'tu ne restes jamais en face après un 1-2, et tes mains sont revenues avant le pas.',
    points: ['Les mains reviennent d’abord, le pas vient ensuite', 'Pour reculer, le pied arrière part en premier'],
    prepa: [R('1-2 léger en bougeant', 'Des 1-2 tout doux, en te déplaçant.', 'undeux+pas'), R('Arrière, puis côté', 'Deux petits pas en arrière, un pas de côté. Mains hautes.', 'reccote')],
    geste: { t: '1-2, puis sortie', coupe: 1, rounds: [
      R('1-2, mains, pas arrière', 'Lentement : les mains reviennent, puis tu recules d’un pas.', 'c12pas'),
      R('Sans temps mort', 'Le pied arrière recule dès que le direct est revenu.', 'c12pas'),
      R('1-2, un pas de côté', 'Même 1-2, puis sors à gauche ou à droite.', 'c12cote'),
      R('Sors, puis défends', 'Il te suit avec un jab : dévie-le juste après ta sortie.', 'c12pas+parry'),
      R('Sortie à l’annonce', 'Après ton 1-2, la voix te dit par où sortir.', 'c12pas+c12cote', ['c12pas', 'c12cote']),
      R('Sors, puis reviens', '1-2, sors, et rentre aussitôt avec un jab.', 'c12pas+jabav'),
    ] },
    suite: { t: 'Le 1-2-1', g: 'c121', rounds: [
      R('Le dernier jab couvre', 'Lentement : 1-2, puis un jab en reculant.'),
      R('En rythme', 'Le dernier jab part avec le pas en arrière.'),
      R('Deux ou trois coups', '1-2 puis sortie, ou 1-2-1 : change à chaque fois.', 'c12pas+c121'),
    ] },
    shadow: { t: 'Shadow : ne pas rester en face', cue: 'Chaque attaque finit par une sortie', rounds: [
      R('Frappe, sors, respire', 'Une attaque, une sortie, deux secondes de déplacement.'),
      R('Il recule, il reste', 'Il recule : avance. Au signal, 1-2 et sortie.', null, ['recule', 'c12pas', 'c12cote']),
      R('Il te suit', 'Après ta sortie, il attaque : dévie ou recule encore.', null, ['c12pas', 'sonjab', 'avance']),
      R('Libre et relâché', 'Libre : tu attaques quand tu veux, mais tu sors toujours.'),
    ] },
  },
  {
    id: 4, name: '', short: 'Pivot', sub: 'Pivot et jab en reculant', focus: ['pivot', 'jabrec'],
    pourquoi: 'Quand il avance sur toi : le freiner, puis tourner hors de son chemin.',
    goal: 'tu pivotes sur la plante du pied avant et tu finis en garde, face à lui.',
    points: ['Tu tournes sur la plante du pied avant, le pied arrière balaie derrière toi', 'En reculant, le pied arrière et le jab partent ensemble'],
    prepa: [R('Pas arrière, jabs légers', 'Recule, avance, et un jab de temps en temps.', 'pas+jab'), R('Petits quarts de tour', 'Sans frapper : tourne un peu sur la plante du pied avant.', 'pivot')],
    geste: { t: 'Pivoter et freiner', coupe: 1, rounds: [
      R('Pivot lent', 'Pied gauche ancré, le pied droit balaie. Finis en garde.', 'pivot'),
      R('Jab, puis pivot', 'Le poing revient d’abord, puis tu pivotes.', 'jabpivot'),
      R('Jab en reculant', 'Le pied arrière recule et le jab part en même temps.', 'jabrec'),
      R('Il fonce sur toi', 'Un jab en reculant, puis pivote hors de son chemin.', 'recpiv'),
      R('Pivot à l’annonce', 'Il avance : jab en reculant. Au signal, pivote.', 'recpiv', ['freine', 'pivot', 'jab']),
      R('1-2, puis pivot', 'Les deux mains reviennent, puis tu tournes.', 'c12piv'),
    ] },
    suite: { t: '1-2, puis pivot', g: 'c12piv', rounds: [
      R('1-2, mains, pivot', 'Lentement, avec une pause avant le pivot.'),
      R('Sans temps mort', 'Le pivot part dès que les mains sont revenues.'),
      R('Pas ou pivot', 'La voix te dit par où sortir.', 'c12pas+c12piv', ['c12pas', 'c12piv']),
    ] },
    shadow: { t: 'Shadow : ne pas te faire enfermer', cue: 'Jamais plus de deux pas en arrière', rounds: [
      R('Deux pas, puis pivot', 'Il te suit : recule de deux pas au plus, puis tourne.'),
      R('Il te presse', 'Freine-le avec ton jab, et tourne dès que tu l’entends.', null, ['freine', 'pivot']),
      R('Reprends le centre', 'Dès que tu as pivoté, c’est toi qui attaques.', null, ['pivot', 'undeux', 'freine']),
      R('Libre et relâché', 'Libre : recule, tourne, et reprends le centre.'),
    ] },
  },
  /* ---------- Niveau 3 : ne pas être touché ---------- */
  {
    id: 9, name: '', short: 'Blocage', sub: 'Bloquer, puis répondre', focus: ['block', 'parry'],
    pourquoi: 'La défense la plus sûre quand tu es surpris, et la réponse qui va avec.',
    goal: 'ton gant est collé à la tempe avant le crochet, et tu réponds juste après.',
    points: ['Le gant se colle à la tempe, coude serré', 'Tu regardes devant toi pendant tout le blocage'],
    prepa: [R('Pas et 1-2 légers', 'Bouge, un 1-2 tout doux de temps en temps.', 'pas+undeux'), R('Un gant, puis l’autre', 'En bougeant, colle un gant à la tempe, puis l’autre.', 'blocdeux+pas')],
    geste: { t: 'Bloquer et répondre', coupe: 1, rounds: [
      R('Gant collé, coude serré', 'Sur place : un côté, puis l’autre. Regarde devant toi.', 'blocdeux'),
      R('Bloque, puis bouge', 'Encaisse sur le gant, puis change de place.', 'block+lateral'),
      R('Bloque, puis jab', 'La réponse part dès que le coup est passé.', 'bloc1'),
      R('Bloque, puis 1-2', 'Même départ, avec deux coups en réponse.', 'bloc12'),
      R('Son crochet, son jab', 'Son crochet : bloque. Son jab : dévie. Puis réponds.', 'bloc1+parade1', ['sonjab', 'soncrochet']),
      R('1-2, bloque, jab', 'Attaque, bloque ce qui revient, et réponds encore.', 'c12bloc'),
    ] },
    suite: { t: 'Défendre en reculant', g: 'parry', rounds: [
      R('Parade, un pas arrière', 'Dévie, recule d’un pas, puis reviens avec un jab.', 'parry+pas+jabav'),
      R('Blocage, un pas arrière', 'Bloque, recule d’un pas, puis reviens avec un 1-2.', 'block+pas+undeuxav'),
      R('Choisis la bonne défense', 'Écoute son coup, défends, et ne reste pas en face.', 'parade1+bloc1+pas', ['sonjab', 'soncrochet', 'avance']),
    ] },
    shadow: { t: 'Shadow : défendre et répondre', cue: 'Pas de défense sans réponse', rounds: [
      R('Tes mains reviennent', 'Des 1-2, et les gants aux tempes après chacun.'),
      R('Il attaque', 'Son jab ou son crochet : la bonne défense, puis ta réponse.', null, ['sonjab', 'soncrochet']),
      R('Chacun son tour', 'Tu attaques, puis tu défends ce qui revient.', null, ['undeux', 'soncrochet', 'sonjab']),
      R('Libre et relâché', 'Libre : une défense après chacune de tes attaques.'),
    ] },
  },
  {
    id: 10, name: '', short: 'Esquives', sub: 'Les deux esquives', focus: ['esquive'],
    pourquoi: 'Faire passer son coup à côté, et garder tes deux mains libres.',
    goal: 'tes genoux fléchissent, ton regard reste devant et tu ne perds pas l’équilibre.',
    points: ['Les épaules tournent et les genoux fléchissent, le dos reste droit', 'La tête sort juste assez, le regard reste devant'],
    prepa: [R('Genoux souples', 'Petits pas, genoux fléchis : la tête reste à la même hauteur.', 'pas'), R('1-2, puis bouge', 'Des 1-2 légers, jamais deux au même endroit.', 'undeux+pas')],
    geste: { t: 'Les esquives', coupe: 2, rounds: [
      R('À droite, lentement', 'Contre son jab : épaules vers la droite, genoux fléchis.', 'esqd'),
      R('À gauche, lentement', 'Contre son direct : épaules vers la gauche, genoux fléchis.', 'esqg'),
      R('Bouge entre deux esquives', 'Une esquive à droite, deux pas, une à gauche, deux pas.', 'esqd+esqg+pas'),
      R('Esquive, puis direct', 'À droite, puis ton direct part de là.', 'contre2'),
      R('Esquive à l’annonce', 'Son jab : à droite. Son direct : à gauche.', 'esquive', ['sonjabe', 'sondirect']),
      R('1-2, esquive, sors', 'Attaque, esquive ce qui revient, puis change de place.', 'c12esq+lateral'),
    ] },
    suite: { t: 'Esquive à droite, direct', g: 'contre2', rounds: [
      R('Esquive, pause, direct', 'Lentement, avec une seconde de pause en bas.'),
      R('En un seul temps', 'Le direct part dès que son coup est passé.'),
      R('Réponds à l’annonce', 'Son jab : esquive et direct. Bouge entre deux.', null, ['esqd', 'avance', 'recule']),
    ] },
    shadow: { t: 'Shadow : une cible qui bouge', cue: 'Ta tête ne reste jamais au même endroit', rounds: [
      R('La tête bouge aussi', 'Un jab, une petite esquive, un pas. En continu.'),
      R('Il attaque', 'Son jab ou son direct : esquive du bon côté.', null, ['sonjabe', 'sondirect']),
      R('Attaque, puis esquive', 'Place ton 1-2, puis esquive ce qui revient.', null, ['undeux', 'sonjabe', 'sondirect']),
      R('Libre et relâché', 'Libre : esquive avant ou après chaque attaque.'),
    ] },
  },
  {
    id: 14, name: '', short: 'Au corps', sub: 'Les directs au corps', focus: ['jabcorps'],
    pourquoi: 'Le corps est une grande cible, et ses mains descendent pour le couvrir.',
    goal: 'tu descends avec les genoux, dos droit, et tu remontes aussitôt en garde.',
    points: ['Ce sont les genoux qui descendent, le dos reste droit', 'La main qui ne frappe pas reste à la joue'],
    prepa: [R('1-2 léger en bougeant', 'Des 1-2 tout doux, jamais au même endroit.', 'undeux+pas'), R('Descends, remonte', 'En garde : fléchis les genoux, remonte, fais un pas.', 'flexion+pas')],
    geste: { t: 'Toucher au corps', coupe: 1, rounds: [
      R('Descends, jab, remonte', 'Lentement : l’épaule arrive à hauteur de la cible.', 'jabcorps'),
      R('Un pas, jab au corps', 'Le pied avance pendant que les genoux fléchissent.', 'jabcorpsav'),
      R('Corps, puis tête', 'Un jab au corps, puis un jab au visage.', 'jabct'),
      R('Parade, jab au corps', 'Dévie son jab, un petit pas, et ton jab touche en bas.', 'par1c'),
      R('En haut, en bas', 'Écoute : jab au visage, ou jab au corps.', 'jab+jabcorps', ['jab', 'corps', 'recule']),
      R('Jab, direct au corps', 'Le jab en haut l’occupe, le direct touche en bas. Puis sors.', 'c12corps'),
    ] },
    suite: { t: 'Changer de hauteur', g: 'jabcorps', rounds: [
      R('En bas, puis 1-2', 'Un jab au corps, puis un 1-2 au visage.', 'cb12'),
      R('1-2, puis en bas', 'Un 1-2 au visage, les genoux descendent, un jab au corps.', 'c12b1'),
      R('Hauteur à l’annonce', 'Écoute, frappe à la bonne hauteur, change de place.', 'jabcorps+undeux', ['corps', 'undeux', 'avance']),
    ] },
    shadow: { t: 'Shadow : en haut, en bas', cue: 'Change de hauteur, puis sors', rounds: [
      R('Un sur trois en bas', 'Deux attaques au visage, une au corps.'),
      R('Il lève sa garde', 'Au signal, passe en dessous. Puis tu remontes et tu sors.', null, ['corps', 'jab', 'undeux']),
      R('Il répond', 'Après ton coup au corps, défends-toi tout de suite.', null, ['corps', 'sonjab', 'soncrochet']),
      R('Libre et relâché', 'Libre : visage, corps, sortie, à ton idée.'),
    ] },
  },
  {
    id: 7, name: '', short: 'Révision', sub: 'Tout mettre ensemble', focus: ['undeux', 'c12pas', 'esquive'],
    pourquoi: 'Rien de nouveau : tu relies ce que tu sais déjà.',
    goal: 'ton 1-2 reste propre même quand tu bouges, que tu défends et que tu fatigues.',
    points: ['Les deux mains reviennent à la joue après chaque attaque', 'Une attaque, une défense, une sortie'],
    prepa: [R('Pas dans tous les sens', 'Avant, arrière, côté, pivot. Mains hautes.', 'pas+lateral+pivot'), R('Tes coups, au ralenti', 'Jab, direct, 1-2 : lentement, sans forcer.', 'jab+direct+undeux')],
    geste: { t: 'Tes bases, sans t’arrêter', coupe: 3, rounds: [
      R('1-2, puis sors', 'Pas arrière, pas de côté ou pivot : change à chaque fois.', 'c12pas+c12cote+c12piv'),
      R('Parade ou blocage', 'Écoute son coup, défends, réponds par un 1-2.', 'par12+bloc12', ['sonjab', 'soncrochet']),
      R('Esquive, puis réponds', 'Son jab ou son direct : esquive, puis un coup.', 'contre2+esqg', ['sonjabe', 'sondirect']),
      R('Il fonce sur toi', 'Jab en reculant, pivot, puis reprends le centre.', 'recpiv', ['freine', 'pivot']),
      R('En haut, en bas', 'Visage ou corps, à l’annonce, puis change de place.', 'jabcorps+undeux+jab', ['corps', 'undeux', 'jab']),
      R('Attaque, défends, sors', 'Un 1-2, une défense au choix, une sortie. En continu.', 'c12esq+lateral'),
    ] },
    suite: { t: 'Avec un peu de fatigue', g: 'undeux', rounds: [
      R('1-2 toutes les secondes', 'Des 1-2 légers et réguliers, sans t’arrêter.'),
      R('Dix vifs, dix calmes', 'Dix secondes rapides, dix secondes tranquilles.'),
      R('Propre malgré la fatigue', 'Ralentis : chaque main revient à la joue.'),
    ] },
    shadow: { t: 'Shadow : une intention par round', cue: 'Choisis une idée, et tiens-la', rounds: [
      R('Seulement le jab', 'Tout le round avec la main gauche : mesurer, gêner, entrer.'),
      R('Il attaque en premier', 'Défends, réponds, sors.', null, ['sonjab', 'soncrochet', 'sondirect']),
      R('Tu mènes', 'C’est toi qui attaques. Une sortie à chaque fois.', null, ['undeux', 'corps', 'entre', 'recule']),
      R('Libre et relâché', 'Libre : boxe comme tu aimerais boxer.'),
    ] },
  },
  /* ---------- Niveau 4 : de près ---------- */
  {
    id: 11, name: '', short: 'Crochet', sub: 'Le crochet avant', focus: ['hook3'],
    pourquoi: 'Un coup court, qui passe sur le côté de sa garde.',
    goal: 'ton pied et ta hanche tournent avec le crochet, et ta main droite reste à la joue.',
    points: ['Le pied avant et la hanche tournent, le bras suit', 'Coude à hauteur du poing, trajet court'],
    prepa: [R('1-2 léger en bougeant', 'Des 1-2 tout doux, jamais au même endroit.', 'undeux+pas'), R('Pied et hanche tournent', 'Le même départ, sans frapper : pied avant et hanche ensemble.', 'hook3')],
    geste: { t: 'Le crochet', coupe: 2, rounds: [
      R('Sur place, lentement', 'Pied, hanche, bras. Le poing s’arrête en face de toi.', 'hook3'),
      R('Un pas, un crochet', 'Entre d’un petit pas, pose-toi, puis le crochet part.', 'hookav'),
      R('Crochet, puis sors', 'La main revient à la joue, puis tu pivotes dans le même sens.', 'c3piv'),
      R('Bloque, puis crochet', 'Son crochet : bloque. Le tien part juste après.', 'bloc3'),
      R('Crochet à l’annonce', 'Jab de loin, crochet de près.', 'jab+hook3', ['jab', 'crochet', 'recule']),
      R('Jab, puis crochet', 'La même main : un petit pas avec le jab, le crochet sur le côté.', 'c13'),
    ] },
    suite: { t: 'Esquive à gauche, crochet', g: 'contre3', rounds: [
      R('Esquive, pause, crochet', 'Lentement, avec une seconde de pause en bas.'),
      R('En un seul temps', 'La hanche repart et emmène le crochet.'),
      R('Réponds à l’annonce', 'Esquive à gauche, puis ton crochet. Bouge entre deux.', null, ['esqg3', 'avance', 'recule']),
    ] },
    shadow: { t: 'Shadow : de loin, de près', cue: 'Jab de loin, crochet de près', rounds: [
      R('Trouve la bonne distance', 'Jab pour approcher, crochet quand il est tout près.'),
      R('Entre au jab', 'Écoute : jab, crochet, ou sors.', null, ['jab', 'crochet', 'sors']),
      R('Il attaque de près', 'Bloque, puis réponds avec ton crochet.', null, ['soncrochet3', 'crochet', 'sors']),
      R('Libre et relâché', 'Libre : change de distance sans arrêt.'),
    ] },
  },
  {
    id: 12, name: '', short: '1-2-3', sub: 'Le 1-2-3', focus: ['c123'],
    pourquoi: 'Trois coups qui se lancent l’un l’autre, puis tu disparais.',
    goal: 'tu finis tes 1-2-3 en équilibre, les deux mains à la joue, et tu sors.',
    points: ['Le direct tourne la hanche, le crochet la ramène', 'Après le 3, les deux mains reviennent, puis tu sors'],
    prepa: [R('1-2, puis bouge', 'Des 1-2 légers, une sortie à chaque fois.', 'c12pas'), R('La hanche va et vient', 'Direct, crochet, direct, au ralenti : c’est la hanche qui lance.', 'c232')],
    geste: { t: 'Trois coups', coupe: 1, rounds: [
      R('Un, deux, trois, lentement', 'Une demi-seconde entre chaque coup. Reste en équilibre.', 'c123'),
      R('1-2-3 relâché', 'Épaules basses, souffle à chaque coup.', 'c123'),
      R('Entre avec le 1-2-3', 'Un petit pas avec le jab, puis les deux autres.', 'c123av'),
      R('Bloque, puis 1-2-3', 'Défends d’abord, réponds par trois coups.', 'bloc123'),
      R('Deux ou trois coups', 'À l’annonce : 1-2 ou 1-2-3, puis change de place.', 'c12pas+c123', ['c12pas', 'c123']),
      R('1-2-3, puis sors', 'Pas de côté ou pivot dès que les mains sont revenues.', 'c123+lateral+pivot'),
    ] },
    suite: { t: 'Finir par une défense', g: 'c123', rounds: [
      R('1-2-3, puis bloque', 'Attends-toi à une réponse : gants aux tempes.', 'c123b'),
      R('1-2-3, puis esquive', 'Finis par une petite esquive, puis sors.', 'c123+esqd'),
      R('Il répond, ou pas', 'Attaque, et défends quand la voix annonce son coup.', 'c123+block+esqd', ['c123', 'soncrochet', 'sonjabe']),
    ] },
    shadow: { t: 'Shadow : deux ou trois coups', cue: 'Trois coups au plus, puis une sortie', rounds: [
      R('Varie le nombre', 'Un coup, deux coups ou trois. Jamais toujours pareil.'),
      R('Il ne bouge pas', 'Entre au jab, place ton 1-2-3, sors.', null, ['entre', 'c123', 'sors']),
      R('Il recule, il répond', 'Avance s’il recule, défends s’il répond.', null, ['c123', 'recule', 'soncrochet']),
      R('Libre et relâché', 'Libre : une sortie après chaque enchaînement.'),
    ] },
  },
  {
    id: 15, name: '', short: 'Rouler', sub: 'Passer sous le crochet', focus: ['roll'],
    pourquoi: 'La défense contre le crochet : passer dessous et ressortir déjà prêt à frapper.',
    goal: 'ta tête dessine un U avec les genoux, regard devant, et tu peux frapper en remontant.',
    points: ['Les genoux descendent, la tête dessine un U', 'Le regard reste devant, jamais vers le sol'],
    prepa: [R('Descends, remonte', 'Petites flexions en garde, un pas entre chaque.', 'flexion+pas'), R('Esquives légères', 'Une à droite, une à gauche, sans forcer.', 'esqd+esqg')],
    geste: { t: 'Passer dessous', coupe: 1, rounds: [
      R('Un U, lentement', 'Sur place : descends, passe de l’autre côté, remonte.', 'roll'),
      R('Dans les deux sens', 'De gauche à droite, puis de droite à gauche.', 'rolldeux'),
      R('Un pas en passant', 'Fais un petit pas de côté pendant que tu passes dessous.', 'rollpas'),
      R('Dessous, crochet, direct', 'Tu remontes sur la jambe avant : le crochet part, le direct suit.', 'roll32'),
      R('Dessous ou parade', 'Son crochet : dessous. Son jab : dévie.', 'roll+parry', ['soncrochetd', 'sonjab']),
      R('1-2-3, puis dessous', 'Attaque, passe sous sa réponse, puis sors.', 'c123r'),
    ] },
    suite: { t: 'Rouler, 3, 2', g: 'roll32', rounds: [
      R('Un U, pause, 3, 2', 'Lentement : une seconde de pause avant le crochet.'),
      R('La remontée lance', 'Sans pause : tu remontes et le crochet part.'),
      R('3, 2, puis sors', 'Ajoute une sortie après le direct.', 'roll32+lateral'),
    ] },
    shadow: { t: 'Shadow : à courte distance', cue: 'Dessous, réponds, sors', rounds: [
      R('Entre, passe, sors', 'Entre au jab, passe sous un crochet imaginaire, sors.'),
      R('Son crochet arrive', 'Passe dessous, réponds, puis change de place.', null, ['soncrochetd', 'c123', 'sors']),
      R('Il mélange', 'Son jab ou son crochet : la bonne défense, puis ta réponse.', null, ['soncrochetd', 'sonjab', 'avance']),
      R('Libre et relâché', 'Libre : passe dessous au moins une fois par attaque.'),
    ] },
  },
  {
    id: 16, name: '', short: 'Uppercuts', sub: 'Les uppercuts', focus: ['upper6', 'upper5'],
    pourquoi: 'Le coup qui monte entre ses gants quand il se penche ou se couvre.',
    goal: 'le coup part des jambes, et ta main ne descend pas avant de frapper.',
    points: ['Les genoux fléchissent un peu, puis poussent', 'La main ne descend pas avant de partir'],
    prepa: [R('1-2 et crochets légers', 'Tout doux, en changeant de place.', 'c123+pas'), R('Fléchis, puis pousse', 'Le même départ, sans frapper : fléchis, la hanche pousse.', 'upper6')],
    geste: { t: 'Les coups qui montent', coupe: 2, rounds: [
      R('Main droite, lentement', 'Fléchis, la hanche pousse, le poing monte devant toi.', 'upper6'),
      R('Main gauche, lentement', 'Même départ, de l’autre côté. L’autre main à la joue.', 'upper5'),
      R('Un pas, un uppercut', 'Entre au jab : l’uppercut ne se lance que de près.', 'c16'),
      R('Bloque, puis uppercut', 'Encaisse sur le gant, puis réponds par en dessous.', 'bloc5'),
      R('Uppercut à l’annonce', 'Jab de loin, uppercut de près.', 'jab+upper6', ['jab', 'uppercut', 'recule']),
      R('Uppercut, puis crochet', 'Main droite qui monte, puis crochet avant. Et tu sors.', 'c63'),
    ] },
    suite: { t: 'Dessous, puis uppercut', g: 'upper6', rounds: [
      R('Dessous, uppercut droit', 'Passe sous son crochet, un petit pas, et les jambes poussent l’uppercut.', 'roll6'),
      R('Uppercut, crochet, direct', 'Trois coups courts, puis une sortie.', 'c632'),
      R('Mélange tout de près', 'Crochets et uppercuts à l’annonce, puis sors.', 'hook3+upper6', ['crochet', 'uppercut', 'sors']),
    ] },
    shadow: { t: 'Shadow : entrer, frapper court', cue: 'De près : court, puis tu sors', rounds: [
      R('Jab, uppercut, sortie', 'Le jab te rapproche, l’uppercut touche, tu ressors.'),
      R('Il se couvre', 'Monte entre ses gants, ou passe sur le côté.', null, ['uppercut', 'crochet', 'sors']),
      R('Il répond de près', 'Bloque ou passe dessous, puis réponds.', null, ['soncrochetd', 'uppercut', 'c123']),
      R('Libre et relâché', 'Libre : change de coup et de hauteur.'),
    ] },
  },
  /* ---------- Niveau 5 : répondre ---------- */
  {
    id: 101, name: '', short: 'Feinte', sub: 'Feinte, retrait et riposte', focus: ['feinte2', 'retrait'],
    pourquoi: 'Le faire réagir, puis frapper là où il s’est ouvert.',
    goal: 'ta feinte ressemble à ton vrai jab, et ton direct part juste derrière.',
    points: ['La feinte : l’épaule et le pied partent, le bras s’arrête à mi-chemin', 'Le retrait : le poids passe derrière, puis le direct revient'],
    prepa: [R('Jabs et faux jabs', 'Un vrai, un faux, en te déplaçant. Tout doux.', 'jab+feinte2'), R('Poids devant, poids derrière', 'Passe ton poids sur la jambe arrière, reviens, puis change de place.', 'poids+pas')],
    geste: { t: 'Faire réagir, puis frapper', coupe: 1, rounds: [
      R('Feinte, pause, direct', 'Lentement : l’épaule et le pied font croire au jab.', 'feinte2'),
      R('Un vrai, un faux', 'Deux vrais jabs, puis la feinte et le direct.', 'jab+feinte2'),
      R('Retrait, puis direct', 'Son jab tombe court : ton poids revient avec le direct.', 'retrait2'),
      R('Esquive, puis riposte', 'À droite : ton direct. À gauche : ton crochet.', 'contre2+contre3'),
      R('Riposte à l’annonce', 'La bonne défense, puis ta réponse aussitôt.', 'retrait2+roll+feinte2', ['sonjabr', 'soncrochetd', 'feinte']),
      R('Feinte, puis 1-2', 'Montre un jab, marque un temps, puis le vrai 1-2 part d’un coup.', 'feinte12'),
    ] },
    suite: { t: 'Tes trois ripostes', g: 'contre2', rounds: [
      R('Esquive droite, direct', 'Contre son jab, en un seul temps.', 'contre2'),
      R('Esquive gauche, crochet', 'Contre son direct, en un seul temps.', 'contre3'),
      R('Choisis la bonne', 'Écoute et réponds, puis change de place.', 'contre2+contre3', ['esqd', 'esqg3', 'sors']),
    ] },
    shadow: { t: 'Shadow : répondre', cue: 'Il attaque, tu réponds aussitôt', rounds: [
      R('Tends-lui un piège', 'Montre un jab, regarde sa réaction, frappe ailleurs.'),
      R('Il attaque en premier', 'Une défense, une réponse, une sortie.', null, ['sonjabr', 'soncrochetd', 'sors']),
      R('Change de rôle', 'Tu mènes, puis tu réponds.', null, ['feinte', 'c123', 'sonjabr', 'corps']),
      R('Libre et relâché', 'Libre : ne frappe jamais deux fois pareil.'),
    ] },
  },
  {
    id: 103, name: '', short: 'Au foie', sub: 'Le crochet au corps', focus: ['body3'],
    pourquoi: 'Le foie est à portée de ton crochet avant : un coup qui coupe le souffle et fait baisser les coudes.',
    goal: 'tes genoux descendent avant le coup, ta main droite reste à la joue, et tu remontes aussitôt.',
    points: ['Les genoux descendent d’abord, puis la hanche tourne', 'La main droite reste à la joue, le regard reste devant'],
    prepa: [R('Descends, remonte, bouge', 'Fléchis un peu, remonte, fais deux pas. Dos droit.', 'flexion+pas'), R('Crochets légers en bougeant', 'Des crochets au visage, tout doux, un pas entre chaque.', 'hook3+pas')],
    geste: { t: 'Le crochet au corps', coupe: 1, rounds: [
      R('Descends, tourne, remonte', 'Lentement : les genoux, la hanche, puis le poing au corps.', 'body3'),
      R('Un pas, puis au corps', 'Entre d’un petit pas, pose-toi, descends et frappe.', 'body3av'),
      R('En bas, puis sors', 'Crochet au corps, remonte en garde, un pas de côté.', 'body3+lateral'),
      R('Bloque, puis au corps', 'Son crochet tombe sur ton gant, un petit pas, le tien part en bas.', 'bloc3c'),
      R('De loin, de près', 'Jab de loin. Au foie quand il est tout près.', 'jab+body3', ['jab', 'foie', 'recule']),
      R('1-2, puis au corps', 'Un petit pas avec le jab. Ses mains montent, le crochet passe dessous.', 'c123corps'),
    ] },
    suite: { t: 'En bas, puis en haut', g: 'body3', rounds: [
      R('Corps, puis tête, lentement', 'Deux crochets de la même main : au corps, puis au visage.', 'c33'),
      R('Les jambes lancent', 'Sans pause : tu remontes, et le second crochet part.', 'c33'),
      R('1-2 ou au foie', 'Écoute, frappe à la bonne hauteur, puis sors.', 'undeux+body3', ['undeux', 'foie', 'sors']),
    ] },
    shadow: { t: 'Shadow : l’ouvrir par le bas', cue: 'Touche en bas, puis remonte en garde', rounds: [
      R('Fais descendre ses coudes', 'Un coup au corps toutes les deux attaques, puis le visage.'),
      R('Ses mains sont hautes', 'Passe sous ses coudes, puis change de place.', null, ['foie', 'undeux', 'sors']),
      R('Il répond', 'Après ton coup au corps, défends-toi tout de suite.', null, ['foie', 'soncrochetd', 'sonjab']),
      R('Libre et relâché', 'Libre : en bas, en haut, jamais deux fois pareil.'),
    ] },
  },
  {
    id: 104, name: '', short: '3-4', sub: 'Le crochet arrière', focus: ['hook4'],
    pourquoi: 'Ton crochet de la main droite : un coup court, de près, quand le premier a ouvert le passage.',
    goal: 'ton talon arrière tourne avec le coup, ta main gauche reste à la joue et tu finis en équilibre.',
    points: ['Le talon arrière et le buste tournent, le bras suit, très court', 'La main gauche est revenue à la joue avant que le crochet parte'],
    prepa: [R('1-2 léger en bougeant', 'Des 1-2 tout doux, une sortie à chaque fois.', 'c12pas'), R('Le talon arrière tourne', 'Le même départ, sans frapper : talon, hanche, épaule droite.', 'hook4')],
    geste: { t: 'Le crochet arrière', coupe: 1, rounds: [
      R('Sur place, lentement', 'Talon, hanche, puis le bras plié. Le poing s’arrête devant toi.', 'hook4'),
      R('Un pas, un crochet', 'Entre d’un petit pas : ce coup ne touche que de près.', 'hook4av'),
      R('3-4, lentement', 'Le crochet avant charge la hanche, le crochet arrière part.', 'c34'),
      R('Dessous, puis crochet arrière', 'Passe sous son crochet avant : tu ressors à droite, déjà chargé.', 'roll4'),
      R('Jab ou 3-4', 'Jab de loin, 3-4 de près, puis bouge.', 'jab+c34', ['jab', 'c34', 'recule']),
      R('3-4, puis sors', 'Deux crochets courts, les mains reviennent, un pas de côté.', 'c34+lateral'),
    ] },
    suite: { t: 'Enchaîner de près', g: 'hook4', rounds: [
      R('1-2-3-4, lentement', 'Un petit pas avec le jab, puis une demi-seconde entre chaque coup.', 'c1234'),
      R('Uppercut avant, crochet arrière', 'La gauche monte entre ses gants, la droite passe sur le côté.', 'c54'),
      R('De loin, de près', '1-2 de loin, 3-4 de près. Puis sors.', 'undeux+c34', ['undeux', 'c34', 'sors']),
    ] },
    shadow: { t: 'Shadow : rester court', cue: 'Deux coups courts, puis une sortie', rounds: [
      R('Rapproche-toi au jab', 'Jab pour entrer, un ou deux crochets, un pas pour sortir.'),
      R('Il se couvre', 'Passe sur les côtés ou monte au milieu. Puis sors.', null, ['c34', 'uppercut', 'sors']),
      R('Il répond de près', 'Défends-toi, puis tes deux crochets.', null, ['soncrochetd', 'c34', 'sonjab']),
      R('Libre et relâché', 'Libre : de loin, puis de près, sans rester collé.'),
    ] },
  },
  {
    id: 105, name: '', short: 'Dedans', sub: 'L’esquive intérieure', focus: ['slipin'],
    pourquoi: 'Passer entre ses bras pour répondre de tout près. Plus risqué que l’autre esquive, donc tu réponds aussitôt.',
    goal: 'sur son jab, ta tête sort à gauche, ta main droite reste à la joue et ton crochet part aussitôt.',
    points: ['La tête passe à gauche de son jab, juste assez, genoux fléchis', 'La main droite reste à la joue : son direct peut suivre'],
    prepa: [R('Esquives légères', 'Une à droite, une à gauche, un pas entre chaque.', 'esqd+esqg+pas'), R('Crochets légers', 'Crochet avant tout doux : c’est la hanche qui tourne.', 'hook3')],
    geste: { t: 'Passer entre ses bras', coupe: 1, rounds: [
      R('À gauche, lentement', 'Contre son jab : épaules vers la gauche, main droite à la joue.', 'slipin'),
      R('Un pas, une esquive', 'Avance d’un petit pas en même temps que l’esquive.', 'intav'),
      R('Esquive, puis crochet', 'Un petit pas, la hanche est chargée : ton crochet part de là.', 'int3'),
      R('Esquive, puis au corps', 'Même esquive, même petit pas, mais ton crochet touche en bas.', 'int3c'),
      R('Esquive à l’annonce', 'Son jab : esquive et crochet. Son crochet : bloque.', 'int3+block', ['sonjabi', 'soncrochet', 'recule']),
      R('Jab, esquive, crochet', 'Tu jabes, il jabe aussi : esquive, réponds, puis sors.', 'jabint3'),
    ] },
    suite: { t: 'Dehors ou dedans', g: 'slipin', rounds: [
      R('Une fois dehors', 'Contre son jab : à droite, puis ton direct.', 'contre2'),
      R('Une fois dedans', 'Contre son jab : à gauche, puis ton crochet.', 'int3'),
      R('Le côté à l’annonce', 'À droite : ton direct. À gauche : ton crochet. Puis bouge.', 'contre2+int3', ['esqd', 'esqg3', 'recule']),
    ] },
    shadow: { t: 'Shadow : entrer sur son jab', cue: 'Esquive, touche, ressors', rounds: [
      R('Attire son jab', 'Reste à sa portée, esquive son jab, réponds, ressors.'),
      R('Il jabe beaucoup', 'Son jab : passe dedans. Sinon, c’est toi qui jabes.', null, ['sonjabi', 'jab', 'sors']),
      R('Il mélange', 'Son jab ou son crochet : la bonne défense, puis ta réponse.', null, ['sonjabi', 'soncrochetd', 'sors']),
      R('Libre et relâché', 'Libre : entre derrière ton jab, ou sur le sien.'),
    ] },
  },
  {
    id: 106, name: '', short: 'Épaule', sub: 'La touche épaule', focus: ['shoulder'],
    pourquoi: 'Son direct glisse sur ton épaule, et le tien part pendant que son bras est encore loin.',
    goal: 'ton épaule monte, ton menton reste caché et ton direct part dès que son coup a glissé.',
    points: ['L’épaule gauche monte au menton, le buste tourne vers la droite', 'La main droite reste à la joue : l’épaule n’arrête pas son crochet'],
    prepa: [R('1-2 léger en bougeant', 'Des 1-2 tout doux, jamais au même endroit.', 'undeux+pas'), R('Poids devant, poids derrière', 'Passe ton poids sur la jambe arrière, reviens, puis change de place.', 'poids+pas')],
    geste: { t: 'Laisser glisser', coupe: 1, rounds: [
      R('Tourne l’épaule, lentement', 'Poids derrière, épaule gauche haute, menton caché.', 'shoulder'),
      R('Un pas, puis l’épaule', 'Bouge, pose-toi, laisse glisser son direct.', 'pas+shoulder'),
      R('L’épaule, puis direct', 'Ton buste revient et lance le direct, d’un seul mouvement.', 'epaule2'),
      R('Parade, puis l’épaule', 'Il fait 1-2 : dévie son jab, laisse glisser son direct.', 'parepaule'),
      R('L’épaule à l’annonce', 'Son direct : l’épaule. Son crochet : bloque.', 'shoulder+block', ['sondirecte', 'soncrochet', 'avance']),
      R('1-2, l’épaule, direct', 'Attaque, laisse glisser sa réponse, frappe encore.', 'c12epaule2'),
    ] },
    suite: { t: 'Après l’épaule', g: 'shoulder', rounds: [
      R('L’épaule, direct, crochet', 'Le direct charge la hanche, ton crochet avant suit.', 'epaule23'),
      R('L’épaule, direct, pivot', 'Frappe, puis tourne : tu n’es plus en face.', 'epaule2+pivot'),
      R('Choisis ta défense', 'Son direct, son jab ou son crochet : une défense, une réponse.', 'epaule2+parade2+bloc3', ['sondirecte', 'sonjab2', 'soncrochet3']),
    ] },
    shadow: { t: 'Shadow : répondre au direct', cue: 'Son direct glisse, le tien part', rounds: [
      R('Laisse-le venir', 'Reste à sa portée, laisse glisser, réponds, ressors.'),
      R('Il cherche son direct', 'L’épaule, ou un pas en arrière. Sinon, c’est toi qui attaques.', null, ['sondirecte', 'avance', 'undeux']),
      R('Il mélange ses coups', 'Une attaque, une défense, une réponse. Puis change de place.', null, ['sondirecte', 'sonjab2', 'soncrochet3']),
      R('Libre et relâché', 'Libre : une attaque, une défense, et tu varies.'),
    ] },
  },
  /* ---------- Niveau 6 : boxer. Aucun geste nouveau : une intention, face à un adversaire précis ---------- */
  {
    id: 201, name: '', short: 'Il avance', sub: 'Contre celui qui avance', intention: 'Arrêter celui qui avance', focus: ['jabrec', 'pivot'],
    pourquoi: 'Reculer tout droit, c’est finir dans les cordes. Tu le freines, puis tu tournes.',
    goal: 'il avance tout le round et tu ne fais jamais plus de deux pas en arrière de suite.',
    points: ['Deux pas en arrière au plus, puis un pas de côté ou un pivot', 'Ton jab part pendant que tu recules'],
    prepa: [R('Recule, puis tourne', 'Deux petits pas en arrière, un pivot. Mains hautes.', 'recpivot'), R('Jab léger en reculant', 'Le pied arrière et le jab partent ensemble.', 'jabrec')],
    geste: { t: 'Le freiner, puis tourner', coupe: 1, rounds: [
      R('Jab en reculant, pivot', 'Un jab pour le freiner, un pivot pour ne plus être en face.', 'recpiv'),
      R('Deux pas, puis côté', 'Jamais trois pas en arrière : au deuxième, sors de côté.', 'reccote'),
      R('Arrête-le net', 'Il avance : pose-toi, place un 1-2, puis tourne.', 'c12piv'),
      R('Bloque, réponds, tourne', 'Il est déjà là : gants aux tempes, un crochet, un pivot.', 'bloc3piv'),
      R('Il fonce sur toi', 'Écoute : freine-le, frappe ou tourne.', 'recpiv', ['freine', 'undeux', 'pivot']),
      R('Reprends le centre', 'Après chaque pivot, c’est toi qui avances au jab.', 'pivot+jabav'),
    ] },
    suite: { t: 'Frapper, puis tourner', g: 'c12piv', rounds: [
      R('1-2, puis pivot', 'Les mains reviennent d’abord, puis tu tournes.', 'c12piv'),
      R('Crochet, puis pivot', 'Le crochet avant te lance déjà dans le sens du pivot.', 'c3piv'),
      R('Frappe, tourne, recommence', 'À l’annonce, sans jamais rester en face.', 'c12piv+jabrec+hook3', ['c12piv', 'freine', 'crochet']),
    ] },
    shadow: { t: 'Shadow : il avance sans arrêt', cue: 'Freine, tourne, reprends le centre', rounds: [
      R('Garde-le à distance', 'Des jabs en reculant, un pivot avant d’être coincé.'),
      R('Il presse', 'Freine-le ou tourne, puis réponds.', null, ['freine', 'pivot', 'undeux']),
      R('Il frappe en avançant', 'Défends-toi, touche, puis tourne.', null, ['soncrochet3', 'sonjab2', 'pivot']),
      R('Libre et relâché', 'Libre : il avance toujours, c’est toi qui choisis où aller.'),
    ] },
  },
  {
    id: 202, name: '', short: 'Plus grand', sub: 'Contre un plus grand', intention: 'Toucher un plus grand que toi', focus: ['djab', 'jabcorps'],
    pourquoi: 'De loin, c’est lui qui touche. Tu entres vite, tu frappes, tu ressors.',
    goal: 'tu entres derrière ton jab ou après une esquive, et tu ne t’arrêtes jamais à mi-distance.',
    points: ['Hors de portée ou tout près, jamais entre les deux', 'Tu entres derrière un jab, et ta tête bouge'],
    prepa: [R('Dedans, dehors', 'Un petit pas pour entrer, un pour ressortir. Mains hautes.', 'pas'), R('Jab et petite esquive', 'Un jab léger, une petite esquive, un pas.', 'jab+esqd+pas')],
    geste: { t: 'Franchir la distance', coupe: 1, rounds: [
      R('Double jab pour entrer', 'Le premier jab l’occupe, le second te fait entrer.', 'djabav'),
      R('1-1-2, puis sors', 'Deux jabs, un direct, et tu ressors d’un pas.', 'c112'),
      R('Esquive, puis entre', 'Son long jab passe à côté : avance avec ton direct.', 'contre2av'),
      R('Touche-le au corps', 'Un jab en haut, puis descends et frappe au corps.', 'c12corps'),
      R('Entre à l’annonce', 'Entre au double jab, esquive s’il jabe, avance s’il recule.', 'djabav+esqd', ['djab', 'esqd', 'recule']),
      R('De près, puis dehors', 'Entre au jab, deux coups courts, et ressors aussitôt.', 'jabav+c34'),
    ] },
    suite: { t: 'En bas, puis en haut', g: 'jabcorps', rounds: [
      R('Jab au corps, direct', 'Le jab fait descendre ses mains, le direct touche en haut.', 'jabc2'),
      R('Direct au corps, crochet', 'Le direct en bas, puis ton crochet avant au visage.', 'c23corps'),
      R('Hauteur à l’annonce', 'En haut, en bas, puis sors.', 'jabcorps+undeux', ['corps', 'undeux', 'sors']),
    ] },
    shadow: { t: 'Shadow : il est plus grand', cue: 'Dehors ou tout près, jamais entre les deux', rounds: [
      R('Choisis ton moment', 'Tourne hors de sa portée, entre quand tu le décides.'),
      R('Il te tient au jab', 'Dévie et réponds, ou entre avant lui.', null, ['sonjab2', 'entre', 'recule']),
      R('Tu es entré', 'De près : court, au corps, puis ressors.', null, ['corps', 'crochet', 'sors']),
      R('Libre et relâché', 'Libre : change ta façon d’entrer à chaque fois.'),
    ] },
  },
  {
    id: 203, name: '', short: 'Rythme', sub: 'Changer de rythme', intention: 'Changer de rythme', focus: ['feinte2', 'c1632'],
    pourquoi: 'Toujours à la même vitesse, il te lit. Tu changes d’un coup, et il est en retard.',
    goal: 'la différence est nette entre tes passages calmes et tes accélérations, et tes épaules restent basses.',
    points: ['Longtemps calme, vif très peu : trois coups, puis tu redescends', 'Les épaules restent basses quand tu accélères'],
    prepa: [R('Calme, puis un peu vif', 'Des pas et des jabs : dix secondes calmes, trois plus vives.', 'pas+jab'), R('Jabs et faux jabs', 'Un vrai, un faux, en te déplaçant. Tout doux.', 'jab+feinte2')],
    geste: { t: 'Calme, vif, surprise', coupe: 1, rounds: [
      R('Un lent, deux vifs', 'Un jab lent, puis deux jabs rapides. Bouge entre les séries.', 'jab+djab'),
      R('Jab, attends, direct', 'Une petite pause après le jab : le direct part quand il se relâche.', 'jabatt'),
      R('Feinte, puis accélère', 'Montre le jab, attends, puis ton 1-2 part d’un coup.', 'feinte12'),
      R('1-2-3, deux vitesses', 'Un 1-2-3 tranquille, puis le même en vitesse.', 'c123'),
      R('Vitesse à l’annonce', '« Vite » : trois coups rapides. « Calme » : des petits pas.', 'c123+pas', ['vite', 'calme', 'feinte']),
      R('1-6-3-2, sans forcer', 'Jab et petit pas, uppercut arrière, crochet, direct. Puis plus vite.', 'c1632'),
    ] },
    suite: { t: 'Le 1-6-3-2', g: 'c1632', rounds: [
      R('Un coup à la fois', 'Un petit pas avec le jab, puis une demi-seconde entre chaque coup.', 'c1632'),
      R('Deux lents, deux vifs', 'Jab et petit pas, uppercut : tranquilles. Crochet et direct : rapides.', 'c1632'),
      R('1-6-3-2, puis sors', 'Les mains reviennent, puis un pivot ou un pas de côté.', 'c1632+lateral+pivot'),
    ] },
    shadow: { t: 'Shadow : changer de vitesse', cue: 'Calme, vif, puis calme', rounds: [
      R('Endors-le', 'Un jab tranquille, toujours pareil. Puis accélère d’un coup.'),
      R('Accélère, redescends', 'Trois coups rapides, ou des petits pas.', null, ['vite', 'calme', 'undeux']),
      R('Il veut accélérer', 'Il attaque : défends, réponds, puis ralentis tout.', null, ['sonjab2', 'soncrochetd', 'calme']),
      R('Libre et relâché', 'Libre : jamais plus de dix secondes à la même vitesse.'),
    ] },
  },
  {
    id: 204, name: '', short: 'Cordes', sub: 'Dos aux cordes', intention: 'Sortir des cordes', focus: ['block', 'pivot'],
    pourquoi: 'Coincé, tu te protèges, tu réponds et tu tournes : c’est lui qui se retrouve à ta place.',
    goal: 'tu ne restes jamais plus de trois secondes dos au mur, et tu sors sur le côté, mains hautes.',
    points: ['Protège-toi, réponds court, puis tourne', 'Tu sors sur le côté, jamais droit sur lui'],
    prepa: [R('Repère ton mur', 'Un mur à deux pas derrière toi : ce sont tes cordes. Bouge devant.', 'lateral'), R('Pivots tranquilles', 'Deux petits pas en arrière, un pivot, mains hautes.', 'recpivot')],
    geste: { t: 'Sortir du coin', coupe: 1, rounds: [
      R('Recule, pivote, sors', 'Recule vers ton mur sans le toucher, pivote : tu es sorti.', 'recpivot'),
      R('Sors de côté', 'Près de ton mur : deux pas de côté, puis reprends le centre.', 'lateral'),
      R('Bloque, puis pivote', 'Gants aux tempes, coudes serrés, puis tourne.', 'blocpiv'),
      R('Dessous, puis dehors', 'Passe sous son crochet et continue du même côté.', 'rollpas'),
      R('Coincé à l’annonce', 'Défends-toi, réponds, ou pivote. Ne reste pas là.', 'bloc3+parade2+pivot', ['soncrochet3', 'sonjab2', 'pivot']),
      R('Réponds court, sors', 'Un crochet, un direct, puis un pivot.', 'c32piv'),
    ] },
    suite: { t: 'L’enfermer à ton tour', g: 'lateral', rounds: [
      R('Coupe-lui la route', 'Il part sur un côté : un pas du même côté, reste en face.', 'lateral'),
      R('Avance derrière ton jab', 'Des petits pas et des jabs, sans te précipiter.', 'jabav'),
      R('C’est lui, le coincé', 'Frappe en haut, en bas, puis change d’angle.', 'jabcorps+undeux', ['corps', 'undeux', 'sors']),
    ] },
    shadow: { t: 'Shadow : ne reste pas coincé', cue: 'Protège, réponds, tourne', rounds: [
      R('Au mur, puis au centre', 'Recule vers ton mur, sors, reprends le centre. Recommence.'),
      R('Il t’enferme', 'Défends-toi, puis tourne pour sortir.', null, ['soncrochetd', 'sonjab', 'pivot']),
      R('Échangez vos places', 'Sors en pivotant, puis c’est toi qui attaques.', null, ['pivot', 'undeux', 'corps']),
      R('Libre et relâché', 'Libre : choisis où tu boxes, au centre ou près du mur.'),
    ] },
  },
]

/** Les 6 niveaux, tous ouverts : l'app en conseille un, tu choisis. À faire relire par un coach. */
export const LEVELS: Level[] = [
  { id: 1, name: 'Bouger et toucher', sub: 'Les pas, le jab, la parade', seances: [1, 2, 3], gestes: ['garde', 'pas', 'lateral', 'carre', 'jab', 'jabav', 'djab', 'parry'], passage: 'tu bouges dans tous les sens sans croiser les pieds, et ta main droite reste à la joue quand tu jabes.' },
  { id: 2, name: 'Les directs', sub: 'Direct, 1-2, et sortir', seances: [5, 6, 13, 4], gestes: ['direct', 'undeux', 'c112', 'c12pas', 'c121', 'parade2', 'pivot', 'jabrec', 'jabpivot', 'c12piv'], passage: 'tu places un 1-2 et tu n’es plus en face juste après, pendant tout un round.' },
  { id: 3, name: 'Ne pas être touché', sub: 'Blocage, esquives, corps', seances: [9, 10, 14, 7], gestes: ['block', 'esquive', 'jabcorps'], passage: 'quand la voix annonce un coup, ta défense part sans réfléchir et tu réponds.' },
  { id: 4, name: 'De près', sub: 'Crochet, 1-2-3, uppercuts', seances: [11, 12, 15, 16], gestes: ['hook3', 'c123', 'roll', 'roll32', 'upper5', 'upper6'], passage: 'tu entres, tu places trois coups et tu ressors en équilibre.' },
  { id: 5, name: 'Répondre', sub: 'Feinter, éviter, riposter', seances: [101, 103, 104, 105, 106], gestes: ['feinte2', 'retrait', 'contre2', 'contre3', 'body3', 'hook4', 'slipin', 'shoulder'], passage: 'chacune de tes défenses est suivie d’une réponse, même quand tu es surpris.' },
  { id: 6, name: 'Boxer', sub: 'Une situation de combat par séance', seances: [201, 202, 203, 204], gestes: ['c1632'], passage: 'C’est ton coach qui valide ce niveau, face à un partenaire.' },
]
export const niveauDe = (id: number): Level => LEVELS.find(l => l.seances.includes(id)) ?? LEVELS[0]

/** Le programme, dans l'ordre des niveaux. Les numéros internes ne changent jamais : ta progression y est attachée. */
export const SEANCES: Seance[] = LEVELS.flatMap(l => l.seances.flatMap((id, k) => PROGRAMME.filter(s => s.id === id).map(s => ({ ...s, name: `Niveau ${l.id}, séance ${k + 1}` }))))

/** Séances retirées du programme : leur nom reste lisible dans le carnet */
export const RETIREES: Record<number, string> = { 8: 'Bilan du niveau', 102: 'Entrer, toucher, sortir' }

/** Enchaînements montrés au niveau 6 : pas un geste nouveau, seulement des gestes déjà travaillés, mis bout à bout */
export const ENCHAINE: Record<string, string[]> = {
  jabc2: ['jabcorps', 'direct'], c23corps: ['c12corps', 'hook3'], recpiv: ['jabrec', 'pivot'], c3piv: ['hook3', 'pivot'],
  bloc3: ['block', 'hook3'], djabav: ['djab'], contre2av: ['contre2'], jabatt: ['jab', 'direct'], feinte12: ['feinte2', 'undeux'], esqd: ['esquive'],
  recpivot: ['pas', 'pivot'], reccote: ['pas', 'lateral'], bloc3piv: ['bloc3', 'pivot'], blocpiv: ['block', 'pivot'], rollpas: ['roll'], c32piv: ['roll32', 'pivot'], c12corps: ['jab', 'jabcorps', 'direct'], c34: ['hook3', 'hook4'],
}

/** Les vidéos d'un round : une clé, ou plusieurs séparées par « + », montrées l'une après l'autre */
export const demosDe = (r: Round): string[] => r.demo?.split('+') ?? []

/** Tous les gestes qu'une séance fait travailler */
export const gestesDe = (s: Seance): string[] =>
  [...new Set([...s.focus, ...[...s.geste.rounds, ...s.suite.rounds].flatMap(demosDe), s.suite.g])]

export const SPARRING_OBJECTIFS = [
  'Sortir en angle après chaque attaque',
  "Ne toucher qu'avec le jab, en travaillant l'entrée",
  'Ne jamais reculer en ligne droite plus de 2 pas',
  'Doubler le jab avant chaque attaque',
  'Garder le regard, même en bloquant',
]
