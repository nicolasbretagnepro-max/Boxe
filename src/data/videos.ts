/** Vidéos créées pour l'app (mannequin 3D), hébergées avec elle dans public/videos */
export type Video = { src: string; nom: string; t: string; /** trois vues synchronisées dans l'image : corps entier, pieds, dessus */ vues?: boolean }
const V = (src: string, nom: string, t: string): Video => ({ src, nom, t })
const V3 = (src: string, nom: string, t: string): Video => ({ src, nom, t, vues: true })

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
const HOOK3 = V3('crochet', 'Crochet avant', 'Vitesse réelle, puis ralenti. En bas : les pieds, et la vue de dessus. En vert : ce qui travaille')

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
  hook3: [HOOK3],
  esquive: [ESQG, ESQD],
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
/* ---------- Échauffement, corde et renfo ---------- */
const E = (src: string, nom: string, t: string) => V3(src, nom, t)
const CORDE = E('corde', 'Rebond simple', 'Sauts de 2-3 cm, les poignets tournent la corde')
const SKIP = E('boxer-skip', 'Boxer skip', 'D’un pied sur l’autre, un tour de corde par appui')
const GENOUX = E('genoux', 'Montées de genoux', 'Le genou monte à hauteur de hanche, le buste reste droit')
const TALONS = E('talons', 'Talons-fesses', 'Le talon remonte vers la fesse, le genou reste sous la hanche')
const REBONDS = E('rebonds', 'Rebonds en garde', 'En avant, en arrière, à gauche, à droite : les pieds gardent leur écart')
const CHEVILLES = E('chevilles', 'Chevilles', 'La pointe reste au sol, le talon dessine un cercle')
const HANCHES = E('hanches', 'Hanches', 'Le bassin dessine un grand cercle, les épaules restent au-dessus des pieds')
const BRAS = E('bras', 'Bras', 'Grands cercles, bras souples, buste immobile')
const BUSTE = E('buste', 'Buste', 'Les épaules tournent, le bassin presque pas, les bras suivent')
const SQUAT = E('squat', 'Squat', 'Les fesses partent en arrière, les talons restent au sol')
const CHENILLE = E('chenille', 'Chenille', 'Les mains avancent une par une jusqu’à la planche, puis reviennent')
const FENTEROT = E('fente-rotation', 'Fente et rotation', 'Le buste tourne vers la jambe avant, le bassin ne bouge pas')
const DOSROND = E('dos-rond', 'Dos rond, dos creux', 'Le dos s’arrondit vers le plafond, puis se creuse')
const BALANCE = E('balancements', 'Balancements de jambe', 'La jambe part de la hanche, le buste reste droit')
const BURPEE = E('burpee', 'Burpee', 'Mains au sol, pieds en arrière, corps droit, puis reviens')
const POMPES = E('pompes', 'Pompes au sol', 'Corps droit de la tête aux talons, coudes à 45°')
const POMPES_CHAISE = E('pompes-chaise', 'Pompes sur une chaise', 'Mains en hauteur, corps droit de la tête aux talons')
const PLANCHE = E('planche', 'Planche', 'Coudes sous les épaules, corps droit, ventre serré')
const HAUTE = E('planche-haute', 'Planche haute', 'Une main touche l’épaule opposée, les hanches ne bougent pas')
const LATERALE = E('planche-laterale', 'Planche latérale', 'Coude sous l’épaule, les hanches montent jusqu’à la ligne droite')
const ROWING = E('rowing', 'Rowing', 'Dos plat, le coude monte le long du corps')
const WOODCHOP = E('woodchop', 'Woodchop', 'De l’épaule à la hanche opposée : pied, bassin et buste tournent ensemble')
const FENTE = E('fente', 'Fente arrière', 'Grand pas en arrière, le genou frôle le sol')
const GOBLET = E('goblet', 'Goblet squat', 'Haltère contre la poitrine, dos droit')
const PONT = E('pont', 'Pont', 'Pousse dans les talons, les hanches montent')

/** Début de la consigne → la vidéo qui la montre. Du plus précis au plus général. */
const EXOS: [RegExp, Video][] = [
  [/^Burpees/, BURPEE], [/^Pompes .*(table|chaise)/, POMPES_CHAISE], [/^Pompes/, POMPES],
  [/^Planche latérale/, LATERALE], [/^Planche haute/, HAUTE], [/^Planche/, PLANCHE],
  [/^Rowing/, ROWING], [/^Woodchop/, WOODCHOP], [/^Fente arrière/, FENTE], [/^Goblet/, GOBLET], [/^Pont/, PONT],
  [/^(10 s|S)quats/, SQUAT], [/^Montées de genoux/, GENOUX], [/^Talons-fesses/, TALONS],
  [/^Chevilles/, CHEVILLES], [/^Hanches/, HANCHES], [/^(Bras|Épaules) :/, BRAS], [/^Buste/, BUSTE],
  [/^Chenille/, CHENILLE], [/^Fente et rotation/, FENTEROT], [/^Dos rond/, DOSROND], [/^Balancements/, BALANCE],
  [/^Rebonds en garde/, REBONDS], [/^Rebond simple/, CORDE], [/boxer skip/i, SKIP], [/^Pas (chassés|de côté)/, LATERAL],
]
/** En cours de calcul : retirées de l'app tant que le fichier n'est pas là */
const ATTENTE = new Set('corde boxer-skip genoux talons rebonds chevilles hanches bras buste squat chenille fente-rotation dos-rond balancements burpee pompes pompes-chaise planche planche-haute planche-laterale rowing woodchop fente goblet pont'.split(' '))
const pret = (v: Video) => !ATTENTE.has(v.src)
Object.assign(VIDEOS, {
  corde: [CORDE, SKIP], cardio: [SKIP, GENOUX, TALONS, REBONDS, LATERAL],
  mobil: [CHEVILLES, HANCHES, BRAS, BUSTE, SQUAT, CHENILLE, FENTEROT, DOSROND, BALANCE],
  renfo: [BURPEE, POMPES_CHAISE, POMPES, PLANCHE, ROWING, FENTE, LATERALE, WOODCHOP, GOBLET, HAUTE, PONT],
})
for (const k in VIDEOS) VIDEOS[k] = VIDEOS[k].filter(pret)

/** La vidéo d'un exercice d'échauffement ou de renfo, d'après le texte de sa consigne */
export const exoDe = (x: string): Video | undefined => { const v = EXOS.find(([r]) => r.test(x))?.[1]; return v && pret(v) ? v : undefined }
/** Toutes les vidéos d'exercice, pour les tests */
export const EXO_VIDEOS = EXOS.map(e => e[1]).filter(pret)
export const videosOf = (k?: string | null): Video[] => (k ? VIDEOS[k] ?? [] : [])
