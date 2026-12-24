import type { Level, Round, Seance } from './types'

/** Une minute : [mot à l'effort, consigne, démonstration, annonces] */
const R = (mot: string, txt: string, demo?: string | null, ann?: string[]): Round => ({ mot, txt, ...(demo ? { demo } : {}), ...(ann ? { ann } : {}) })

/**
 * Le programme : une seule nouveauté par séance, travaillée en 6 situations d'une minute
 * (sur place, avant et arrière, sur le côté, avec une défense, à l'annonce, enchaînée), puis en shadow à thème.
 * À faire relire par un coach.
 */
const PROGRAMME: Seance[] = [
  /* ---------- Niveau 1 : bouger et toucher ---------- */
  {
    id: 1, name: '', short: 'Pas et jab', sub: 'Les pas et ton premier jab', focus: ['jab', 'pas', 'garde'],
    pourquoi: 'Bouger sans perdre l’équilibre, et toucher dès le premier jour.',
    goal: 'tu avances, tu recules et tu jabes sans que ta main droite quitte ta joue.',
    points: ['Pour avancer, le pied avant part. Pour reculer, le pied arrière part', 'Le jab va tout droit et revient à la joue, le bras jamais tendu à fond'],
    prepa: [R('Genoux souples, épaules relâchées', 'En garde, passe ton poids d’un pied sur l’autre, sans sauter.', 'garde'), R('Petits pas, mains hautes', 'Pied gauche devant. Petits pas en avant et en arrière.', 'pas')],
    geste: { t: 'Les pas, puis le jab', coupe: 1, rounds: [
      R('Avance, recule', 'Deux pas en avant, deux pas en arrière. Garde le même écart de pieds.', 'pas'),
      R('Pas à l’annonce', 'Il avance : tu recules. Il recule : tu avances.', 'pas', ['avance', 'recule']),
      R('Bouge, puis mains hautes', 'Bouge bras relâchés. Au signal, remonte les mains d’un seul coup.', 'garde', ['mains']),
      R('Jab sur place', 'Tout droit, puis retour à la joue. Main droite collée à la joue.', 'jab'),
      R('Un pas, un jab', 'Avance avec le jab, puis recule d’un pas. Recommence ailleurs.', 'jabav'),
      R('Jab à l’annonce', 'Bouge tout le temps. Au signal, un jab, puis repars.', 'jab', ['jab', 'avance', 'recule']),
    ] },
    suite: { t: 'Changer de rythme', g: 'jabav', rounds: [
      R('Trois pas, un jab', 'Compte tes pas dans ta tête : un, deux, trois, jab.'),
      R('Pas lents, jab vif', 'Bouge lentement, puis le jab part d’un coup.', 'jab'),
      R('Jab, puis recule', 'Touche, puis le pied arrière recule tout de suite.', 'jab'),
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
    prepa: [R('Petits pas, tous les sens', 'Avant, arrière, puis un pas de côté. Mains hautes.', 'lateral'), R('Un jab, trois pas', 'Jab léger, sans forcer. La main droite reste à la joue.', 'jab')],
    geste: { t: 'Pas de côté, puis parade', coupe: 1, rounds: [
      R('Deux pas, change de côté', 'Face au même mur. Les pieds ne se croisent jamais.', 'lateral'),
      R('Côté à l’annonce', 'À gauche ou à droite : un pas, puis reviens en garde.', 'lateral', ['gauche', 'droite', 'stop']),
      R('Petite tape, main revient', 'Sur place : dévie son jab de la main droite, reviens à la joue.', 'parry'),
      R('Parade, puis ton jab', 'Dévie, puis réponds aussitôt de la main gauche.', 'parry'),
      R('Parade à l’annonce', 'Bouge. Son jab arrive : dévie, puis réponds.', 'parry', ['sonjab', 'avance', 'recule']),
      R('Parade, jab, côté', 'Réponds, puis fais un pas de côté : tu n’es plus en face.', 'parry'),
    ] },
    suite: { t: 'Le carré', g: 'carre', rounds: [
      R('Un carré au sol', 'Deux pas en avant, à droite, en arrière, à gauche.'),
      R('Le carré, autre sens', 'Même carré dans l’autre sens, toujours face au même mur.'),
      R('Un jab par coin', 'À chaque coin : un jab, puis tu repars.'),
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
    prepa: [R('Un pas, un jab', 'Tout doux : le pied avant et le poing partent ensemble.', 'jabav'), R('Côté, parade, jab', 'Un pas de côté, une parade, un jab. Sans forcer.', 'parry')],
    geste: { t: 'Entrer avec le jab', coupe: 1, rounds: [
      R('Petit pas, jab', 'Le pied arrière revient vite : même écart qu’au départ.', 'jabav'),
      R('Jab, puis ressors', 'Entre avec le jab, ressors d’un pas en arrière.', 'jabav'),
      R('Un court, un complet', 'Sur place : premier jab à mi-distance, le second va au bout.', 'djab'),
      R('Double jab en avançant', 'Un petit pas à chaque jab. Main droite à la joue.', 'djab'),
      R('Un ou deux jabs', 'Écoute : entre avec un jab, ou avec deux. Puis recule.', 'djab', ['entre', 'djab']),
      R('Double jab, puis côté', 'Deux jabs pour entrer, un pas de côté pour sortir.', 'djab'),
    ] },
    suite: { t: 'Parade, double jab', g: 'djab', rounds: [
      R('Parade, double jab', 'Dévie son jab, réponds par deux.', 'parry'),
      R('Un lent, deux rapides', 'Un jab lent, puis deux jabs rapides. Bouge entre les séries.'),
      R('Parade à l’annonce', 'Son jab arrive : dévie. Sinon, attaque au double jab.', null, ['sonjab', 'djab']),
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
    prepa: [R('Pas et jabs légers', 'Avance, recule, et un jab de temps en temps.', 'jab'), R('Le talon arrière tourne', 'Sans frapper : tourne le pied arrière, la hanche suit.', 'direct')],
    geste: { t: 'Le direct', coupe: 2, rounds: [
      R('Sur place, lentement', 'Talon, hanche, puis bras. Reviens en garde après chaque coup.', 'direct'),
      R('Un pas, un direct', 'Pose d’abord le pied avant, puis le direct part.', 'direct'),
      R('Recule, puis direct', 'Un pas en arrière, tu te poses, et le direct part.', 'direct'),
      R('Parade, puis direct', 'Dévie son jab : la même main repart en direct.', 'parade2'),
      R('Direct à l’annonce', 'Un jab ou un direct, un seul coup, puis bouge.', 'direct', ['jab', 'direct', 'recule']),
      R('Jab, un pas, direct', 'Le jab mesure, le direct touche. Pas encore collés.', 'direct'),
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
    prepa: [R('Jab, un pas, direct', 'Des coups séparés, légers, en te déplaçant.', 'direct'), R('Les épaules tournent', 'En garde, tourne le buste à droite, puis à gauche. Bras relâchés.', 'garde')],
    geste: { t: 'Le 1-2', coupe: 1, rounds: [
      R('Un, deux, lentement', 'Sur place. Le direct part pendant que le jab revient.', 'undeux'),
      R('1-2 relâché', 'Épaules basses. Souffle sur chaque coup.', 'undeux'),
      R('Entre avec le 1-2', 'Un petit pas avec le jab, puis le direct part.', 'undeux'),
      R('Parade, puis 1-2', 'Dévie son jab, puis réponds par deux coups.', 'parry'),
      R('1-2 à l’annonce', 'Un jab ou un 1-2, puis change de place.', 'undeux', ['jab', 'undeux', 'recule']),
      R('1-2, puis côté', 'Frappe, un pas de côté, et recommence ailleurs.', 'undeux'),
    ] },
    suite: { t: 'Le 1-1-2', g: 'c112', rounds: [
      R('Deux jabs, un direct', 'Lentement : deux petits pas avec les jabs, puis le direct.'),
      R('En rythme', 'Les deux jabs s’enchaînent, le direct arrive derrière.'),
      R('Deux ou trois coups', 'À l’annonce : 1-2 ou 1-1-2, puis change de place.', null, ['undeux', 'c112']),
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
    prepa: [R('1-2 léger en bougeant', 'Des 1-2 tout doux, en te déplaçant.', 'undeux'), R('Arrière, puis côté', 'Un pas en arrière, un pas de côté. Mains hautes.', 'lateral')],
    geste: { t: '1-2, puis sortie', coupe: 1, rounds: [
      R('1-2, mains, pas arrière', 'Lentement : les mains reviennent, puis tu recules d’un pas.', 'c12pas'),
      R('Sans temps mort', 'Le pied arrière recule dès que le direct est revenu.', 'c12pas'),
      R('1-2, un pas de côté', 'Même 1-2, puis sors à gauche ou à droite.', 'lateral'),
      R('Sors, puis défends', 'Il te suit avec un jab : dévie-le juste après ta sortie.', 'parry'),
      R('Sortie à l’annonce', 'Après ton 1-2, la voix te dit par où sortir.', 'c12pas', ['c12pas', 'c12cote']),
      R('Sors, puis reviens', '1-2, sors, et rentre aussitôt avec un jab.', 'c12pas'),
    ] },
    suite: { t: 'Le 1-2-1', g: 'c121', rounds: [
      R('Le dernier jab couvre', 'Lentement : 1-2, puis un jab en reculant.'),
      R('En rythme', 'Le dernier jab part avec le pas en arrière.'),
      R('Deux ou trois coups', '1-2 puis sortie, ou 1-2-1 : change à chaque fois.'),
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
    prepa: [R('Pas arrière, jabs légers', 'Recule, avance, et un jab de temps en temps.', 'jab'), R('Petits quarts de tour', 'Sans frapper : tourne un peu sur la plante du pied avant.', 'pivot')],
    geste: { t: 'Pivoter et freiner', coupe: 1, rounds: [
      R('Pivot lent', 'Pied gauche ancré, le pied droit balaie. Finis en garde.', 'pivot'),
      R('Jab, puis pivot', 'Le poing revient d’abord, puis tu pivotes.', 'jabpivot'),
      R('Jab en reculant', 'Le pied arrière recule et le jab part en même temps.', 'jabrec'),
      R('Il fonce sur toi', 'Un jab en reculant, puis pivote hors de son chemin.', 'jabrec'),
      R('Pivot à l’annonce', 'Il avance : jab en reculant. Au signal, pivote.', 'pivot', ['freine', 'pivot', 'jab']),
      R('1-2, puis pivot', 'Les deux mains reviennent, puis tu tournes.', 'c12piv'),
    ] },
    suite: { t: '1-2, puis pivot', g: 'c12piv', rounds: [
      R('1-2, mains, pivot', 'Lentement, avec une pause avant le pivot.'),
      R('Sans temps mort', 'Le pivot part dès que les mains sont revenues.'),
      R('Pas ou pivot', 'La voix te dit par où sortir.', null, ['c12pas', 'c12piv']),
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
    prepa: [R('Pas et 1-2 légers', 'Bouge, un 1-2 tout doux de temps en temps.', 'undeux'), R('Un gant, puis l’autre', 'En bougeant, colle un gant à la tempe, puis l’autre.', 'block')],
    geste: { t: 'Bloquer et répondre', coupe: 1, rounds: [
      R('Gant collé, coude serré', 'Sur place : un côté, puis l’autre. Regarde devant toi.', 'block'),
      R('Bloque, puis bouge', 'Encaisse sur le gant, puis change de place.', 'block'),
      R('Bloque, puis jab', 'La réponse part dès que le coup est passé.', 'block'),
      R('Bloque, puis 1-2', 'Même départ, avec deux coups en réponse.', 'block'),
      R('Crochet ou jab', 'Son crochet : bloque. Son jab : dévie. Puis réponds.', 'block', ['sonjab', 'soncrochet']),
      R('1-2, bloque, jab', 'Attaque, bloque ce qui revient, et réponds encore.', 'block'),
    ] },
    suite: { t: 'Défendre en reculant', g: 'parry', rounds: [
      R('Parade, un pas arrière', 'Dévie, recule d’un pas, puis reviens avec un jab.'),
      R('Blocage, un pas arrière', 'Bloque, recule d’un pas, puis reviens avec un 1-2.', 'block'),
      R('Choisis la bonne défense', 'Écoute son coup, défends, et ne reste pas en face.', null, ['sonjab', 'soncrochet', 'avance']),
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
    prepa: [R('Genoux souples', 'Bouge en fléchissant un peu les genoux à chaque pas.', 'pas'), R('1-2, puis bouge', 'Des 1-2 légers, jamais deux au même endroit.', 'undeux')],
    geste: { t: 'Les esquives', coupe: 2, rounds: [
      R('À droite, lentement', 'Contre son jab : épaules vers la droite, genoux fléchis.', 'esqd'),
      R('À gauche, lentement', 'Contre son direct : épaules vers la gauche, genoux fléchis.', 'esqg'),
      R('Un pas, une esquive', 'Bouge, esquive à droite, bouge, esquive à gauche.', 'esquive'),
      R('Esquive, puis direct', 'À droite, puis ton direct part de là.', 'contre2'),
      R('Esquive à l’annonce', 'Son jab : à droite. Son direct : à gauche.', 'esquive', ['sonjabe', 'sondirect']),
      R('1-2, esquive, sors', 'Attaque, esquive ce qui revient, puis change de place.', 'esquive'),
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
    prepa: [R('1-2 léger en bougeant', 'Des 1-2 tout doux, jamais au même endroit.', 'undeux'), R('Descends, remonte', 'En garde : fléchis les genoux, remonte, fais un pas.', 'jabcorps')],
    geste: { t: 'Toucher au corps', coupe: 1, rounds: [
      R('Descends, jab, remonte', 'Lentement : l’épaule arrive à hauteur de la cible.', 'jabcorps'),
      R('Un pas, jab au corps', 'Le pied avance pendant que les genoux fléchissent.', 'jabcorps'),
      R('Corps, puis tête', 'Un jab au corps, puis un jab au visage.', 'jabcorps'),
      R('Parade, jab au corps', 'Dévie son jab, puis réponds en bas.', 'parry'),
      R('En haut, en bas', 'Écoute : jab au visage, ou jab au corps.', 'jabcorps', ['jab', 'corps', 'recule']),
      R('Jab, direct au corps', 'Le jab en haut l’occupe, le direct touche en bas. Puis sors.', 'jabcorps'),
    ] },
    suite: { t: 'Changer de hauteur', g: 'jabcorps', rounds: [
      R('En bas, puis 1-2', 'Un jab au corps, puis un 1-2 au visage.'),
      R('1-2, puis en bas', 'Un 1-2 au visage, puis un jab au corps en sortant.'),
      R('Hauteur à l’annonce', 'Écoute, frappe à la bonne hauteur, change de place.', null, ['corps', 'undeux', 'avance']),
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
    prepa: [R('Pas dans tous les sens', 'Avant, arrière, côté, pivot. Mains hautes.', 'pas'), R('Tes coups, au ralenti', 'Jab, direct, 1-2 : lentement, sans forcer.', 'undeux')],
    geste: { t: 'Tes bases, sans t’arrêter', coupe: 3, rounds: [
      R('1-2, puis sors', 'Pas arrière, pas de côté ou pivot : change à chaque fois.', 'c12pas'),
      R('Parade ou blocage', 'Écoute son coup, défends, réponds par un 1-2.', 'parry', ['sonjab', 'soncrochet']),
      R('Esquive, puis réponds', 'Son jab ou son direct : esquive, puis un coup.', 'esquive', ['sonjabe', 'sondirect']),
      R('Il fonce sur toi', 'Jab en reculant, pivot, puis reprends le centre.', 'jabrec', ['freine', 'pivot']),
      R('En haut, en bas', 'Visage ou corps, à l’annonce, puis change de place.', 'jabcorps', ['corps', 'undeux', 'jab']),
      R('Attaque, défends, sors', 'Un 1-2, une défense au choix, une sortie. En continu.', 'undeux'),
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
    prepa: [R('1-2 léger en bougeant', 'Des 1-2 tout doux, jamais au même endroit.', 'undeux'), R('Pied et hanche tournent', 'Sans frapper : tourne le pied avant et la hanche ensemble.', 'hook3')],
    geste: { t: 'Le crochet', coupe: 2, rounds: [
      R('Sur place, lentement', 'Pied, hanche, bras. Le poing s’arrête en face de toi.', 'hook3'),
      R('Un pas, un crochet', 'Entre d’un petit pas, pose-toi, puis le crochet part.', 'hook3'),
      R('Crochet, puis sors', 'La main revient à la joue, puis un pas ou un pivot.', 'hook3'),
      R('Bloque, puis crochet', 'Son crochet : bloque. Le tien part juste après.', 'block'),
      R('Crochet à l’annonce', 'Jab de loin, crochet de près.', 'hook3', ['jab', 'crochet', 'recule']),
      R('Jab, puis crochet', 'La même main : le jab l’occupe, le crochet passe sur le côté.', 'hook3'),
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
    prepa: [R('1-2, puis bouge', 'Des 1-2 légers, une sortie à chaque fois.', 'c12pas'), R('La hanche va et vient', 'Direct au ralenti, crochet au ralenti, sans bouger les pieds.', 'hook3')],
    geste: { t: 'Trois coups', coupe: 1, rounds: [
      R('Un, deux, trois, lentement', 'Une demi-seconde entre chaque coup. Reste en équilibre.', 'c123'),
      R('1-2-3 relâché', 'Épaules basses, souffle à chaque coup.', 'c123'),
      R('Entre avec le 1-2-3', 'Un petit pas avec le jab, puis les deux autres.', 'c123'),
      R('Bloque, puis 1-2-3', 'Défends d’abord, réponds par trois coups.', 'block'),
      R('Deux ou trois coups', 'À l’annonce : 1-2 ou 1-2-3, puis change de place.', 'c123', ['c12pas', 'c123']),
      R('1-2-3, puis sors', 'Pas de côté ou pivot dès que les mains sont revenues.', 'c123'),
    ] },
    suite: { t: 'Finir par une défense', g: 'c123', rounds: [
      R('1-2-3, puis bloque', 'Attends-toi à une réponse : gants aux tempes.', 'block'),
      R('1-2-3, puis esquive', 'Finis par une petite esquive, puis sors.', 'esquive'),
      R('Il répond, ou pas', 'Attaque, et défends quand la voix annonce son coup.', null, ['c123', 'soncrochet', 'sonjabe']),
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
    prepa: [R('Descends, remonte', 'Petites flexions en garde, un pas entre chaque.', 'pas'), R('Esquives légères', 'Une à droite, une à gauche, sans forcer.', 'esquive')],
    geste: { t: 'Passer dessous', coupe: 1, rounds: [
      R('Un U, lentement', 'Sur place : descends, passe de l’autre côté, remonte.', 'roll'),
      R('Dans les deux sens', 'De gauche à droite, puis de droite à gauche.', 'roll'),
      R('Un pas en passant', 'Fais un petit pas de côté pendant que tu passes dessous.', 'roll'),
      R('Dessous, puis crochet', 'Tu remontes sur la jambe avant : ton crochet est prêt.', 'roll32'),
      R('Dessous ou parade', 'Son crochet : dessous. Son jab : dévie.', 'roll', ['soncrochetd', 'sonjab']),
      R('1-2-3, puis dessous', 'Attaque, passe sous sa réponse, puis sors.', 'roll'),
    ] },
    suite: { t: 'Rouler, 3, 2', g: 'roll32', rounds: [
      R('Un U, pause, 3, 2', 'Lentement : une seconde de pause avant le crochet.'),
      R('La remontée lance', 'Sans pause : tu remontes et le crochet part.'),
      R('3, 2, puis sors', 'Ajoute une sortie après le direct.'),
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
    prepa: [R('1-2 et crochets légers', 'Tout doux, en changeant de place.', 'c123'), R('Fléchis, puis pousse', 'Sans frapper : fléchis un peu, la hanche pousse et tourne.', 'upper6')],
    geste: { t: 'Les coups qui montent', coupe: 2, rounds: [
      R('Main droite, lentement', 'Fléchis, la hanche pousse, le poing monte devant toi.', 'upper6'),
      R('Main gauche, lentement', 'Même départ, de l’autre côté. L’autre main à la joue.', 'upper5'),
      R('Un pas, un uppercut', 'Entre au jab : l’uppercut ne se lance que de près.', 'upper6'),
      R('Bloque, puis uppercut', 'Encaisse sur le gant, puis réponds par en dessous.', 'block'),
      R('Uppercut à l’annonce', 'Jab de loin, uppercut de près.', 'upper6', ['jab', 'uppercut', 'recule']),
      R('Uppercut, puis crochet', 'Main droite qui monte, puis crochet avant. Et tu sors.', 'upper6'),
    ] },
    suite: { t: 'Dessous, puis uppercut', g: 'upper6', rounds: [
      R('Dessous, uppercut droit', 'Passe sous son crochet : tes jambes sont déjà fléchies.', 'roll'),
      R('Uppercut, crochet, direct', 'Trois coups courts, puis une sortie.'),
      R('Mélange tout de près', 'Crochets et uppercuts à l’annonce, puis sors.', null, ['crochet', 'uppercut', 'sors']),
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
    prepa: [R('Jabs et faux jabs', 'Un vrai, un faux, en te déplaçant. Tout doux.', 'feinte2'), R('Poids devant, poids derrière', 'En garde, passe ton poids sur la jambe arrière, puis reviens.', 'retrait')],
    geste: { t: 'Faire réagir, puis frapper', coupe: 1, rounds: [
      R('Feinte, pause, direct', 'Lentement : l’épaule et le pied font croire au jab.', 'feinte2'),
      R('Un vrai, un faux', 'Deux vrais jabs, puis la feinte et le direct.', 'feinte2'),
      R('Retrait, puis direct', 'Son jab tombe court : ton poids revient avec le direct.', 'retrait'),
      R('Esquive, puis riposte', 'À droite : ton direct. À gauche : ton crochet.', 'contre2'),
      R('Riposte à l’annonce', 'La bonne défense, puis ta réponse aussitôt.', 'contre2', ['sonjabr', 'soncrochetd', 'feinte']),
      R('Feinte, 1-2, retrait', 'Fais-le réagir, frappe, évite sa réponse.', 'feinte2'),
    ] },
    suite: { t: 'Tes trois ripostes', g: 'contre2', rounds: [
      R('Esquive droite, direct', 'Contre son jab, en un seul temps.', 'contre2'),
      R('Esquive gauche, crochet', 'Contre son direct, en un seul temps.', 'contre3'),
      R('Choisis la bonne', 'Écoute et réponds, puis change de place.', null, ['esqd', 'esqg3', 'sors']),
    ] },
    shadow: { t: 'Shadow : répondre', cue: 'Il attaque, tu réponds aussitôt', rounds: [
      R('Tends-lui un piège', 'Montre un jab, regarde sa réaction, frappe ailleurs.'),
      R('Il attaque en premier', 'Une défense, une réponse, une sortie.', null, ['sonjabr', 'soncrochetd', 'sors']),
      R('Change de rôle', 'Tu mènes, puis tu réponds.', null, ['feinte', 'c123', 'sonjabr', 'corps']),
      R('Libre et relâché', 'Libre : ne frappe jamais deux fois pareil.'),
    ] },
  },
]

/** Les 6 niveaux, tous ouverts : l'app en conseille un, tu choisis. À faire relire par un coach. */
export const LEVELS: Level[] = [
  { id: 1, name: 'Bouger et toucher', sub: 'Les pas, le jab, la parade', seances: [1, 2, 3], gestes: ['garde', 'pas', 'lateral', 'carre', 'jab', 'jabav', 'djab', 'parry'], passage: 'tu bouges dans tous les sens sans croiser les pieds, et ta main droite reste à la joue quand tu jabes.' },
  { id: 2, name: 'Les directs', sub: 'Direct, 1-2, et sortir', seances: [5, 6, 13, 4], gestes: ['direct', 'undeux', 'c112', 'c12pas', 'c121', 'parade2', 'pivot', 'jabrec', 'jabpivot', 'c12piv'], passage: 'tu places un 1-2 et tu n’es plus en face juste après, pendant tout un round.' },
  { id: 3, name: 'Ne pas être touché', sub: 'Blocage, esquives, corps', seances: [9, 10, 14, 7], gestes: ['block', 'esquive', 'jabcorps'], passage: 'quand la voix annonce un coup, ta défense part sans réfléchir et tu réponds.' },
  { id: 4, name: 'De près', sub: 'Crochet, 1-2-3, uppercuts', seances: [11, 12, 15, 16], gestes: ['hook3', 'c123', 'roll', 'roll32', 'upper5', 'upper6'], passage: 'tu entres, tu places trois coups et tu ressors en équilibre.' },
  { id: 5, name: 'Répondre', sub: 'Feinter, éviter, riposter', seances: [101], gestes: ['feinte2', 'retrait', 'contre2', 'contre3'], passage: 'chacune de tes défenses est suivie d’une réponse, même quand tu es surpris.' },
  { id: 6, name: 'Boxer', sub: 'Une intention par round', seances: [], gestes: [], passage: 'C’est ton coach qui valide ce niveau, face à un partenaire.' },
]
export const niveauDe = (id: number): Level => LEVELS.find(l => l.seances.includes(id)) ?? LEVELS[0]

/** Le programme, dans l'ordre des niveaux. Les numéros internes ne changent jamais : ta progression y est attachée. */
export const SEANCES: Seance[] = LEVELS.flatMap(l => l.seances.flatMap((id, k) => PROGRAMME.filter(s => s.id === id).map(s => ({ ...s, name: `Niveau ${l.id}, séance ${k + 1}` }))))

/** Séances retirées du programme : leur nom reste lisible dans le carnet */
export const RETIREES: Record<number, string> = { 8: 'Bilan du niveau', 102: 'Entrer, toucher, sortir' }

/** Tous les gestes qu'une séance fait travailler */
export const gestesDe = (s: Seance): string[] =>
  [...new Set([...s.focus, ...[...s.geste.rounds, ...s.suite.rounds].flatMap(r => r.demo ?? []), s.suite.g])]

export const SPARRING_OBJECTIFS = [
  'Sortir en angle après chaque attaque',
  "Ne toucher qu'avec le jab, en travaillant l'entrée",
  'Ne jamais reculer en ligne droite plus de 2 pas',
  'Doubler le jab avant chaque attaque',
  'Garder le regard, même en bloquant',
]
