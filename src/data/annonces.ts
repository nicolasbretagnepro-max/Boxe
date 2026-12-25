import type { Rythme } from '../logic/state'
import type { Step } from './types'

/** Annonces du shadow : ce que l'app dit, et comment réagir. À l'oreille, deux annonces ne doivent jamais se confondre. */
export const ANNONCES: Record<string, { mot: string; aide: string; dit?: string }> = {
  mains: { mot: 'Mains hautes !', aide: 'D’un seul coup, puis relâche les bras' },
  avance: { mot: 'Il avance', aide: "Recule d'un pas, garde haute" },
  recule: { mot: 'Il recule', aide: "Avance d'un pas, garde haute" },
  stop: { mot: 'Stop !', aide: 'Fige-toi 1 seconde et contrôle ta garde' },
  gauche: { mot: 'À gauche !', aide: "Le pied gauche part d'abord" },
  droite: { mot: 'À droite !', aide: "Le pied droit part d'abord" },
  pivot: { mot: 'Pivot !', aide: 'Sur la plante du pied avant' },
  jab: { mot: 'Jab !', aide: 'Puis la main revient à la joue' },
  entre: { mot: 'Entre !', aide: 'Jab en avançant, puis ressors' },
  freine: { mot: 'Il avance', aide: 'Jab en reculant' },
  djab: { mot: 'Double jab !', aide: 'Un court, puis un complet' },
  direct: { mot: 'Direct !', aide: 'Le talon tourne, le bras part en dernier' },
  undeux: { mot: '1-2 !', aide: 'Puis les deux mains reviennent', dit: 'Un, deux !' },
  c112: { mot: '1-1-2 !', aide: 'Deux jabs, puis le direct', dit: 'Un, un, deux !' },
  feinte: { mot: 'Feinte !', aide: 'Un début de jab, puis le direct' },
  corps: { mot: 'Au corps !', aide: 'Fléchis les genoux, puis jab au corps' },
  foie: { mot: 'Au foie !', aide: 'Fléchis les genoux, puis crochet avant au corps' },
  pare: { mot: 'Pare !', aide: 'Petite tape du gant droit, puis ton jab' },
  pare2: { mot: 'Pare !', aide: 'Petite tape du gant droit, puis ton direct' },
  bloque: { mot: 'Bloque !', aide: 'Gant à la tempe, puis ton jab' },
  esqd: { mot: 'Esquive à droite !', aide: 'Puis ton direct' },
  esqg: { mot: 'Esquive à gauche !', aide: 'Puis retour en garde' },
  esqg3: { mot: 'Esquive à gauche !', aide: 'Puis ton crochet avant' },
  // une attaque précise : à toi de choisir la bonne défense
  sonjab: { mot: 'Son jab !', aide: 'Petite tape du gant droit, puis ton jab' },
  sonjab2: { mot: 'Son jab !', aide: 'Petite tape du gant droit, puis ton direct' },
  sonjab12: { mot: 'Son jab !', aide: 'Petite tape du gant droit, puis ton 1-2' },
  sonjabr: { mot: 'Son jab !', aide: 'Recule le buste, puis ton direct' },
  soncrochet: { mot: 'Son crochet !', aide: 'Gant à la tempe, puis ton jab' },
  soncrochet3: { mot: 'Son crochet !', aide: 'Gant à la tempe, puis ton crochet' },
  soncrochetd: { mot: 'Son crochet !', aide: 'Passe dessous, puis réponds' },
  sonjabe: { mot: 'Son jab !', aide: 'Esquive à droite, puis retour en garde' },
  sonjabi: { mot: 'Son jab !', aide: 'Esquive à gauche, puis ton crochet avant' },
  sondirecte: { mot: 'Son direct !', aide: 'Épaule haute, puis ton direct' },
  sondirect: { mot: 'Son direct !', aide: 'Esquive à gauche, puis retour en garde' },
  crochet: { mot: 'Crochet !', aide: 'La hanche lance, la main droite reste à la joue' },
  c123: { mot: '1-2-3 !', aide: 'Puis les deux mains reviennent', dit: 'Un, deux, trois !' },
  c34: { mot: '3-4 !', aide: 'Crochet avant, puis crochet arrière', dit: 'Trois, quatre !' },
  c12pas: { mot: '1-2, recule !', aide: 'Mains revenues, puis un pas arrière', dit: 'Un, deux, recule !' },
  c12cote: { mot: '1-2, côté !', aide: 'Mains revenues, puis un pas de côté', dit: 'Un, deux, de côté !' },
  c12piv: { mot: '1-2, pivote !', aide: 'Mains revenues, puis pivot', dit: 'Un, deux, pivote !' },
  uppercut: { mot: 'Uppercut !', aide: 'Avant ou arrière, la main ne descend pas' },
  dessous: { mot: 'Dessous !', aide: 'Un U avec la tête, puis retour en garde' },
  retrait: { mot: 'Retrait !', aide: 'Poids derrière, puis ton direct' },
  sors: { mot: 'Sors !', aide: 'Change de place, garde haute' },
  // changer de rythme
  vite: { mot: 'Vite !', aide: 'Trois coups rapides, puis redescends' },
  calme: { mot: 'Calme !', aide: 'Des petits pas, souffle' },
}

/** Séance libre : ce qu'on peut cocher. [annonces, geste qui dit où tu en es, nom] */
export const LIBRE: { k: string; a: string[]; g: string; nom: string }[] = [
  { k: 'pas', a: ['avance', 'recule'], g: 'pas', nom: 'Avancer, reculer' },
  { k: 'pivot', a: ['pivot'], g: 'pivot', nom: 'Pivot' },
  { k: 'jab', a: ['jab'], g: 'jab', nom: 'Jab' },
  { k: 'djab', a: ['djab'], g: 'djab', nom: 'Double jab' },
  { k: 'parry', a: ['pare'], g: 'parry', nom: 'Parade' },
  { k: 'block', a: ['bloque'], g: 'block', nom: 'Blocage' },
  { k: 'direct', a: ['direct'], g: 'direct', nom: 'Direct' },
  { k: 'undeux', a: ['undeux'], g: 'undeux', nom: '1-2' },
  { k: 'c12pas', a: ['c12pas'], g: 'c12pas', nom: '1-2, pas arrière' },
  { k: 'c12piv', a: ['c12piv'], g: 'c12piv', nom: '1-2, pivot' },
  { k: 'esquive', a: ['esqd', 'esqg'], g: 'esquive', nom: 'Esquives' },
  { k: 'hook3', a: ['crochet'], g: 'hook3', nom: 'Crochet avant' },
  { k: 'body3', a: ['foie'], g: 'body3', nom: 'Crochet au corps' },
  { k: 'hook4', a: ['c34'], g: 'hook4', nom: '3-4' },
  { k: 'c123', a: ['c123'], g: 'c123', nom: '1-2-3' },
  { k: 'roll', a: ['dessous'], g: 'roll', nom: 'Passer dessous' },
  { k: 'jabcorps', a: ['corps'], g: 'jabcorps', nom: 'Jab au corps' },
  { k: 'retrait', a: ['retrait'], g: 'retrait', nom: 'Retrait' },
  { k: 'uppercut', a: ['uppercut'], g: 'upper6', nom: 'Uppercuts' },
]

/** Secondes entre deux annonces */
export const RYTHMES: Record<Rythme, { nom: string; s: number }> = {
  lent: { nom: 'Lent', s: 7 },
  moyen: { nom: 'Moyen', s: 5 },
  vif: { nom: 'Vif', s: 3.5 },
  non: { nom: 'Coupé', s: 0 },
}

/**
 * Secondes entre deux annonces pour cet exercice. Pendant le geste du jour, elles sont l'exercice :
 * on ne les coupe pas, et elles reviennent assez vite pour vraiment répéter le geste.
 */
export const cadence = (p: Step, calls: Rythme): number =>
  p.pk === 'repeter' ? Math.min(5, RYTHMES[calls].s || 5) : RYTHMES[calls].s

/** Annonces possibles à ce round. Un round libre n'en a jamais : c'est là qu'on décide seul. */
export const annoncesDe = (p: Step, round: number): string[] => p.annonces ?? p.rounds?.[round - 1]?.ann ?? []

export const aDesAnnonces = (p: Step) => Array.from({ length: p.n }, (_, k) => annoncesDe(p, k + 1)).some(x => x.length > 0)

/** Une annonce au hasard, jamais deux fois la même de suite */
export const tire = (possibles: string[], avant: string | null, hasard = Math.random()): string => {
  const l = possibles.length > 1 ? possibles.filter(x => x !== avant) : possibles
  return l[Math.min(l.length - 1, Math.floor(hasard * l.length))]
}
