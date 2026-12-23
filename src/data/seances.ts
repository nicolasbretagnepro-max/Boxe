import type { Level, Seance, Step } from './types'
import { LOIN, SAFE } from './gestes'

const st = (b: string, t: string, w: number, n: number, r: number, pk: Step['pk'], g: string | null, cue: string, list: string[], o: Partial<Step> = {}): Step =>
  ({ b, t, w, n, r, pk, g, cue, list, ...o })

const mob = st('Échauffement', 'Mobilité', 240, 1, 0, 'echauf', 'mobil', 'Délie tout, sans forcer', ['Chevilles : 10 rotations par pied', 'Hanches : 10 cercles', 'Bras : 10 grands cercles avant, 10 arrière', 'Buste : 10 rotations, bras relâchés', '10 squats lents'])
const mobP = { ...mob, list: [...mob.list, 'Poignets : 10 rotations'] }
const SKIP = 'Boxer skip : passe d’un pied sur l’autre, comme un petit trot.'
const corde = (rt?: string[]) => st('Échauffement', 'Corde', 90, 3, 30, 'echauf', 'corde', 'Les poignets tournent la corde, pas les bras', ['Pointe des pieds, sauts de 2-3 cm', 'Trop dur : saute sans corde en mimant'], { v: ['rp'], rt: rt ?? ['Rebond simple.', SKIP, SKIP] })
const renfoA = st('Renfo', 'Circuit', 0, 2, 60, 'renfo', 'renfo', 'Finis chaque série en pouvant en faire 2 de plus', ['Goblet squat × 10 : haltère contre la poitrine, dos droit', 'Rowing × 10 par bras : un genou sur une chaise, tire l’haltère vers la hanche', 'Pompes × 10 : genoux au sol si besoin', 'Planche 35 s : sur les avant-bras, corps droit'], { legs: true })
const renfoB = st('Renfo', 'Circuit', 0, 2, 60, 'renfo', 'renfo', 'Contrôle chaque mouvement', ['Fente arrière × 8 par jambe : grand pas en arrière, genou qui frôle le sol', 'Woodchop × 8 par côté : haltère à deux mains, de l’épaule à la hanche opposée', 'Pompes × 10 à 12', 'Dead bug 40 s : sur le dos, descends un bras et la jambe opposée, bas du dos collé au sol'], { legs: true })

const CRIT_BASE = ['Pieds jamais croisés ni serrés', 'Menton bas', 'Main libre collée à la joue', 'Poing revenu en garde après chaque coup', 'Appuis stables à chaque coup']

export const SEANCES: Seance[] = [
  { id: 1, name: 'Séance 1', short: 'Garde', sub: 'La garde et le pas glissé', focus: ['garde', 'pas'], mat: ['Corde', 'Haltères', 'Scotch', 'Téléphone'], goal: '10 pas avant + 10 pas arrière sur la ligne, à vitesse normale, sans la toucher et avec le même écart de pieds.',
    criteria: ['Pieds sur deux rails, jamais sur la ligne', "Même écart de pieds après 10 pas", 'Poings aux pommettes', 'Menton bas', 'Regard devant, pas sur les pieds'],
    steps: [
      st('Installation', "Préparer l'espace", 0, 1, 0, 'install', null, 'Une fois pour toutes', ['Dégage 2 m × 2 m', 'Colle un trait de scotch de 2 m au sol, dans le sens de la longueur', 'Prévois un endroit où poser le téléphone debout, à 2 ou 3 m de toi']),
      mob,
      corde(['Rebond simple, pieds joints.', 'Rebond simple.', 'Rebond simple.']),
      st('Rappel', 'Ta vidéo de départ', 60, 1, 0, 'test', 'test', 'Boxe dans le vide pendant 1 minute', ['Pose le téléphone debout, à 2 ou 3 mètres de toi', 'Recule jusqu’à te voir en entier', 'Déplace-toi et envoie quelques coups, à ta façon : ça n’a pas besoin d’être bien fait']),
      st('Le geste', 'Comprendre la garde', 120, 1, 0, 'comprendre', 'garde', 'Les pieds sur deux rails', ['Un pied de chaque côté du trait', 'Pied gauche devant, pied droit derrière à 45°, talon décollé', 'Poings aux pommettes, coudes collés, menton bas', 'Test : penche-toi dans les 4 directions sans faire de pas'], { sch: 'garde', v: ['g'] }),
      st('Le geste', 'Le pas glissé, au ralenti', 120, 1, 0, 'ralentir', 'pas', 'Stop 1 seconde après chaque pas', ['10 pas avant, puis 10 pas arrière, très lentement', 'Avancer : gauche puis droit. Reculer : droit puis gauche', 'Petits pas : une demi-longueur de pied'], { sch: 'avant', v: ['pa'] }),
      st('Le geste', 'Le pas glissé, vitesse normale', 120, 2, 30, 'repeter', 'pas', 'Objectif : 8 pas réussis sur 10', ['Même exercice, vitesse normale', 'Erreur = pied qui touche le trait ou pieds qui se rapprochent'], { sch: 'avant', v: ['pa', 'er'] }),
      st('Le geste', 'Avancer et reculer en boucle', 120, 1, 30, 'bouger', 'pas', 'Les pieds rasent le sol', ['2 pas avant + 1 arrière, en boucle', 'Puis 1 pas avant + 2 arrière', 'Garde haute tout le temps'], { sch: 'avant', v: ['pa'] }),
      st('Le geste', 'Petits et grands pas', 120, 1, 30, 'varier', 'pas', 'Regarde un point fixe, jamais tes pieds', ['Change la taille des pas : 3 petits, 1 grand, 3 petits'], { sch: 'avant', v: ['er'] }),
      st('Mise en situation', 'Shadow sans coups', 120, 3, 60, 'situation', 'shadow', "Garde la même distance avec l'adversaire imaginaire", ["Aucun coup aujourd'hui", 'Uniquement des pas glissés avant et arrière'], { sch: 'garde', v: ['pa'], rt: ['Ton adversaire imaginaire avance : tu recules. Il recule : tu avances.', 'Alterne : trois pas lents, trois pas vifs.', 'Tous les 5 pas, fige-toi et contrôle ta garde.'] }),
      renfoA,
      st('Bilan', 'Étirements et test vidéo', 0, 1, 0, 'test', 'test', 'Filme-toi, puis coche les critères', ['Étire mollets et hanches, 30 s chacun', 'Filme 20 pas sur la ligne', 'Compare avec ta vidéo de départ']),
    ] },
  { id: 2, name: 'Séance 2', short: 'Pivot', sub: 'Pas latéraux, carré et pivot', focus: ['lateral', 'carre', 'pivot'], mat: ['Corde', 'Haltères', 'Scotch', 'Téléphone'], goal: "1 minute de carré garde haute sans croiser les pieds, et 5 pivots d'affilée sans perdre la garde.",
    criteria: ['Pieds jamais croisés', 'Toujours face au même mur', 'Garde haute pendant le pivot', 'Pivot sur la plante, pas sur le talon', 'Garde complète à la fin de chaque pivot'],
    steps: [
      st('Installation', "Préparer l'espace", 0, 1, 0, 'install', null, 'Ajoute le carré au sol', ['Garde le trait de la séance 1', 'Trace un carré de 1,5 m de côté (scotch ou joints du carrelage)']),
      mob,
      corde(['Rebond simple.', 'Rebond simple.', "Découverte du boxer skip : passe le poids d'un pied sur l'autre, lentement."]),
      st('Rappel', 'Garde et pas glissé', 120, 2, 15, 'rappel', 'pas', 'Les pieds sur deux rails', ['Si un point est faux, corrige-le avant de continuer'], { sch: 'avant', v: ['g', 'pa'], rt: ["Lent : 10 pas avant, 10 arrière. Après chaque pas, contrôle pieds, poings et menton.", '10 pas avant, 10 pas arrière sur la ligne, vitesse normale.'] }),
      st('Le geste', 'Pas latéraux, lents', 120, 1, 30, 'ralentir', 'lateral', 'Le pied le plus proche de la direction part en premier', ['Vers la gauche : pied gauche, puis pied droit', 'Vers la droite : pied droit, puis pied gauche', 'Stop 1 s après chaque pas : même écart ?'], { sch: 'lateral', v: ['la'] }),
      st('Le geste', 'Pas latéraux, vitesse normale', 120, 1, 30, 'repeter', 'lateral', 'Les pieds ne se croisent jamais', ['5 pas à gauche, 5 à droite, en boucle', 'Objectif : 8 pas réussis sur 10'], { sch: 'lateral', v: ['la', 'er'] }),
      st('Le geste', 'Le carré', 120, 1, 30, 'bouger', 'carre', 'Toujours face au même mur', ['Tour du carré : avant, côté, arrière, côté', "1 minute dans un sens, 1 minute dans l'autre", 'Garde haute, regard droit devant'], { sch: 'box', v: ['bx'] }),
      st('Le geste', 'Le pivot, au ralenti', 90, 1, 30, 'ralentir', 'pivot', 'Genou et pointe du pied gauche tournent ensemble', ['Mains sur les hanches, le poids au centre, jamais penché sur la jambe avant', 'Tourne sur la plante du pied gauche, jamais sur le talon', 'Le pied droit glisse derrière toi, de droite à gauche, sur 45° environ', 'Stop 1 seconde après chaque pivot'], { sch: 'pivot', v: ['pv', 'pp'] }),
      st('Le geste', 'Le pivot, vitesse normale', 90, 1, 30, 'repeter', 'pivot', 'Garde complète à la fin de chaque pivot', ['Séries de 10, mains en garde', 'Épaule gauche haute, menton caché : tu passes devant sa main droite'], { sch: 'pivot', v: ['pv', 'pp'] }),
      st('Le geste', 'Déplacements mélangés', 120, 1, 30, 'varier', 'carre', "Change d'ordre à chaque fois", ['Mélange : 2 pas avant, 1 pas latéral, 1 pivot, 2 pas arrière…', 'Si le geste se dégrade : retour au lent'], { sch: 'box', v: ['bx', 'pp'] }),
      st('Mise en situation', 'Shadow de déplacements', 120, 3, 60, 'situation', 'shadow', "Reste face à l'adversaire imaginaire", ["Aucun coup aujourd'hui"], { sch: 'pivot', v: ['pv', 'la'], rt: ['Il tourne autour de toi : pas latéraux et pivots pour rester face à lui.', 'Il avance : jamais plus de 2 pas en ligne droite, puis côté ou pivot.', 'Libre, toutes les directions, sans sortir du carré.'] }),
      renfoB,
      st('Bilan', 'Étirements et test vidéo', 0, 1, 0, 'test', 'test', 'Filme-toi, puis coche les critères', ['Étire mollets et hanches', 'Filme 1 min de carré et 5 pivots']),
    ] },
  { id: 3, name: 'Séance 3', short: 'Jab', sub: 'Le jab, sur place et en avançant', focus: ['jab', 'jabav'], mat: ['Corde', 'Haltères', 'Post-it', 'Téléphone'], goal: 'Sur la vidéo, 8 jabs sur 10 partent droit vers le post-it avec la main droite collée à la joue.',
    criteria: ['Main droite collée à la joue', 'Le poing part sans armer', 'Retour aussi vite que l\'aller', 'Épaule qui protège le menton', 'En avançant : même écart de pieds après le jab'],
    steps: [
      st('Installation', 'Préparer la cible', 0, 1, 0, 'install', 'jab', SAFE, ['Post-it sur un mur ou une porte, à hauteur de ton menton', 'En garde, bras gauche tendu : tes phalanges effleurent tout juste le post-it', 'Sécurité : on effleure, on ne frappe jamais le mur (poignet)'], { sch: 'jab' }),
      mobP,
      corde(),
      st('Rappel', 'Le carré', 90, 1, 15, 'rappel', 'carre', "Dans un sens, puis dans l'autre", ['Pieds jamais croisés, garde haute'], { sch: 'box', v: ['bx'] }),
      st('Rappel', 'Le pivot', 90, 1, 15, 'rappel', 'pivot', 'Garde complète à la fin de chaque pivot', ['Séries de 10 pivots', 'Sur la plante du pied avant'], { sch: 'pivot', v: ['pv'] }),
      st('Le geste', 'Comprendre le jab', 90, 1, 0, 'comprendre', 'jab', 'Main droite collée à la joue', ['Le poing gauche part tout droit, sans reculer avant de partir', 'En fin de course : paume vers le sol, épaule au menton', 'Retour par le même chemin, aussi vite', 'Souffle court sur chaque coup : « tss »', '3 jabs au ralenti extrême : 5 s aller, 5 s retour'], { sch: 'jab', v: ['jb', 'j30'] }),
      st('Le geste', 'Le jab, au ralenti', 120, 1, 30, 'ralentir', 'jab', "Retour aussi vite que l'aller", ['10 jabs à 50 % qui effleurent le post-it', 'Stop 1 s après chacun : poing revenu ? main droite à la joue ?', 'Repos, puis 10 de plus', SAFE], { sch: 'jab', v: ['jb', 'jx'] }),
      st('Le geste', 'Le jab, par séries de 10', 120, 2, 30, 'repeter', 'jab', 'Objectif : 8 sur 10', ['Séries de 10 jabs à 75 %, 10 s de pause', 'Compte ceux où la main droite ne bouge pas de la joue', LOIN], { sch: 'jab', v: ['jx'] }),
      st('Le geste', 'Jab en avançant', 120, 1, 30, 'bouger', 'jabav', 'Le poing part en premier, le pied suit', ["Place-toi assez loin pour que ton poing, après le pas, s'arrête à une main du mur", "Le pied avant glisse pendant le coup et se pose à l'impact", 'Le pied arrière suit, puis tu reviens à ta place'], { sch: 'jabav', v: ['bx', 'j30'] }),
      st('Le geste', 'Le jab à toutes les distances', 120, 1, 30, 'varier', 'jabav', 'Change la distance de départ', ['Sans cible : jab sur place, jab en avançant, 2 pas arrière', 'Pars tantôt plus près, tantôt plus loin'], { sch: 'jabav', v: ['bx'] }),
      st('Défense', 'La parade du jab', 90, 1, 15, 'comprendre', 'parry', 'Une petite tape du gant droit, au dernier moment', ['Imagine son jab : dévie-le de droite à gauche, sans tendre le bras', 'La main gauche reste au visage', '10 parades lentes, puis 10 parades suivies de ton jab', 'Seul, tu apprends le mouvement : le bon moment se travaille au club, avec un partenaire']),
      st('Mise en situation', 'Shadow au jab', 120, 3, 60, 'situation', 'shadow', 'Seul coup autorisé : le jab', ["2 jabs d'affilée maximum, puis un déplacement"], { sch: 'jabav', v: ['j30'], rt: ['Il est immobile : entre avec un jab en avançant, ressors de 2 pas.', 'Il lance un jab : parade, puis ton jab.', 'Libre dans le carré : 2 jabs maximum, puis bouge.'] }),
      renfoA,
      st('Bilan', 'Test vidéo du critère', 0, 1, 0, 'test', 'test', 'Regarde seulement ta main droite', ['Étire épaules et mollets', 'Filme 30 s de jabs face au post-it, sans le toucher', 'Compte : combien sur 10 avec la main droite à la joue ?'], { v: ['jx'] }),
    ] },
  { id: 4, name: 'Séance 4', short: 'Reculer', sub: 'Jab en reculant, double jab, pivot', focus: ['jabrec', 'djab', 'jabpivot'], mat: ['Corde', 'Haltères', 'Post-it', 'Téléphone'], goal: 'Au test vidéo du dernier round, au moins 3 critères sur 5.',
    criteria: ['Pieds jamais croisés ni serrés', 'Main libre collée à la joue', 'En reculant, le pied arrière et le jab partent ensemble', 'Le poing est revenu avant le pivot', 'Menton bas'], must: [0, 1],
    steps: [
      mobP,
      st('Échauffement', 'Corde', 150, 2, 30, 'echauf', 'corde', 'Boxer skip', ['Épaules relâchées'], { v: ['rp'], rt: ['Boxer skip.', 'Boxer skip avec petits déplacements avant et arrière.'] }),
      st('Rappel', 'Jab sur le post-it', 120, 2, 15, 'rappel', 'jab', 'Main droite à la joue', ['75 % de vitesse', LOIN], { sch: 'jab', v: ['jb'], rt: ['Séries de 10 jabs, sur place.', 'Séries de 10 jabs en avançant, face au vide.'] }),
      st('Le geste', 'Jab en reculant', 120, 1, 30, 'ralentir', 'jabrec', "Le pied arrière recule d'abord", ['Le pied droit recule et le jab part en même temps', 'Le pied gauche revient en même temps que le poing', '10 répétitions lentes, stop après chacune'], { sch: 'recul', v: ['dj', 'jx'] }),
      st('Le geste', 'Double jab', 120, 1, 30, 'repeter', 'djab', 'Le premier mesure, le second frappe', ['Face au vide : un jab court, puis un jab complet, avec un petit pas', 'Entre les deux : poing à mi-chemin, coude bas', 'Séries de 10, 10 s de pause'], { sch: 'jab', v: ['dj'] }),
      st('Le geste', 'Jab + pivot', 120, 1, 30, 'bouger', 'jabpivot', "Tu frappes, puis tu n'es plus en face", ["Le poing revient d'abord, puis tu pivotes", '10 lents, puis 10 en rythme'], { sch: 'pivot', v: ['pp', 'pv'] }),
      st('Le geste', 'Les jabs enchaînés', 120, 2, 30, 'varier', 'jabpivot', 'Jab avançant, double jab, jab reculant, pivot', ['Si un maillon se dégrade : refais-le seul 5 fois, puis reprends'], { sch: 'recul', v: ['pp', 'dj'], rt: ['Enchaînement fixe, rythme régulier.', 'Même enchaînement : une fois lent, une fois vif.'] }),
      st('Défense', 'Le blocage', 90, 1, 15, 'comprendre', 'block', 'Gant collé à la tempe, coude serré', ['Imagine son crochet : le gant ne va pas chercher le coup', '10 blocages à gauche, puis 10 à droite, regard devant', 'Réponds d’un jab dès que son coup revient']),
      st('Mise en situation', 'Shadow au jab', 120, 3, 60, 'situation', 'shadow', 'Seul coup autorisé : le jab', ['Le dernier round se filme'], { film: true, sch: 'recul', v: ['pp'], rt: ['Il avance : recule en jab, sors en pivot après 2 ou 3 pas.', 'Il attaque : blocage ou parade, puis double jab.', 'Libre et relâché. C’est le round à filmer.'] }),
      renfoB,
      st('Bilan', 'Test vidéo', 0, 1, 0, 'test', 'test', 'Combien de critères sur 5, pendant tout le round ?', ['Étire épaules, mollets, hanches', 'Regarde la vidéo du dernier round', 'Coche les critères tenus'], { v: ['er', 'jx'] }),
    ] },
  { id: 5, name: 'Séance 5', short: 'Direct', sub: 'Le direct arrière', focus: ['direct'], mat: ['Corde', 'Haltères', 'Post-it', 'Téléphone'], goal: 'Sur la vidéo, 8 directs sur 10 avec le talon arrière qui tourne et la main gauche collée à la joue.',
    criteria: ['Talon arrière qui tourne vers l\'extérieur', 'Hanche qui pivote avant le bras', 'Main gauche collée à la joue', 'Tête qui ne dépasse pas le genou avant', 'Poing revenu par le même chemin'],
    steps: [
      mobP,
      corde(),
      st('Rappel', 'Jab + pivot', 120, 1, 15, 'rappel', 'jabpivot', 'Poing revenu, pivot, garde complète', ['10 jabs + pivot, en rythme'], { sch: 'pivot', v: ['pp'] }),
      st('Le geste', 'Comprendre le direct', 90, 1, 0, 'comprendre', 'direct', "Le pied arrière, c'est le moteur", ["Sans bras d'abord : fais tourner le talon arrière et la hanche, 10 fois", 'Puis ajoute le bras : il part en dernier', 'Souffle court sur chaque coup : « tss »', '3 directs au ralenti extrême : 5 s aller, 5 s retour'], { sch: 'direct' }),
      st('Le geste', 'Le direct, au ralenti', 120, 1, 30, 'ralentir', 'direct', 'Talon, hanche, bras : dans cet ordre', ['Distance : bras droit tendu et hanche tournée, tes phalanges effleurent tout juste le post-it', '10 directs à 50 %', 'Stop 1 s après chacun : talon tourné ? main gauche à la joue ?', SAFE], { sch: 'direct' }),
      st('Le geste', 'Le direct, par séries de 10', 120, 2, 30, 'repeter', 'direct', 'Objectif : 8 sur 10', ['Distance : bras droit tendu et hanche tournée, il reste une main entre ton poing et le post-it', 'Séries de 10 directs à 75 %, 10 s de pause', 'Compte ceux où le talon tourne et la main gauche reste à la joue', LOIN], { sch: 'direct' }),
      st('Le geste', '1 puis 2, séparés', 120, 1, 30, 'bouger', 'direct', 'Sur le direct, le poids passe de la jambe arrière à la jambe avant', ['Jab, retour en garde, pause, direct, retour en garde', 'Garde complète entre les deux coups'], { sch: 'direct' }),
      st('Le geste', 'Direct à la tête et au corps', 120, 1, 30, 'varier', 'direct', 'Change de hauteur et de distance', ['Direct à la tête, puis direct au corps en fléchissant les jambes', 'Jamais en baissant seulement le buste'], { sch: 'direct' }),
      st('Défense', 'Les deux esquives', 90, 1, 15, 'comprendre', 'esquive', 'Ce sont les genoux qui font bouger la tête', ['Son jab : esquive à droite. Son direct : esquive à gauche', 'La tête sort juste assez, regard devant, mains au visage', 'Stop 1 seconde en bas, puis reviens en garde']),
      st('Mise en situation', 'Shadow 1 et 2', 120, 3, 60, 'situation', 'shadow', 'Coups autorisés : le jab et le direct', ['Après chaque direct, un déplacement'], { sch: 'garde', rt: ['Jabs pour mesurer, un direct quand il est à portée.', 'Il lance un jab : esquive à droite, puis ton direct.', 'Libre et relâché, 60 % de vitesse.'] }),
      renfoA,
      st('Bilan', 'Test vidéo du critère', 0, 1, 0, 'test', 'test', 'Regarde seulement ton talon arrière et ta main gauche', ['Étire épaules et hanches', 'Filme 10 directs de profil', 'Compte ceux qui respectent les critères']),
    ] },
  { id: 6, name: 'Séance 6', short: '1-2', sub: 'Le 1-2 et la sortie', focus: ['undeux'], mat: ['Corde', 'Haltères', 'Post-it', 'Téléphone'], goal: '10 enchaînements 1-2 + sortie, garde revenue entre chaque coup, sans rester devant.',
    criteria: ['Le 2 part pendant que le 1 revient', 'Talon qui tourne sur le 2', 'Les deux mains reviennent en garde', 'Une sortie après chaque 1-2', 'Pieds jamais croisés pendant la sortie'],
    steps: [
      mobP,
      corde(),
      st('Rappel', 'Direct au post-it', 120, 1, 15, 'rappel', 'direct', 'Talon, hanche, bras', ['Distance : bras droit tendu et hanche tournée, il reste une main entre ton poing et le post-it', '10 directs à 75 %', LOIN], { sch: 'direct' }),
      st('Le geste', 'Comprendre le 1-2', 90, 1, 0, 'comprendre', 'undeux', 'Le 2 part pendant que le 1 revient', ['Jab : l’épaule gauche avance', 'Direct : le talon arrière tourne, l’épaule droite avance, le poids passe sur la jambe avant', 'Imagine un seul geste en deux temps : ta-tam'], { sch: 'direct' }),
      st('Le geste', 'Le 1-2, au ralenti', 120, 1, 30, 'ralentir', 'undeux', 'Stop en garde après chaque 1-2', ['Garde la distance du direct : c’est lui qui va le plus loin', '10 1-2 à 50 % sur le post-it', 'Contrôle : les deux mains reviennent ?', SAFE], { sch: 'direct' }),
      st('Le geste', 'Le 1-2, par séries de 10', 120, 2, 30, 'repeter', 'undeux', 'Objectif : 8 sur 10', ['Distance : bras droit tendu et hanche tournée, il reste une main entre ton poing et le post-it', 'Séries de 10 à 75 %, 10 s de pause', LOIN], { sch: 'direct' }),
      st('Le geste', '1-2 + pas arrière', 120, 1, 30, 'bouger', 'undeux', 'Ne jamais rester devant après une attaque', ['1-2, puis pas glissé arrière', 'Garde complète avant de recommencer'], { sch: 'recul' }),
      st('Le geste', '1-2 + pivot ou pas latéral', 120, 1, 30, 'varier', 'undeux', 'Sortir sur un angle', ['1-2, puis pivot', '1-2, puis pas latéral à droite', 'Alterne les deux'], { sch: 'pivot', v: ['pp'] }),
      st('Défense', 'Après ton 1-2, il répond', 90, 1, 15, 'comprendre', 'esquive', 'Ton attaque finie, ta tête bouge', ['1-2, retour en garde', 'Il renvoie un direct : esquive à gauche', 'Il renvoie un jab : esquive à droite', 'Lent d’abord, sans temps mort ensuite']),
      st('Mise en situation', 'Shadow au 1-2', 120, 3, 60, 'situation', 'shadow', '1-2, puis sortie : toujours', ['Le dernier round se filme'], { film: true, sch: 'pivot', rt: ['Il est immobile : entre au jab, 1-2, sors en pivot.', "Il répond à ton 1-2 : esquive, puis sors sur le côté.", 'Libre et relâché. C’est le round à filmer.'] }),
      renfoB,
      st('Bilan', 'Test vidéo', 0, 1, 0, 'test', 'test', 'Une sortie après chaque 1-2 ?', ['Regarde la vidéo du dernier round', 'Coche les critères tenus']),
    ] },
  { id: 7, name: 'Séance 7', short: 'Révision', sub: 'Consolidation', focus: ['jabrec', 'djab', 'undeux'], mat: ['Corde', 'Haltères', 'Post-it', 'Téléphone'], goal: 'Au shadow filmé, chaque attaque finit par une sortie, et au moins 3 critères sur 5.',
    criteria: CRIT_BASE, must: [0, 2],
    steps: [
      mobP,
      corde([SKIP, 'Boxer skip avec déplacements.', 'Boxer skip : 20 sauts lents, 10 sauts vifs.']),
      st('Rappel', 'Le carré avec jab', 120, 1, 15, 'rappel', 'carre', 'Un jab à chaque coin', ['Face au même mur, jab à chaque coin'], { sch: 'box', v: ['bx'] }),
      st('Rappel', 'Le direct au post-it', 120, 1, 15, 'rappel', 'direct', 'Talon, hanche, bras', ['Distance : bras droit tendu et hanche tournée, il reste une main entre ton poing et le post-it', 'Séries de 10 directs à 75 %', LOIN], { sch: 'direct' }),
      st('Rappel', 'Le 1-2 au post-it', 120, 1, 15, 'rappel', 'undeux', 'Main libre à la joue', ['Même distance que pour le direct', 'Séries de 10 à 75 %', LOIN], { sch: 'direct' }),
      st('Le geste', 'Double jab, 1-2, pivot', 120, 2, 30, 'varier', 'undeux', 'Chaque coup prépare le suivant', ['Double jab en avançant, 1-2, pivot', 'Si un maillon se dégrade : refais-le seul 5 fois'], { sch: 'pivot', rt: ['Rythme régulier.', 'Une fois lent, une fois vif.'] }),
      st('Mise en situation', 'Shadow complet', 120, 3, 60, 'situation', 'shadow', 'Chaque attaque finit par une sortie', ['Le dernier round se filme'], { film: true, rt: ['Il avance : jab en reculant, puis sors en pivot.', 'Il attaque : parade ou esquive, puis 1-2 et sortie.', 'Libre et relâché. C’est le round à filmer.'] }),
      renfoA,
      st('Bilan', 'Test vidéo', 0, 1, 0, 'test', 'test', 'Combien de critères sur 5 ?', ['Regarde la vidéo du dernier round', 'Coche les critères tenus']),
    ] },
  { id: 8, name: 'Séance 8', short: 'Bilan', sub: 'Bilan du niveau 1', focus: ['garde', 'pas', 'jab', 'undeux'], must: [0, 2], mat: ['Corde', 'Post-it', 'Téléphone'], goal: 'Au moins 4 critères sur 5 au test final : ton niveau 1 est validé.',
    criteria: CRIT_BASE,
    steps: [
      mobP,
      corde([SKIP, SKIP, SKIP]),
      st('Test', '1 minute de carré', 60, 1, 0, 'test', 'carre', 'Sans croiser les pieds, garde haute', ['Face au même mur, regard devant'], { sch: 'box' }),
      st('Test', '10 jabs au post-it', 0, 1, 0, 'test', 'jab', '8 sur 10 avec la main droite à la joue', [LOIN], { sch: 'jab' }),
      st('Test', '10 × 1-2 + sortie', 0, 1, 0, 'test', 'undeux', 'Une sortie après chaque 1-2', ['Pas arrière, pivot ou pas latéral'], { sch: 'pivot' }),
      st('Mise en situation', 'Rounds filmés', 120, 3, 60, 'situation', 'shadow', 'Ton meilleur shadow : jab, 1-2, défense, sorties', ['Filme tous les rounds'], { filmAll: true, rt: ['Il avance : jab en reculant, 1-2, sors sur le côté.', 'Il attaque : défends-toi, réponds, sors.', 'Libre : tout ce que tu sais faire.'] }),
      st('Bilan', 'Avant / après', 0, 1, 0, 'test', 'test', 'Compare avec ta vidéo de la séance 1', ['Coche les critères tenus', 'Montre la vidéo à ton coach']),
    ] },
]

/** Séances à la carte : jouables quand on veut, sans toucher à la progression du niveau */
export const BONUS: Seance[] = [
  { id: 101, bonus: true, name: 'À la carte', short: 'À la carte', sub: 'Défendre et répondre', focus: ['contre2', 'contre3', 'roll32'], before: ['Elle utilise le direct (séance 5) et le crochet avant, que les 8 séances n’abordent pas. Regarde la fiche du crochet d’abord.', 'hook3'], mat: ['Corde', 'Téléphone'], goal: 'Au shadow filmé, chaque défense est suivie d’une riposte, et au moins 3 critères sur 5.',
    criteria: ['Les épaules tournent du côté où tu esquives', 'Les genoux fléchissent, la taille ne casse pas', 'Regard devant pendant toute la défense', 'La riposte part dès la fin de l’esquive', 'Mains revenues en garde après chaque riposte'],
    steps: [
      mobP,
      st('Échauffement', 'Corde', 90, 2, 30, 'echauf', 'corde', 'Épaules basses, poignets souples', ['Pointe des pieds, sauts de 2-3 cm', 'Trop dur : saute sans corde en mimant'], { v: ['rp'], rt: ['Rebond simple, relâché.', 'Boxer skip.'] }),
      st('Le geste', 'Les deux esquives', 120, 1, 0, 'comprendre', 'esquive', 'Les épaules tournent du côté où tu esquives', ['5 à gauche, puis 5 à droite, très lentes', 'Les genoux fléchissent, la tête sort juste assez', 'Stop 1 seconde en bas : regard devant, mains au visage ?']),
      st('Défendre et répondre', 'Esquive à droite, direct', 90, 2, 30, 'repeter', 'contre2', 'Imagine son jab', ['Tête à droite, poids sur la jambe arrière', 'Le direct part de là : talon, hanche, bras', 'Expire sur le coup, puis garde complète'], { rt: ['Lent : 1 seconde de pause entre l’esquive et le direct.', 'En un seul temps, à 60-70 %, relâché.', 'Ajoute un pas de sortie après le direct.'] }),
      st('Défendre et répondre', 'Esquive à gauche, crochet avant', 90, 2, 30, 'repeter', 'contre3', 'Imagine son direct', ['Tête à gauche, poids sur la jambe avant', 'La hanche repart à droite et emmène le crochet', 'Main droite à la joue du début à la fin'], { rt: ['Lent : 1 seconde de pause entre l’esquive et le crochet.', 'En un seul temps, à 60-70 %, relâché.', 'Ajoute un pas de sortie après le crochet.'] }),
      st('Défendre et répondre', 'Rouler, 3, 2', 90, 2, 30, 'repeter', 'roll32', 'Imagine son crochet arrière', ['La tête passe dessous, de droite à gauche', 'Ce sont les genoux qui descendent', 'Tu remontes sur la jambe avant : crochet, puis direct'], { rt: ['Lent : un U complet, une pause, puis 3 et 2.', 'Sans pause : la remontée lance le crochet.', 'Ajoute un pas de sortie après le 2.'] }),
      st('Mise en situation', 'Shadow défense et riposte', 120, 3, 60, 'situation', 'shadow', 'Pas de défense sans riposte', ['Il attaque toujours en premier', 'Une riposte, puis tu sors', 'Le dernier round se filme'], { film: true, rt: ['Il lance un jab : esquive à droite, direct.', 'Il lance un 1-2 : esquive à droite, puis à gauche, crochet avant.', 'Libre et relâché, avec les trois réponses. C’est le round à filmer.'] }),
      st('Bilan', 'Test vidéo', 0, 1, 0, 'test', 'test', 'Chaque défense a-t-elle sa riposte ?', ['Étire hanches et mollets', 'Regarde la vidéo du dernier round', 'Coche les critères tenus']),
    ] },
  { id: 102, bonus: true, name: 'À la carte', short: 'À la carte', sub: 'Entrer, toucher, sortir', focus: ['c112', 'c121', 'jabcorps', 'parade2', 'feinte2'], before: ['Elle utilise le 1-2 (séances 5 et 6). S’il n’est pas encore naturel, revois la fiche du 1-2 d’abord.', 'c12'], mat: ['Corde', 'Téléphone'], goal: 'Au shadow filmé, chaque attaque a une entrée et une sortie, et au moins 3 critères sur 5.',
    criteria: ['Tu n’entres jamais sans un jab ou une feinte', 'Même écart de pieds après chaque entrée', 'Main libre collée à la joue', 'Le corps se touche en fléchissant, pas en se penchant', 'Une sortie après chaque attaque'],
    steps: [
      mobP,
      st('Échauffement', 'Corde', 90, 2, 30, 'echauf', 'corde', 'Épaules basses, poignets souples', ['Pointe des pieds, sauts de 2-3 cm', 'Trop dur : saute sans corde en mimant'], { v: ['rp'], rt: ['Rebond simple, relâché.', 'Boxer skip.'] }),
      st('Entrer', '1-1-2', 75, 2, 20, 'repeter', 'c112', 'Deux petits pas, puis le direct', ['Un jab court, un jab complet', 'Le pied arrière se pose, puis le direct part', 'Contrôle l’écart de tes pieds à la fin'], { rt: ['Lent : une pause en garde après chaque enchaînement.', 'En rythme : « ta, ta-TAM ».', 'Ajoute un pas de sortie après le 2.'] }),
      st('Entrer', 'Feinte de jab, direct', 75, 2, 20, 'repeter', 'feinte2', 'Fais-lui croire au jab', ['Épaule, main et appui du pied avant', 'Le bras s’arrête à mi-course', 'Le direct part aussitôt'], { rt: ['Lent : feinte, 1 seconde de pause, direct.', 'Deux vrais jabs, puis la feinte et le direct.', 'Mélange vrais jabs et feintes, sans ordre fixe.'] }),
      st('Toucher', 'Jab au corps', 75, 2, 20, 'repeter', 'jabcorps', 'Ce sont les genoux qui descendent', ['L’épaule arrive à hauteur de la cible', 'Bras à l’horizontale, main droite au visage', 'Remonte aussitôt en garde'], { rt: ['Lent : stop 1 seconde en bas, bras tendu.', 'Vitesse normale, relâché.', 'Un jab au corps, un jab à la tête.'] }),
      st('Toucher', 'Parade, direct', 75, 2, 20, 'repeter', 'parade2', 'Imagine son jab', ['Petite tape du gant droit, au dernier moment', 'La même main repart en direct', 'La main gauche reste au visage'], { rt: ['Lent : décompose la parade, puis le direct.', 'En un seul temps, à 60-70 %, relâché.', 'Ajoute un pas de sortie après le direct.'] }),
      st('Sortir', '1-2-1', 75, 2, 20, 'repeter', 'c121', 'Le dernier jab couvre ta sortie', ['La hanche droite repart et lance le jab', 'Le pied arrière recule en même temps', 'Le pied avant revient avec le poing'], { rt: ['Lent : cale le jab et le recul ensemble.', 'En rythme et relâché.', 'Repars aussitôt en avant avec un nouveau 1-2-1.'] }),
      st('Mise en situation', 'Shadow entrer, toucher, sortir', 120, 3, 60, 'situation', 'shadow', 'Entre, touche, sors : toujours les trois', ['Jamais plus de 3 coups d’affilée', 'Le dernier round se filme'], { film: true, rt: ['Il est immobile : 1-1-2 ou feinte pour entrer, sors en jab.', 'Il jabe : parade, direct. Réponds aussi par un jab au corps.', 'Libre et relâché. C’est le round à filmer.'] }),
      st('Bilan', 'Test vidéo', 0, 1, 0, 'test', 'test', 'Chaque attaque a-t-elle une entrée et une sortie ?', ['Étire hanches et mollets', 'Regarde la vidéo du dernier round', 'Coche les critères tenus']),
    ] },
]
export const ALL_SEANCES: Seance[] = [...SEANCES, ...BONUS]

export const LEVELS: Level[] = [
  { id: 1, name: 'Fondations', sub: 'Garde, déplacements, jab, direct, 1-2', gestes: ['garde', 'pas', 'lateral', 'carre', 'pivot', 'jab', 'jabav', 'jabrec', 'djab', 'jabpivot', 'direct', 'undeux'], upcoming: [] },
  { id: 2, name: 'Arsenal', sub: 'Crochets, uppercuts, travail au corps', gestes: [], upcoming: ['Crochet avant (3)', 'Crochet arrière (4)', 'Uppercuts (5 / 6)', 'Coups au corps', '1-2-3 + pivot'] },
  { id: 3, name: 'Défense et contre', sub: 'Parade, retrait, esquive, touche épaule', gestes: [], upcoming: ['Blocage', 'Parade', 'Retrait', 'Esquives', 'Rouler', 'Touche épaule', 'Contres'] },
  { id: 4, name: 'Science du ring', sub: 'Distance, angles, feintes, rythme', gestes: [], upcoming: ['Distance', 'Angles', 'Feintes', 'Couper le ring', 'Enchaînements avancés'] },
  { id: 5, name: 'Sparring intelligent', sub: "Plan de jeu selon l'adversaire", gestes: [], upcoming: ['Plan de jeu', 'Le grand', 'Le petit', 'Le gaucher', 'Celui qui avance'] },
]

export const SPARRING_OBJECTIFS = [
  'Sortir en angle après chaque attaque',
  "Ne toucher qu'avec le jab, en travaillant l'entrée",
  'Ne jamais reculer en ligne droite plus de 2 pas',
  'Doubler le jab avant chaque attaque',
  'Garder le regard, même en bloquant',
]
