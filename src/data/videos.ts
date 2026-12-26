/** Vidéos créées pour l'app (mannequin 3D), hébergées avec elle dans public/videos */
export type Video = {
  src: string
  nom: string
  t: string
  /** vidéo à trois vues dans la même image (corps en haut, pieds en bas à gauche, dessus en bas à droite) : le lecteur affiche un bouton pour changer de vue. Sinon, ce que montre la petite vue de gauche à la place des pieds */
  vues: true | 'mains' | 'profil' | 'dos' | 'autre côté'
}
/** Gros plans : la petite vue de gauche ne montre pas les pieds */
const GAUCHE: Record<string, Video['vues']> = { poignets: 'mains', cou: 'dos', 'cercles-epaules': 'profil', 'etirement-avant-bras': 'autre côté', 'etirement-poitrine': 'dos' }
const V = (src: string, nom: string, t: string): Video => ({ src, nom, t, vues: GAUCHE[src] ?? true })

// Chaque vidéo : vitesse réelle, puis ralenti. Corps entier en haut, pieds et vue de dessus en bas, en vert ce qui travaille.
const GARDE = V('garde', 'Garde', 'Vue sous tous les angles : talon arrière décollé, coudes près des côtes, menton rentré')
const PAS = V('pas', 'Pas avant, arrière', 'La jambe en vert pousse, l’autre pied se pose en premier. Tracé au sol : les pieds au départ')
const LATERAL = V('lateral', 'Pas latéral', 'Tu glisses sur le côté, à la même distance de lui, tourné vers le même mur. Puis tu reviens')
const JAB = V('jab', 'Jab', 'Sur place : la jambe arrière pousse, talon levé, le buste tourne et l’épaule monte au menton')
const JABAV = V('jab-avant', 'Jab en avançant', 'Un vrai pas : le poing part, le pied avant se pose à l’impact, le pied arrière suit')
const JABREC = V('jabrec', 'Jab en reculant', 'Le pied arrière recule et le jab part en même temps ; le pied avant revient avec le poing')
const DJAB = V('djab', 'Double jab', 'Sur place : un jab court, la main revient à mi-chemin, puis un jab complet')
const DJABAV = V('djab-avant', 'Double jab en avançant', 'Un jab court, un jab complet, et un petit pas à chaque fois')
const DIRECT = V('direct', 'Direct', 'Le talon arrière tourne, puis la hanche, puis le bras')
const UNDEUX = V('undeux', '1-2', 'Sur place : le direct part pendant que le jab revient, le talon arrière tourne')
const UNDEUXAV = V('undeux-avant', '1-2 en avançant', 'Le pied avant avance avec le jab, le pied arrière suit, puis le direct part')
const PIVOT = V('pivot', 'Pivot', 'Le pied avant tourne sur place, le pied arrière suit en arc. Tracé au sol : les pieds au départ')
const ESQG = V('esquive', 'Esquive à gauche', 'Contre son direct : la tête sort à l’extérieur de son bras, loin de son autre main')
const ESQD = V('esquive-droite', 'Esquive à droite', 'Contre son jab : la tête sort à l’extérieur de son bras, loin de son autre main')
const HOOK3 = V('crochet', 'Crochet avant', 'Le pied avant et la hanche tournent, le coude reste à hauteur du poing')

/** Exemple de shadow, proposé avant les rounds de shadow */
export const SHADOW = V('shadow', 'Shadow', 'Regarde comment il bouge entre deux attaques, et comment ses mains reviennent')

/** clé = geste d'une séance ou notion de la bibliothèque */
export const VIDEOS: Record<string, Video[]> = {
  garde: [GARDE],
  pas: [PAS],
  lateral: [LATERAL],
  carre: [V('carre', 'Le carré', 'Avant, gauche, arrière, droite : toujours face au même mur, l’écart des pieds reste le même')],
  jab: [JAB],
  jabav: [JABAV],
  jabrec: [JABREC],
  djab: [DJAB],
  djabav: [DJABAV],
  djabcote: [V('djab-cote', 'Double jab, pas de côté', 'Deux petits pas avec les jabs, la main revient, puis tu sors sur le côté')],
  jabsors: [V('jab-recule', 'Jab, puis recule', 'Le jab sur place, la main revient, puis le pied arrière recule et l’avant suit')],
  jabpas2: [V('jab-pas-direct', 'Jab, un pas, direct', 'Le jab mesure, un pas te rapproche, puis le direct part')],
  jabatt: [V('jab-pause-direct', 'Jab, pause, direct', 'Le jab revient, tu attends un instant en garde, puis le direct part d’un coup')],
  direct: [DIRECT],
  directav: [V('direct-avant', 'Un pas, un direct', 'Le pas d’abord, les deux pieds posés, puis le talon tourne et le direct part')],
  recdir: [V('recule-direct', 'Un pas arrière, puis direct', 'Tu recules d’un pas, tu te poses, et le direct part')],
  undeux: [UNDEUX],
  undeuxav: [UNDEUXAV],
  c12: [UNDEUX],
  c12pas: [V('c12-pas', '1-2, pas arrière', 'Les deux mains reviennent, puis le pied arrière recule et l’avant suit')],
  hook3: [HOOK3],
  hookav: [V('crochet-pas', 'Un pas, un crochet', 'Le pas d’abord, les deux pieds posés, puis la hanche tourne et le crochet part')],
  esquive: [ESQD, ESQG],
  // un seul côté, pour les exercices qui n'en travaillent qu'un
  esqd: [ESQD],
  esqg: [ESQG],
  jabcorps: [V('jabcorps', 'Jab au corps', 'Sur place : les genoux descendent, l’épaule arrive à hauteur de la cible')],
  jabcorpsav: [V('jabcorps-avant', 'Jab au corps en avançant', 'Le pied avant avance pendant que les genoux descendent, le pied arrière suit')],
  c112: [V('c112', '1-1-2', 'Deux petits pas avec les jabs, puis le direct')],
  c121: [V('c121', '1-2-1', 'Le dernier jab part en même temps que le pied arrière recule')],
  parade2: [V('parade2', 'Parade, direct', 'La même main dévie son jab, puis passe par-dessus son bras')],
  feinte2: [V('feinte2', 'Feinte, direct', 'L’épaule, la main et un petit appui du pied avant font croire au jab : il pare dans le vide, le direct passe')],
  contre2av: [V('esquive-direct-avant', 'Esquive, direct en avançant', 'Son jab passe à côté, un pas te rapproche, et ton direct touche')],
  feinte12: [V('feinte-12', 'Feinte, 1-2', 'Un début de jab avec un petit appui du pied avant, un temps d’arrêt, puis le vrai 1-2')],
  contre2: [V('contre2', 'Esquive, direct', 'Son jab passe à ta gauche : le pied arrière pousse et le direct part par-dessus son bras')],
  contre3: [V('contre3', 'Esquive, crochet', 'Son direct passe à ta droite : la hanche avant repart et emmène le crochet')],
  upper6: [V('uppercut', 'Uppercut arrière', 'Les genoux fléchissent, la hanche arrière monte, le poing suit, paume vers toi')],
  slipout: [ESQD, ESQG],
  slipin: [V('esquive-interieure', 'Esquive intérieure', 'Le mouvement de l’esquive à gauche, mais contre son jab : la tête passe entre ses deux bras')],
  intav: [V('interieure-pas', 'Esquive intérieure en avançant', 'Le petit pas et l’esquive ensemble : son jab passe, tu es déjà près de lui')],
  block: [V('blocage', 'Blocage', 'Contre son crochet avant : le gant colle à la tempe, le buste absorbe')],
  parry: [V('parade', 'Parade', 'Contre son jab : une petite tape du gant droit, de droite à gauche')],
  rollpas: [V('rouler-pas', 'Rouler avec un pas de côté', 'Tu passes sous son crochet avant et le pas continue du même côté : tu n’es plus devant lui')],
  roll: [V('rouler', 'Rouler', 'Sous son crochet avant : la tête dessine un U de gauche à droite')],
  body3: [V('corps3', 'Crochet au corps', 'Crochet avant au foie : les genoux descendent, puis la hanche tourne')],
  body3av: [V('corps3-pas', 'Un pas, crochet au corps', 'Le pas d’abord, puis les genoux descendent et le crochet touche en bas')],
  body2: [V('corps2', 'Direct au corps', 'Les genoux descendent, l’épaule arrive à hauteur du ventre, le bras part droit')],
  c123: [V('c123', '1-2-3', 'Sur place : le direct charge la hanche avant, le crochet part de là, sans s’arrêter')],
  c123av: [V('c123-avant', '1-2-3 en avançant', 'Un petit pas avec le jab, puis le direct et le crochet')],
  shoulder: [V('epaule', 'Touche épaule', 'Contre son direct : l’épaule monte au menton, le buste tourne vers la droite, son poing glisse dessus')],
  retrait: [V('retrait', 'Retrait', 'Contre son jab : le poids passe derrière, les pieds ne bougent pas')],
  esq4: [V('esq21', 'Contre au corps', 'Esquive et pas ensemble, pivot, crochet sous son bras')],
  pivot: [PIVOT],
  jabpivot: [V('jabpivot', 'Jab, pivot', 'Le poing revient d’abord, puis pivot de 45°')],
  c12piv: [V('c12piv', '1-2, pivot', 'Les poings reviennent, puis pivot. Tracé au sol : les pieds au départ')],
  roll32: [V('rouler32', 'Rouler, crochet, direct', 'Sous son crochet arrière, de droite à gauche, puis crochet avant et direct')],
  roll4: [V('rouler-crochet-arriere', 'Rouler, crochet arrière', 'Sous son crochet avant, tu ressors à droite, chargé : le crochet arrière part de là')],
  roll6: [V('rouler-uppercut', 'Rouler, uppercut arrière', 'Sous son crochet avant, tu ressors sur la jambe arrière, un petit pas, et elle pousse l’uppercut')],
  c1632: [V('c1632', '1-6-3-2', 'Un petit pas avec le jab, puis uppercut arrière, crochet avant, direct : une hanche après l’autre')],
  hook4av: [V('crochet4-pas', 'Un pas, crochet arrière', 'Le pas d’abord, les deux pieds posés, puis le talon arrière tourne et le crochet part')],
  hook4: [V('crochet4', 'Crochet arrière', 'Le talon arrière tourne, l’épaule passe devant, le coude à hauteur du poing')],
  c13: [V('c13', '1-3', 'La même main : un petit pas avec le jab, puis le crochet passe sur le côté')],
  c34: [V('c34', '3-4', 'Le crochet avant charge la hanche droite, le crochet arrière la libère')],
  c1234: [V('c1234', '1-2-3-4', 'Un petit pas avec le jab, deux coups longs, deux coups courts : chaque rotation charge la suivante')],
  c1232: [V('c1232', '1-2-3-2', 'Un petit pas avec le jab. Après le crochet, la hanche droite repart et relance le direct')],
  c232: [V('c232', '2-3-2', 'La hanche va d’un côté, revient, repart : direct, crochet avant, direct')],
  c63: [V('c63', '6-3', 'L’uppercut arrière monte, la hanche repart et emmène le crochet avant')],
  c632: [V('c632', '6-3-2', 'Par en dessous, sur le côté, puis tout droit')],
  c33: [V('c33', 'Crochet au corps, crochet au visage', 'La même main : tu remontes, et les jambes lancent le second crochet')],
  c12corps: [V('c12-corps', 'Jab, direct au corps', 'Jab au visage, puis les genoux descendent et le direct touche au ventre')],
  c123corps: [V('c123-corps', '1-2, crochet au corps', 'Un petit pas avec le jab. Le 1-2 fait monter ses mains, tu descends, le crochet passe dessous')],
  jabct: [V('jab-corps-visage', 'Jab au corps, jab au visage', 'Le premier fait baisser ses mains, tu remontes et le second part aussitôt')],
  jabc2: [V('jab-corps-direct', 'Jab au corps, direct', 'Tu descends avec les genoux, tu remontes, et la jambe arrière pousse le direct')],
  c23corps: [V('direct-corps-crochet', 'Direct au corps, crochet', 'Le direct en bas charge la jambe avant, la remontée emmène le crochet')],
  body4: [V('corps4', 'Crochet arrière au corps', 'Les genoux descendent, puis le talon et la hanche droite tournent, bras plié')],
  body6: [V('corps6', 'Uppercut au corps', 'Les genoux descendent, puis la hanche droite pousse et le poing monte dans le ventre')],
  bloc1: [V('blocage-jab', 'Blocage, jab', 'Ton gant droit arrête son crochet, ta main gauche répond aussitôt')],
  blocpiv: [V('blocage-pivot', 'Blocage, pivot', 'Ton gant arrête son crochet, puis le pied avant tourne sur place. Tracé au sol : les pieds au départ')],
  bloc3piv: [V('blocage-crochet-pivot', 'Blocage, crochet, pivot', 'Ton gant arrête son crochet, le tien part, et le pivot continue dans le même sens')],
  bloc3: [V('blocage-crochet', 'Blocage, crochet', 'Ton gant arrête son crochet, ta hanche est chargée : elle repart et rend le même coup')],
  bloc3c: [V('blocage-crochet-corps', 'Blocage, crochet au corps', 'Ton gant arrête son crochet, un petit pas vers l’extérieur, puis le tien touche sous son coude')],
  bloc5: [V('blocage-uppercut', 'Blocage, uppercut', 'Ton gant arrête son crochet, la jambe avant pousse et l’uppercut monte entre ses mains')],
  retrait2: [V('retrait-direct', 'Retrait, direct', 'Son jab tombe court : le poids passé derrière repart dans le direct')],
  c12epaule2: [V('c12-epaule-direct', '1-2, épaule, direct', 'Il répond à ton 1-2 : son direct glisse sur l’épaule, et le tien repart')],
  epaule23: [V('epaule-direct-crochet', 'Épaule, direct, crochet', 'Son direct glisse, le tien touche. Il avance quand même : ta hanche avant l’accueille d’un crochet')],
  epaule2: [V('epaule-direct', 'Épaule, direct', 'Son direct glisse sur l’épaule, ta hanche droite repart et lance le tien')],
  jabint3: [V('jab-interieure-crochet', 'Jab, esquive, crochet', 'Tu jabes, il jabe aussi : un petit pas, la tête passe à gauche de son bras, ton crochet part de là')],
  int3: [V('interieure-crochet', 'Esquive, crochet', 'Un petit pas, la tête passe entre ses bras, la hanche avant emmène le crochet')],
  int3c: [V('interieure-crochet-corps', 'Esquive, crochet au corps', 'Un petit pas, la tête passe entre ses bras, tu restes en bas et le crochet touche au corps')],
  par1cote: [V('parade-jab-cote', 'Parade, jab, pas de côté', 'Tu dévies, tu réponds, la main revient, puis tu sors sur le côté')],
  parepaule: [V('parade-epaule', 'Parade, touche épaule', 'Contre son 1-2 : la main droite dévie son jab, puis son direct glisse sur ton épaule')],
  parade1: [V('parade-jab', 'Parade, jab', 'La main droite dévie son jab, la main gauche répond aussitôt')],
  blockbody: [V('blocage-corps', 'Blocage au corps', 'Le buste se tourne et se tasse, le coude ferme les côtes, les mains restent au visage')],
  flexion: [V('flexion', 'Flexion', 'Les genoux plient, le coup passe au-dessus : mains hautes, les yeux sur lui')],
  oblique: [V('oblique', 'Pas en diagonale', 'Tu avances et tu sors de la ligne de son direct, puis ton pied arrière te retourne vers lui')],
  c12cote: [V('c12-cote', '1-2, pas de côté', 'Les deux poings reviennent, puis le pied gauche s’écarte et le droit suit')],
  recpivot: [V('deux-pas-pivot', 'Deux pas arrière, pivot', 'Deux petits pas en arrière, pas un de plus, puis le pied avant tourne sur place')],
  reccote: [V('deux-pas-cote', 'Deux pas arrière, pas de côté', 'Deux petits pas en arrière, pas un de plus, puis tu sors sur le côté')],
  c32piv: [V('c32-pivot', '3-2, pivot', 'Crochet, direct, les mains reviennent, puis le pied avant tourne sur place')],
  poids: [V('poids', 'Le poids, d’un pied à l’autre', 'En garde : le bassin passe au-dessus d’une jambe, puis de l’autre. Les pieds ne bougent pas')],
  recpiv: [V('reculer-pivot', 'Jab en reculant, pivot', 'Le jab le freine, la main revient, puis le pied avant tourne sur place. Tracé au sol : les pieds au départ')],
  c3piv: [V('crochet-pivot', 'Crochet, pivot', 'Le crochet te lance, la main revient, le pivot continue dans le même sens. Tracé au sol : les pieds au départ')],
  c54: [V('uppercut-crochet', '5-4', 'La jambe avant pousse l’uppercut, la hanche droite est chargée : elle emmène le crochet arrière')],
  c16: [V('c16', '1-6', 'Un pas avec le jab, les genoux fléchissent, la hanche arrière pousse l’uppercut')],
  cb12: [V('corps-12', 'Jab au corps, 1-2', 'Le jab en bas fait descendre ses mains, tu remontes et le 1-2 passe au-dessus')],
  c12b1: [V('c12-jab-corps', '1-2, jab au corps', 'Le direct revient, les genoux descendent, le jab touche au ventre')],
  par12: [V('parade-12', 'Parade, 1-2', 'La main droite dévie son jab, le jab répond, puis la main de la parade part en direct')],
  par11: [V('parade-double-jab', 'Parade, double jab', 'La main droite dévie son jab, la gauche répond deux fois')],
  par1c: [V('parade-jab-corps', 'Parade, jab au corps', 'Son bras est dévié, un petit pas, les genoux descendent, ton jab passe dessous')],
  bloc12: [V('blocage-12', 'Blocage, 1-2', 'Le gant droit arrête son crochet, le jab le suit, puis la main qui bloquait part en direct')],
  bloc123: [V('blocage-123', 'Blocage, 1-2-3', 'Tu bloques, puis trois coups : le direct charge la hanche avant, le crochet part de là')],
  blocdeux: [V('blocage-deux', 'Des deux côtés', 'Son crochet avant sur ton gant droit, son crochet arrière sur ton gant gauche')],
  c12esq: [V('c12-esquive', '1-2, esquive', 'Son jab répond à ton 1-2 : le poids passe derrière, la tête sort à droite')],
  c12bloc: [V('c12-blocage-jab', '1-2, blocage, jab', 'La main droite est déjà revenue à la tempe quand son crochet arrive. Puis ton jab repart')],
  c123b: [V('c123-blocage', '1-2-3, blocage', 'Après le crochet, les mains reviennent : ton gant droit arrête le sien')],
  c123r: [V('c123-rouler', '1-2-3, rouler', 'Après le crochet, le poids est derrière : tu passes sous son crochet arrière, de droite à gauche')],
  rolldeux: [V('rouler-deux', 'Dans les deux sens', 'Sous son crochet avant, puis sous son crochet arrière : un U dans un sens, un U dans l’autre')],
  shadow: [SHADOW],
  upper5: [V('uppercut5', 'Uppercut avant', 'Le poids sur la jambe avant, elle pousse, le poing monte, paume vers toi')],
}
/* ---------- Échauffement, corde et renfo ---------- */
const CORDE = V('corde', 'Rebond simple', 'Sauts de 2-3 cm, les poignets tournent la corde')
const SKIP = V('boxer-skip', 'Boxer skip', 'D’un pied sur l’autre, un tour de corde par appui')
const GENOUX = V('genoux', 'Montées de genoux', 'Le genou monte à hauteur de hanche, le buste reste droit')
const TALONS = V('talons', 'Talons-fesses', 'Le talon remonte vers la fesse, le genou reste sous la hanche')
const REBONDS = V('rebonds', 'Rebonds en garde', 'En avant, en arrière, à gauche, à droite : les pieds gardent leur écart')
const CHEVILLES = V('chevilles', 'Chevilles', 'La pointe reste au sol, le talon dessine un cercle')
const HANCHES = V('hanches', 'Hanches', 'Le bassin dessine un grand cercle, les épaules restent au-dessus des pieds')
const BRAS = V('bras', 'Bras', 'Grands cercles, bras souples, buste immobile')
const BUSTE = V('buste', 'Buste', 'Les épaules tournent, le bassin presque pas, les bras suivent')
const SQUAT = V('squat', 'Squat', 'Les fesses partent en arrière, les talons restent au sol')
const COU = V('cou', 'Cou', 'La tête tourne, puis se penche, les épaules ne bougent pas')
const ROULEPAULES = V('cercles-epaules', 'Petits cercles d’épaules', 'Les épaules montent, reculent, redescendent. Les bras pendent')
const CHASSES = V('pas-chasses', 'Pas chassés', 'Un pied s’écarte, l’autre le rejoint sans le croiser, la tête reste à la même hauteur')
const CHENILLE = V('chenille', 'Chenille', 'Les mains avancent une par une jusqu’à la planche, puis reviennent')
const FENTEROT = V('fente-rotation', 'Fente et rotation', 'Le buste tourne vers la jambe avant, le bassin ne bouge pas')
const DOSROND = V('dos-rond', 'Dos rond, dos creux', 'Le dos s’arrondit vers le plafond, puis se creuse')
const BALANCE = V('balancements', 'Balancements de jambe', 'La jambe part de la hanche, le buste reste droit')
const BURPEE = V('burpee', 'Burpee', 'Mains au sol, pieds en arrière, corps droit, puis reviens')
const POMPES = V('pompes', 'Pompes au sol', 'Corps droit de la tête aux talons, coudes à 45°')
const POMPES_CHAISE = V('pompes-chaise', 'Pompes sur une chaise', 'Mains en hauteur, corps droit de la tête aux talons')
const PLANCHE = V('planche', 'Planche', 'Coudes sous les épaules, corps droit, ventre serré')
const HAUTE = V('planche-haute', 'Planche haute', 'Une main touche l’épaule opposée, les hanches ne bougent pas')
const LATERALE = V('planche-laterale', 'Planche latérale', 'Coude sous l’épaule, les hanches montent jusqu’à la ligne droite')
const ROWING = V('rowing', 'Rowing', 'Dos plat, le coude monte le long du corps')
const WOODCHOP = V('woodchop', 'Woodchop', 'De l’épaule à la hanche opposée : pied, bassin et buste tournent ensemble')
const FENTE = V('fente', 'Fente arrière', 'Grand pas en arrière, le genou frôle le sol')
const GOBLET = V('goblet', 'Goblet squat', 'Haltère contre la poitrine, dos droit')
const PONT = V('pont', 'Pont', 'Pousse dans les talons, les hanches montent')
const TROT = V('trot', 'Petit trot', 'Petites foulées sur la plante du pied, les mains restent en garde')
const SQUATJABS = V('squat-jabs', 'Squat, deux jabs', 'Talons au sol en descendant, puis deux jabs légers une fois debout')
const SAUTSJABS = V('sauts-jabs', 'Jumping jacks, jabs', 'Quatre sauts : ouvert, serré, ouvert, serré. Puis deux jabs légers')
const PASJABS = V('pas-jabs', 'Pas de côté, jabs', 'Deux pas à gauche, deux jabs, puis la même chose à droite')
const ASSISJABS = V('assis-jabs', 'Assis, jabs', 'Buste penché en arrière, ventre serré, les poings partent l’un après l’autre')
const MARCHE = V('marche', 'Marche active', 'Un pied toujours au sol, le genou monte à mi-hauteur, les mains restent hautes')
const RAPIDE = V('marche-rapide', 'Marche rapide', 'Sur place : chaque bras avance avec la jambe opposée, épaules relâchées')
const AVAR = V('marche-avant-arriere', 'Marche avant, arrière', 'Deux pas en avant en posant le talon, deux en arrière en posant la pointe')
const DEMI = V('demi-squat', 'Demi-squat', 'Les fesses vont vers la chaise, sans la toucher, talons au sol')
const MUR = V('chaise-mur', 'Chaise contre le mur', 'Le dos reste collé au mur, genoux au-dessus des chevilles')
const COURTE = V('planche-courte', 'Planche courte', 'Avant-bras et genoux au sol, corps droit des épaules aux genoux')
const SERVIETTE = V('serviette', 'Tirage de serviette', 'Les mains tirent vers l’extérieur, les épaules restent basses')
const POIGNETS = V('poignets', 'Poignets', 'Les avant-bras ne bougent pas, les poings dessinent des cercles')
const RESPIRE = V('respiration', 'Respiration', 'Les bras montent quand tu inspires, redescendent plus lentement quand tu souffles')
const ETIR_EPAULES = V('etirement-epaules', 'Étirement des épaules', 'L’avant-bras ramène l’autre bras vers la poitrine, l’épaule reste basse')
const ETIR_HANCHES = V('etirement-hanches', 'Étirement des hanches', 'Le bassin descend et avance, le buste reste droit : ça tire devant la cuisse arrière')
const ETIR_MOLLETS = V('etirement-mollets', 'Étirement des mollets', 'Jambe arrière tendue, le talon descend au sol, puis le bassin avance vers le mur')
const ETIR_AVANTBRAS = V('etirement-avant-bras', 'Étirement des avant-bras', 'Bras tendu, l’autre main ramène doucement les doigts vers toi')
const ETIR_POITRINE = V('etirement-poitrine', 'Étirement de la poitrine', 'Mains jointes dans le dos, les épaules reculent, le bas du dos ne se creuse pas')
const ETIR_CUISSES = V('etirement-cuisses', 'Étirement arrière des cuisses', 'Talon devant, jambe tendue, le bassin recule et le buste se penche, dos plat')
const LENTES = V('pompes-lentes', 'Pompes lentes', 'Trois secondes pour descendre, genoux posés pour remonter')

/** Début de la consigne → la vidéo qui la montre. Du plus précis au plus général. */
export const EXOS: [RegExp, Video][] = [
  [/^Squat, deux jabs/, SQUATJABS], [/^Jumping jacks/, SAUTSJABS], [/^Pas de côté, jabs/, PASJABS], [/^Assis, jabs/, ASSISJABS], [/^Petit trot/, TROT], [/^Pompes lentes/, LENTES],
  [/^Burpees/, BURPEE], [/^Pompes .*(table|chaise)/, POMPES_CHAISE], [/^Pompes :/, POMPES],
  [/^Planche latérale/, LATERALE], [/^Planche haute/, HAUTE], [/^Planche :/, PLANCHE],
  [/^Rowing/, ROWING], [/^Woodchop/, WOODCHOP], [/^Fente arrière/, FENTE], [/^Goblet/, GOBLET], [/^Pont/, PONT],
  [/^(10 squats|Squats lents)/, SQUAT], [/^Montées de genoux/, GENOUX], [/^Talons-fesses/, TALONS],
  [/^Chevilles/, CHEVILLES], [/^Hanches : 10/, HANCHES], [/^Cou/, COU], [/^Épaules : 10 petits/, ROULEPAULES], [/^(Bras|Épaules) : 10/, BRAS], [/^Buste/, BUSTE],
  [/^Chenille/, CHENILLE], [/^Fente et rotation/, FENTEROT], [/^Dos rond/, DOSROND], [/^Balancements/, BALANCE],
  [/^Demi-squats|^10 demi-squats/, DEMI], [/^Chaise contre/, MUR], [/^Planche courte/, COURTE], [/^Tirage/, SERVIETTE], [/^Marche rapide/, RAPIDE], [/^Marche active : deux pas/, AVAR],
  [/^Marche active.*sur place/, MARCHE], [/^Poignets/, POIGNETS], [/^Respire/, RESPIRE], [/^Épaules : un bras/, ETIR_EPAULES], [/^Hanches : grand pas/, ETIR_HANCHES], [/^Mollets/, ETIR_MOLLETS], [/^Poitrine/, ETIR_POITRINE], [/^Avant-bras/, ETIR_AVANTBRAS], [/^Arrière des cuisses/, ETIR_CUISSES],
  [/^Rebonds en garde/, REBONDS], [/^Rebonds simples/, CORDE], [/boxer skip/i, SKIP], [/^Pas chassés/, CHASSES], [/^Pas de côté lents/, LATERAL],
]
Object.assign(VIDEOS, {
  buste: [BUSTE], corde: [CORDE, SKIP], cardio: [TROT, GENOUX, TALONS, REBONDS, CHASSES],
  mobil: [CHEVILLES, HANCHES, POIGNETS, COU, ROULEPAULES, BRAS, BUSTE, SQUAT, CHENILLE, FENTEROT, DOSROND, BALANCE],
  renfo: [SQUATJABS, SAUTSJABS, PASJABS, ASSISJABS, BURPEE, POMPES_CHAISE, POMPES, PLANCHE, ROWING, FENTE, LATERALE, WOODCHOP, GOBLET, HAUTE, PONT],
})

/** La vidéo d'un exercice d'échauffement ou de renfo, d'après le texte de sa consigne */
export const exoDe = (x: string): Video | undefined => EXOS.find(([r]) => r.test(x))?.[1]
/** Toutes les vidéos d'exercice, pour les tests */
export const EXO_VIDEOS = EXOS.map(e => e[1])
/** Une clé, ou plusieurs séparées par « + » : les vidéos dans cet ordre */
export const videosOf = (k?: string | null): Video[] => (k ?? '').split('+').flatMap(x => VIDEOS[x] ?? [])

/** Fiche d'un geste : sur place d'abord, puis le même avec un pas */
export const FICHE: Record<string, string> = {
  direct: 'direct+directav+recdir', djab: 'djab+djabav', undeux: 'undeux+undeuxav', jabcorps: 'jabcorps+jabcorpsav', c123: 'c123+c123av', hook3: 'hook3+hookav', hook4: 'hook4+hook4av', body3: 'body3+body3av',
  slipin: 'slipin+intav', roll: 'roll+rollpas', contre2: 'contre2+contre2av', feinte2: 'feinte2+feinte12',
}
