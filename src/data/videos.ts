/** Démos vidéo. En priorité les courtes vidéos en français de la chaîne OneTwo (youtube.com/@onetwoboxe),
 *  puis, pour ce qu'elle ne couvre pas (appuis, défense), des vidéos en anglais. */
export interface Video { t: string; url: string; lang: 'fr' | 'en'; yt?: string; short?: boolean }

const S = (id: string, t: string): Video => ({ t, url: `https://youtube.com/shorts/${id}`, lang: 'fr', yt: id, short: true })
const TJ = 'kKDHdsVN0b8', FW = 'zhWfajP4EVU'
const Y = (id: string, t: string, start?: number): Video =>
  ({ t, url: `https://youtu.be/${id}${start ? `?t=${start}` : ''}`, lang: 'en', yt: id + (start ? `?start=${start}` : '') })
const W = (url: string, t: string): Video => ({ t, url, lang: 'en' })

export const VIDEOS: Record<string, Video> = {
  // OneTwo, en français
  erreurs: S('KlnY7K6F-z0', '3 erreurs de débutant et leur correction'),
  premier12: S('K0Rdwx3CT7o', 'Ton premier round : le 1-2'),
  debut12: S('be0s7uDYZkk', 'Débutant : le 1-2 pendant 10 secondes'),
  rythme12: S('eRfAZD3KKCg', '20 coups en 10 secondes (1-2-1-2)'),
  six: S('m2bhGWzo4UM', 'Les 6 coups de la boxe'),
  crochet3: S('8rT937pP8wM', 'Le crochet avant en 3 repères, au ralenti'),
  speccrochet: S('pin6A1YQrSY', 'Spécial crochet : suis les annonces'),
  crochetdabord: S('gobDQ4HWANY', 'Le crochet d’abord : l’échelle de combos'),
  directdabord: S('e4H2zg7GzvE', 'Le direct d’abord : l’échelle de combos'),
  specupper: S('9g608bq6M_8', 'Spécial uppercut : suis les annonces'),
  jabupper: S('XP_CCpG8k5s', 'Jab, uppercut : tu suis jusqu’où ?'),
  c1632: S('muAwofkr0B4', 'L’uppercut caché derrière le jab (1-6-3-2)'),
  c1232: S('rVvL_jhlnbc', 'Combo du jour : 1-2-3-2, à refaire 10 fois'),
  c1232b: S('c3spfriLlvk', 'Tu tiens le rythme ? 1-2-3-2 en boucle'),
  c232: S('BUFgRxrigmI', 'Bats 15 coups en 2-3-2'),
  echelle: S('gNtwaSu1JcY', 'Échelle de combos : de 2 à 5 coups'),
  roundmix: S('QNR6bR7F0lQ', 'Round mix : suis les annonces du coach'),
  roundpiege: S('OdkBUy1dDZM', 'Round piège : suis les annonces'),
  annonces4: S('5V7dz-48pBw', 'Suis les annonces : 4 combos'),
  annonces5: S('jBa1aELcR_A', 'Suis les annonces : 5 combos'),
  avance: S('iXF01oTXjHg', 'Niveau avancé : 3 combos longs'),
  // en anglais, faute d'équivalent en français
  g: Y(TJ, 'La garde, Tony Jeffries (anglais)', 62),
  pa: Y(TJ, 'Pas avant et arrière (anglais)', 135),
  la: Y(TJ, 'Pas latéraux (anglais)', 159),
  er: Y('jXfyJP2oGMc', '4 erreurs d’appuis (anglais)'),
  bx: Y(FW, 'Appuis avec repères au sol (anglais)', 48),
  pp: Y(FW, 'Pas, coup, pivot (anglais)', 105),
  pv: W('https://www.myboxingcoach.com/footwork-the-pivot/', 'Le pivot pas à pas (anglais, photos)'),
  jb: Y('iWZcpUbIf5U', 'Le jab, Tony Jeffries (anglais)'),
  j30: Y(TJ, 'Le jab en 30 s (anglais)', 183),
  jx: W('https://expertboxing.com/how-to-throw-a-jab', 'Guide du jab (anglais, photos)'),
  dj: W('https://myboxingcoach.com/boxing-combinations-double-jab', 'Le double jab (anglais)'),
  rp: W('https://blog.joinfightcamp.com/training/how-to-jump-rope-like-a-boxer-for-beginners', 'La corde comme un boxeur (anglais)'),
}

/** Vidéos en français ajoutées automatiquement selon le geste ou la notion */
export const FR_FOR: Record<string, string[]> = {
  garde: ['erreurs'], test: ['erreurs'], pas: ['erreurs'],
  jab: ['premier12', 'six'], jabav: ['premier12'], djab: ['rythme12'],
  direct: ['premier12', 'directdabord'], undeux: ['premier12', 'debut12', 'rythme12'], c12: ['premier12', 'debut12', 'rythme12'],
  hook3: ['crochet3', 'speccrochet'], hook4: ['speccrochet', 'crochetdabord'], body3: ['speccrochet'],
  upper5: ['specupper', 'jabupper'], upper6: ['specupper', 'jabupper'],
  c123: ['c1232', 'c1232b'], c1632: ['c1632'], roll32: ['c232'],
  shadow: ['roundmix', 'annonces4'],
}

/** Liste finale : français d'abord, sans doublon, 3 au maximum */
export function videosFor(keys: (string | undefined)[], max = 3): Video[] {
  const seen = new Set<string>()
  const all = keys.filter(Boolean).map(k => VIDEOS[k!]).filter(v => v && !seen.has(v.url) && seen.add(v.url))
  return [...all.filter(v => v.lang === 'fr'), ...all.filter(v => v.lang === 'en')].slice(0, max)
}
