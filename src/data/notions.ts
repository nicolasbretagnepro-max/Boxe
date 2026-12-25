/** Bibliothèque : les notions à connaître, chacune avec son animation.
 *  Convention : boxeur droitier (garde orthodoxe), gauche devant. */

export type Cat = 'base' | 'coups' | 'defense' | 'combos'

export interface Notion {
  key: string
  cat: Cat
  name: string
  /** numéro du coup ou de l'enchaînement */
  num?: string
  brief: string
  /** 3 repères maximum */
  keys: string[]
  when: string
  /** animation (clé de Anim) */
  anim: string
  /** fiche détaillée dans GESTES, s'il y en a une */
  geste?: string
}

export const CATS: { key: Cat; label: string; short: string }[] = [
  { key: 'base', label: 'Garde et déplacements', short: 'Appuis' },
  { key: 'coups', label: 'Coups', short: 'Coups' },
  { key: 'defense', label: 'Défenses', short: 'Défense' },
  { key: 'combos', label: 'Enchaînements', short: 'Séries' },
]

export const NOTIONS: Notion[] = [
  // Garde et déplacements
  { key: 'garde', cat: 'base', name: 'La garde', brief: 'Ta position de base : protégé, en équilibre, prêt à partir.', keys: ['Pieds sur deux rails, talon arrière décollé', 'Poings aux pommettes, coudes collés', 'Menton baissé, épaules relâchées'], when: 'Tout part de la garde et tout y revient, après chaque action.', anim: 'garde', geste: 'garde' },
  { key: 'pas', cat: 'base', name: 'Le pas glissé', brief: 'Avancer ou reculer sans sauter ni perdre sa garde.', keys: ['Le pied le plus proche de la direction part en premier', 'L’autre suit de la même distance', 'Petits pas, les pieds rasent le sol'], when: 'Pour régler la distance, à chaque instant.', anim: 'pas', geste: 'pas' },
  { key: 'lateral', cat: 'base', name: 'Le pas latéral', brief: 'Glisser sur le côté en restant face à l’adversaire.', keys: ['Vers la gauche : pied gauche d’abord', 'Vers la droite : pied droit d’abord', 'Les pieds ne se croisent jamais'], when: 'Pour sortir de sa ligne d’attaque sans reculer.', anim: 'lateral', geste: 'lateral' },
  { key: 'carre', cat: 'base', name: 'Le carré', brief: 'Enchaîner avant, côté, arrière, côté sans se retourner.', keys: ['Toujours face au même mur', 'Garde haute dans les virages', 'Regard devant, pas sur les pieds'], when: 'En échauffement : c’est l’automatisme des déplacements.', anim: 'carre', geste: 'carre' },
  { key: 'pivot', cat: 'base', name: 'Le pivot', brief: 'Tourner sur le pied avant pour changer d’angle.', keys: ['Sur la plante du pied gauche, jamais le talon', 'Le pied droit glisse derrière toi vers la gauche, 45°', 'Tu finis en garde complète'], when: 'Après une attaque, ou pour sortir d’un coin sans reculer.', anim: 'pivot', geste: 'pivot' },

  // Coups
  { key: 'jab', cat: 'coups', num: '1', name: 'Le jab', brief: 'Direct du bras avant : rapide, précis, le plus utilisé.', keys: ['Part tout droit, sans armer', 'L’épaule monte protéger le menton', 'Retour aussi vite, la droite reste à la joue'], when: 'Pour mesurer, gêner, ouvrir la garde et préparer tout le reste.', anim: 'jab', geste: 'jab' },
  { key: 'jabav', cat: 'coups', num: '1', name: 'Le jab en avançant', brief: 'Le jab qui t’amène à portée.', keys: ['Le poing part en premier', 'Le pied avant se pose à l’impact', 'Le pied arrière suit : même écart qu’au départ'], when: 'Quand il est juste hors de portée.', anim: 'jabav', geste: 'jabav' },
  { key: 'jabrec', cat: 'coups', num: '1', name: 'Le jab en reculant', brief: 'Reculer en le freinant avec un jab.', keys: ['Le pied droit recule et le jab part en même temps', 'Le pied gauche revient avec le poing', 'Tu finis en garde, même écart de pieds'], when: 'Quand il avance : il ne peut pas te suivre sans prendre un coup.', anim: 'jabrec', geste: 'jabrec' },
  { key: 'direct', cat: 'coups', num: '2', name: 'Le direct', brief: 'Direct du bras arrière : ton coup le plus puissant à distance.', keys: ['Le talon arrière tourne vers l’extérieur', 'La hanche pivote, le bras part en dernier', 'La gauche reste collée à la joue'], when: 'Après un jab, ou en contre quand son bras revient.', anim: 'direct', geste: 'direct' },
  { key: 'hook3', cat: 'coups', num: '3', name: 'Le crochet avant', brief: 'Coup circulaire du bras gauche, bras plié à 90°.', keys: ['Le coude monte à hauteur du poing', 'C’est la rotation du buste et du pied avant qui frappe', 'Trajectoire courte, pas large'], when: 'À mi-distance ou au contact, souvent après un direct.', anim: 'hook3', geste: 'hook3' },
  { key: 'hook4', cat: 'coups', num: '4', name: 'Le crochet arrière', brief: 'Même mécanique que le 3, avec le bras droit.', keys: ['Rotation du pied arrière et du buste', 'Court : à garder pour le contact', 'La gauche protège le menton'], when: 'Au contact, après un 3 qui a ouvert sa garde.', anim: 'hook4', geste: 'hook4' },
  { key: 'upper5', cat: 'coups', num: '5', name: 'L’uppercut avant', brief: 'Coup montant du bras gauche, entre ses gants.', keys: ['Fléchis sur la jambe gauche', 'La hanche gauche repart et lance le poing, sans te redresser', 'Ne baisse pas la main pour armer'], when: 'À courte distance, quand il est penché ou fermé.', anim: 'upper5', geste: 'upper5' },
  { key: 'upper6', cat: 'coups', num: '6', name: 'L’uppercut arrière', brief: 'Coup montant du bras droit, au centre.', keys: ['Fléchis sur la jambe droite', 'Rotation et poussée en même temps', 'Pas de trop loin : il t’exposerait'], when: 'Au contact, contre un adversaire qui baisse la tête.', anim: 'upper6', geste: 'upper6' },
  { key: 'body3', cat: 'coups', num: '3 corps', name: 'Le crochet au corps', brief: 'Le crochet avant, mais au foie ou aux côtes.', keys: ['Descends avec les jambes, pas le buste', 'Le regard reste sur lui', 'Remonte vite en garde'], when: 'Pour faire baisser ses coudes, puis remonter à la tête.', anim: 'body3', geste: 'body3' },
  { key: 'jabcorps', cat: 'coups', num: '1 corps', name: 'Le jab au corps', brief: 'Le même jab, mais c’est tout ton corps qui descend.', keys: ['Les genoux descendent, la taille ne casse pas', 'L’épaule arrive à hauteur de la cible, bras à l’horizontale', 'Main droite au visage, puis remonte aussitôt'], when: 'Pour faire baisser sa garde avant de revenir à la tête.', anim: 'jab', geste: 'jabcorps' },

  // Défenses
  { key: 'block', cat: 'defense', name: 'Le blocage', brief: 'Encaisser sur les gants et les avant-bras.', keys: ['Gant collé à la tempe, coude serré : ne va pas chercher le coup', 'Le regard ne se ferme pas', 'Réponds dès que son coup revient'], when: 'La défense de base, sur tous les coups, quand tu es surpris.', anim: 'block', geste: 'block' },
  { key: 'parry', cat: 'defense', name: 'La parade', brief: 'Dévier son jab d’une petite tape du gant droit.', keys: ['Petit geste, sans tendre le bras', 'De droite à gauche, au dernier moment, sans dépasser ton gant gauche', 'Contre tout de suite au jab ou au direct'], when: 'Contre un jab répété : tu gardes l’équilibre et la distance.', anim: 'parry', geste: 'parry' },
  { key: 'slipout', cat: 'defense', name: 'L’esquive extérieure', brief: 'La tête sort à l’extérieur du bras qui frappe.', keys: ['Sur son jab : tête à droite', 'Sur son direct : tête à gauche', 'Genoux fléchis, les épaules tournent du côté où tu esquives'], when: 'La plus sûre des esquives : tu sors de sa ligne, loin de son autre main.', anim: 'slipout', geste: 'esquive' },
  { key: 'slipin', cat: 'defense', name: 'L’esquive intérieure', brief: 'La tête passe entre ses bras.', keys: ['Sur son jab : tête à gauche', 'Sur son direct : tête à droite', 'Plus risquée : contre aussitôt'], when: 'Pour contrer de près, quand tu lis bien son coup.', anim: 'slipin', geste: 'slipin' },
  { key: 'roll', cat: 'defense', name: 'Rouler sous le crochet', brief: 'Passer sous son crochet en dessinant un U.', keys: ['Ce sont les genoux qui descendent, pas la taille', 'Le regard reste sur lui', 'Va contre le sens du coup : sous son crochet avant, tu ressors à droite, chargé pour le direct'], when: 'Contre les crochets, surtout s’il les enchaîne.', anim: 'roll', geste: 'roll' },
  { key: 'retrait', cat: 'defense', name: 'Le retrait', brief: 'Reculer le buste juste hors de portée.', keys: ['Juste assez pour qu’il tombe court : la tête ne dépasse pas le pied arrière', 'Le poids passe sur la jambe arrière, menton bas, pieds en place', 'Direct dès que son bras revient'], when: 'Contre les directs, pour le faire frapper dans le vide.', anim: 'retrait', geste: 'retrait' },
  { key: 'shoulder', cat: 'defense', name: 'La touche épaule', brief: 'Son direct glisse sur ton épaule gauche.', keys: ['Buste tourné vers la droite', 'Épaule gauche haute, menton caché derrière', 'Contre au direct, dans le même temps'], when: 'Contre son direct droit. Ne protège pas du crochet gauche.', anim: 'shoulder', geste: 'shoulder' },

  // Enchaînements
  { key: 'djab', cat: 'combos', num: '1-1', name: 'Le double jab', brief: 'Un jab court qui mesure, un jab complet qui touche.', keys: ['Retour à mi-chemin entre les deux', 'Change le rythme : « ta-TAM »', 'Toujours en mouvement'], when: 'Pour entrer sur un adversaire qui recule.', anim: 'djab', geste: 'djab' },
  { key: 'jabpivot', cat: 'combos', num: '1 + pivot', name: 'Jab + pivot', brief: 'Tu frappes, puis tu n’es plus en face.', keys: ['Le poing revient d’abord', 'Puis pivot sur le pied avant', 'Garde complète avant de recommencer'], when: 'Après ton jab, pour ne pas rester dans son axe.', anim: 'jabpivot', geste: 'jabpivot' },
  { key: 'c12', cat: 'combos', num: '1-2', name: 'Le 1-2', brief: 'Jab puis direct : l’enchaînement de base.', keys: ['Le 2 part pendant que le 1 revient', 'Le talon arrière tourne sur le 2', 'Les deux mains reviennent'], when: 'Ton attaque principale, à préparer au jab.', anim: 'c12', geste: 'undeux' },
  { key: 'c112', cat: 'combos', num: '1-1-2', name: 'Le 1-1-2', brief: 'Deux jabs pour entrer, un direct pour toucher.', keys: ['Un petit pas avec chaque jab', 'Le pied arrière se pose avant le direct', 'Même écart de pieds qu’au départ'], when: 'Pour entrer sur un adversaire qui recule ou te tient à distance.', anim: 'djab', geste: 'c112' },
  { key: 'c121', cat: 'combos', num: '1-2-1', name: 'Le 1-2-1', brief: 'Le dernier jab couvre ta sortie.', keys: ['La hanche droite repart et lance le dernier jab', 'Le pied arrière recule en même temps', 'Le pied avant revient avec le poing'], when: 'Pour sortir après ton 1-2 sans prendre le contre.', anim: 'c12', geste: 'c121' },
  { key: 'feinte2', cat: 'combos', num: 'feinte-2', name: 'Feinte de jab, direct', brief: 'Tu montres un jab, il réagit, le direct passe.', keys: ['Épaule, main et appui du pied avant, comme un vrai jab', 'Le bras s’arrête à mi-course', 'Le direct part dès qu’il réagit'], when: 'Après deux ou trois vrais jabs, quand il commence à les parer.', anim: 'c12', geste: 'feinte2' },
  { key: 'c12pas', cat: 'combos', num: '1-2 + pas', name: '1-2, puis pas arrière', brief: 'Tu frappes, puis tu sors de sa portée.', keys: ['Les deux mains reviennent d’abord', 'Le pied droit recule, le gauche suit', 'Même écart de pieds qu’au départ'], when: 'Après chaque attaque, dès qu’il peut répondre.', anim: 'c12', geste: 'c12pas' },
  { key: 'c12piv', cat: 'combos', num: '1-2 + pivot', name: '1-2, puis pivot', brief: 'Tu frappes, puis tu n’es plus dans son axe.', keys: ['Les poings reviennent d’abord', 'Pivot sur le pied gauche', 'Garde complète avant de repartir'], when: 'Après chaque attaque : ne jamais rester devant.', anim: 'c12piv', geste: 'c12piv' },
  { key: 'c123', cat: 'combos', num: '1-2-3', name: 'Le 1-2-3', brief: 'Le direct charge le crochet.', keys: ['Le direct avance la hanche droite, le crochet la ramène', 'Du long (1, 2) vers le court (3)', 'Finir par une sortie'], when: 'Quand il reste à portée après ton 1-2.', anim: 'c123', geste: 'c123' },
  { key: 'c1632', cat: 'combos', num: '1-6-3-2', name: 'Le 1-6-3-2', brief: 'Alterner les niveaux et les mains.', keys: ['Pas avant sur le 1', 'Flexion sur le 6', 'Chaque coup charge le suivant'], when: 'Au contact, contre une garde fermée.', anim: 'c1632', geste: 'c1632' },
  { key: 'parade2', cat: 'combos', num: 'parade-2', name: 'Parade, direct', brief: 'Tu rabats son jab et tu passes par-dessus son bras.', keys: ['Petite tape du gant droit, au dernier moment', 'La même main repart aussitôt en direct', 'La main gauche reste au visage'], when: 'Contre celui qui jabe souvent.', anim: 'parry', geste: 'parade2' },
  { key: 'contre2', cat: 'combos', num: 'esquive-2', name: 'Esquive à droite, direct', brief: 'Son jab passe à ta gauche, ton direct part aussitôt.', keys: ['Genoux fléchis, les épaules tournent vers la droite', 'Le poids sur la jambe arrière charge le direct', 'Esquive et direct en un seul temps, puis un pas de sortie'], when: 'Contre un jab.', anim: 'slipout', geste: 'contre2' },
  { key: 'contre3', cat: 'combos', num: 'esquive-3', name: 'Esquive à gauche, crochet avant', brief: 'Son direct passe à ta droite, ton crochet avant part aussitôt.', keys: ['Genoux fléchis, les épaules tournent vers la gauche', 'La hanche repart à droite et emmène le crochet', 'Main droite à la joue du début à la fin'], when: 'Contre celui qui termine son 1-2 par un gros direct.', anim: 'slipout', geste: 'contre3' },
  { key: 'roll32', cat: 'combos', num: 'rouler-3-2', name: 'Rouler, 3, 2', brief: 'Transformer une esquive en attaque.', keys: ['Sous son crochet arrière : de droite à gauche', 'Tu remontes sur la jambe avant, chargé : crochet', 'Le direct suit la rotation inverse'], when: 'Contre un adversaire qui lance des crochets.', anim: 'roll32', geste: 'roll32' },
  { key: 'esq4', cat: 'combos', name: 'Esquive, pivot et crochet au corps', brief: 'Tu sors sur son côté droit et tu frappes au flanc.', keys: ['Tête à gauche sur son direct', 'Le pas à gauche part avec l’esquive ; poids au centre, puis pivot', 'Le pivot charge la hanche, le crochet la relâche'], when: 'Contre quelqu’un qui renvoie un direct après ton 1-2.', anim: 'esq4', geste: 'esq4' },
]
