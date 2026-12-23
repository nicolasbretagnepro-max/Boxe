import type { Rythme } from '../logic/state'
import type { Step } from './types'

/** Annonces du shadow : ce que l'app dit, et comment réagir. À l'oreille, deux annonces ne doivent jamais se confondre. */
export const ANNONCES: Record<string, { mot: string; aide: string; dit?: string }> = {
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
  pare: { mot: 'Pare !', aide: 'Petite tape du gant droit, puis ton jab' },
  pare2: { mot: 'Pare !', aide: 'Petite tape du gant droit, puis ton direct' },
  bloque: { mot: 'Bloque !', aide: 'Gant à la tempe, puis ton jab' },
  esqd: { mot: 'Esquive à droite !', aide: 'Puis ton direct' },
  esqg: { mot: 'Esquive à gauche !', aide: 'Puis retour en garde' },
  esqg3: { mot: 'Esquive à gauche !', aide: 'Puis ton crochet avant' },
  sors: { mot: 'Sors !', aide: 'Pivot ou pas sur le côté' },
}

/** Annonces de chaque round, d'après sa consigne. Un round « Libre » n'en a jamais : c'est là qu'on décide seul. */
export const PAR_ROUND: Record<string, string[]> = {
  // séance 1 : déplacements seulement
  'Ton adversaire imaginaire avance : tu recules. Il recule : tu avances.': ['avance', 'recule'],
  'Alterne : trois pas lents, trois pas vifs.': ['avance', 'recule', 'stop'],
  'Tous les 5 pas, fige-toi et contrôle ta garde.': ['avance', 'recule', 'stop'],
  // séance 2
  'Il tourne autour de toi : pas latéraux et pivots pour rester face à lui.': ['gauche', 'droite', 'pivot'],
  'Il avance : jamais plus de 2 pas en ligne droite, puis côté ou pivot.': ['avance', 'gauche', 'droite', 'pivot'],
  // séance 3 : un seul coup, le jab
  'Il est immobile : entre avec un jab en avançant, ressors de 2 pas.': ['entre', 'jab'],
  'Il lance un jab : parade, puis ton jab.': ['pare', 'jab', 'avance'],
  // séance 4
  'Il avance : recule en jab, sors en pivot après 2 ou 3 pas.': ['freine', 'pivot', 'jab'],
  'Il attaque : blocage ou parade, puis double jab.': ['bloque', 'pare', 'djab'],
  // séance 5
  'Jabs pour mesurer, un direct quand il est à portée.': ['jab', 'direct', 'avance'],
  'Il lance un jab : esquive à droite, puis ton direct.': ['esqd', 'jab', 'direct'],
  // séance 6
  'Il est immobile : entre au jab, 1-2, sors en pivot.': ['entre', 'undeux', 'pivot'],
  'Il répond à ton 1-2 : esquive, puis sors sur le côté.': ['undeux', 'esqd', 'esqg', 'sors'],
  // séance 7
  'Il avance : jab en reculant, puis sors en pivot.': ['freine', 'pivot', 'undeux'],
  'Il attaque : parade ou esquive, puis 1-2 et sortie.': ['pare', 'esqd', 'undeux', 'sors'],
  // à la carte
  'Il lance un jab : esquive à droite, direct.': ['esqd', 'avance', 'jab'],
  'Il lance un 1-2 : esquive à droite, puis à gauche, crochet avant.': ['esqd', 'esqg3', 'sors'],
  'Il est immobile : 1-1-2 ou feinte pour entrer, sors en jab.': ['c112', 'feinte', 'sors'],
  'Il jabe : parade, direct. Réponds aussi par un jab au corps.': ['pare2', 'corps', 'sors'],
}

/** Secondes entre deux annonces */
export const RYTHMES: Record<Rythme, { nom: string; s: number }> = {
  lent: { nom: 'Lent', s: 10 },
  moyen: { nom: 'Moyen', s: 7 },
  vif: { nom: 'Vif', s: 4.5 },
  non: { nom: 'Coupé', s: 0 },
}

/** Annonces possibles à ce round. Le bilan filmé n'en a pas : il montre ce que tu fais seul. */
export const annoncesDe = (p: Step, round: number): string[] =>
  (p.pk === 'situation' && !p.filmAll && PAR_ROUND[p.rt?.[round - 1] ?? '']) || []

export const aDesAnnonces = (p: Step) => Array.from({ length: p.n }, (_, k) => annoncesDe(p, k + 1)).some(x => x.length > 0)

/** Une annonce au hasard, jamais deux fois la même de suite */
export const tire = (possibles: string[], avant: string | null, hasard = Math.random()): string => {
  const l = possibles.length > 1 ? possibles.filter(x => x !== avant) : possibles
  return l[Math.min(l.length - 1, Math.floor(hasard * l.length))]
}
