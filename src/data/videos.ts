/** Vidéos créées pour l'app (mannequin 3D), hébergées avec elle dans public/videos */
export type Video = {
  src: string
  nom: string
  t: string
  /** vidéo à trois vues dans la même image (corps en haut, pieds en bas à gauche, dessus en bas à droite) : le lecteur affiche un bouton pour changer de vue */
  vues?: true
}
const V = (src: string, nom: string, t: string): Video => ({ src, nom, t })

const GARDE = V('garde', 'Garde', 'La garde, vue sous tous les angles')
const PAS = V('pas', 'Avant / arrière', 'De profil, de dessus, puis à vitesse réelle. En blanc : les pieds au départ')
const LATERAL = V('lateral', 'Latéral', 'De face, de dessus, puis à vitesse réelle. En blanc : les pieds au départ')
const JAB = V('jab', 'Jab', 'Avec un petit pas avant : ralentis, puis vitesse réelle')
const JABREC = V('jabrec', 'En reculant', 'Le pied arrière recule et le jab part en même temps ; le pied avant revient avec le poing')
const DJAB = V('djab', 'Double jab', 'Un jab court, un jab complet, un petit pas à chaque fois')
const DIRECT = V('direct', 'Direct', 'Talon, hanche, puis bras')
const UNDEUX = V('undeux', '1-2 + pas arrière', 'Ralenti, puis vitesse réelle')
const PIVOT = V('pivot', 'Pivot', 'De dessus, de trois-quarts, puis deux pivots à vitesse réelle. En blanc : les pieds au départ')
const ESQG = V('esquive', 'À gauche', 'Épaules vers la gauche. Contre son direct (extérieure) ou son jab (intérieure)')
const ESQD = V('esquive-droite', 'À droite', 'Épaules vers la droite. Contre son jab (extérieure) ou son direct (intérieure)')
const HOOK3 = V('crochet', 'Crochet avant', 'De face, de dos, puis à vitesse réelle')

/** clé = geste d'une séance ou notion de la bibliothèque */
export const VIDEOS: Record<string, Video[]> = {
  garde: [GARDE],
  pas: [PAS],
  lateral: [LATERAL],
  carre: [PAS, LATERAL],
  jab: [JAB],
  jabav: [JAB],
  jabrec: [JABREC],
  djab: [DJAB],
  direct: [DIRECT],
  undeux: [UNDEUX],
  c12: [UNDEUX],
  c12pas: [UNDEUX],
  hook3: [HOOK3],
  esquive: [ESQG, ESQD],
  // un seul côté, pour les exercices qui n'en travaillent qu'un
  esqd: [ESQD],
  esqg: [ESQG],
  jabcorps: [V('jabcorps', 'Jab au corps', 'Les genoux descendent, l’épaule arrive à hauteur de la cible')],
  c112: [V('c112', '1-1-2', 'Deux petits pas avec les jabs, puis le direct')],
  c121: [V('c121', '1-2-1', 'Le dernier jab part en même temps que le pied arrière recule')],
  parade2: [V('parade2', 'Parade, direct', 'La même main dévie son jab, puis passe par-dessus son bras')],
  feinte2: [V('feinte2', 'Feinte, direct', 'Il avance la main pour parer : le direct passe dans l’ouverture')],
  contre2: [ESQD, DIRECT],
  contre3: [ESQG, HOOK3],
  upper6: [V('uppercut', 'Uppercut arrière', 'De profil, de face, puis à vitesse réelle')],
  slipout: [ESQG, ESQD],
  slipin: [ESQG, ESQD],
  block: [V('blocage', 'Blocage', 'Contre son crochet avant : le gant colle à la tempe, le buste absorbe')],
  parry: [V('parade', 'Parade', 'Contre son jab : une petite tape du gant droit, de droite à gauche')],
  roll: [V('rouler', 'Rouler', 'Sous son crochet avant : la tête dessine un U de gauche à droite')],
  body3: [V('corps3', 'Crochet au corps', 'Crochet avant au foie : les genoux descendent, puis la hanche tourne')],
  c123: [V('c123', '1-2-3', 'De face, de dos, puis à vitesse réelle')],
  retrait: [V('retrait', 'Retrait', 'Contre son jab : le poids passe derrière, les pieds ne bougent pas')],
  esq4: [V('esq21', 'Contre au corps', 'Ton exercice du 21/12 : esquive et pas ensemble, pivot, crochet sous son bras')],
  pivot: [PIVOT],
  jabpivot: [V('jabpivot', 'Jab + pivot', 'Le poing revient d’abord, puis pivot de 45°')],
  c12piv: [V('c12piv', '1-2 + pivot', 'Les poings reviennent, puis pivot. En blanc : les pieds au départ')],
  roll32: [V('rouler32', 'Rouler, 3, 2', 'Sous son crochet arrière, de droite à gauche, puis crochet avant et direct')],
  c1632: [V('c1632', '1-6-3-2', 'De face, de profil, puis à vitesse réelle')],
  hook4: [V('crochet4', 'Crochet arrière', 'De face, d’en haut, puis à vitesse réelle')],
  upper5: [V('uppercut5', 'Uppercut avant', 'De profil, de trois-quarts, puis à vitesse réelle')],
}
export const videosOf = (k?: string | null): Video[] => (k ? VIDEOS[k] ?? [] : [])
