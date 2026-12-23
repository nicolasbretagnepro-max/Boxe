/** Vidéos créées pour l'app (mannequin 3D), hébergées avec elle dans public/videos */
export type Video = { src: string; nom: string; t: string }
const V = (src: string, nom: string, t: string): Video => ({ src, nom, t })

const GARDE = V('garde', 'Garde', 'La garde, vue sous tous les angles')
const PAS = V('pas', 'Avant / arrière', 'De profil, de dessus, puis à vitesse réelle. En blanc : les pieds au départ')
const LATERAL = V('lateral', 'Latéral', 'De face, de dessus, puis à vitesse réelle. En blanc : les pieds au départ')
const JAB = V('jab', 'Jab', 'Avec un petit pas avant : ralentis, puis vitesse réelle')
const JABREC = V('jabrec', 'En reculant', 'Le pied arrière se pose, le jab part, le pied avant revient avec le poing')
const DJAB = V('djab', 'Double jab', 'Un jab court, un jab complet, un petit pas à chaque fois')
const DIRECT = V('direct', 'Direct', 'Talon, hanche, puis bras')
const UNDEUX = V('undeux', '1-2 + pas arrière', 'Ralenti, puis vitesse réelle')
const ESQG = V('esquive', 'À gauche', 'Contre son direct (extérieure) ou son jab (intérieure). En blanc : le coup évité')
const ESQD = V('esquive-droite', 'À droite', 'Contre son jab (extérieure) ou son direct (intérieure). En blanc : le coup évité')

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
  hook3: [V('crochet', 'Crochet avant', 'De face, de dos, puis à vitesse réelle')],
  upper6: [V('uppercut', 'Uppercut arrière', 'De profil, de face, puis à vitesse réelle')],
  slipout: [ESQG, ESQD],
  slipin: [ESQG, ESQD],
  esq4: [V('esq4', 'Exercice du 21/12', 'Esquive, pas, pivot, crochet au corps')],
}
export const videosOf = (k?: string | null): Video[] => (k ? VIDEOS[k] ?? [] : [])
