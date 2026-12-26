// @ts-ignore : module de Node, présent quand les tests tournent
import { createHash } from 'node:crypto'
// @ts-ignore
import { existsSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { NOTIONS } from './notions'
import { demosDe, SEANCES } from './seances'
import type { Round } from './types'
import { FICHE, VIDEOS, videosOf } from './videos'

/**
 * Ce que dit l'app = ce que montre la vidéo.
 * outils/video3d/mesures.json contient, pour chaque vidéo, ce que fait vraiment le mannequin : pas (en cm), rotation, coups.
 */
type Mesure = { geste: string; sig: string; pied: Record<'avant' | 'arriere', Record<'av' | 'rec' | 'g' | 'd', number>>; tourne: number; tete: { bas: number }; coups: { main: 'gauche' | 'droite'; type: string; cible: 'corps' | 'visage' }[] }
const M: Record<string, Mesure> = JSON.parse(readFileSync('outils/video3d/mesures.json', 'utf8'))
const m = (src: string) => { expect(M[src], `${src} : pas de mesure, lancer outils/video3d/mesures.py`).toBeTruthy(); return M[src] }
/** les deux pieds se déplacent : un appui du pied avant seul n'est pas un pas */
const deux = (x: Mesure, k: 'av' | 'rec' | 'g' | 'd') => Math.min(x.pied.avant[k], x.pied.arriere[k])
const avance = (x: Mesure) => deux(x, 'av'), recule = (x: Mesure) => deux(x, 'rec'), cote = (x: Mesure) => Math.max(deux(x, 'g'), deux(x, 'd')), tourne = (x: Mesure) => Math.abs(x.tourne)
/** le mannequin change de place, même un peu */
const bouge = (x: Mesure) => Math.max(avance(x), recule(x), cote(x)) >= 3 || tourne(x) >= 10
/** 1 jab, 2 direct, 3 crochet avant, 4 crochet arrière, 5 uppercut avant, 6 uppercut arrière */
const numeros = (x: Mesure) => x.coups.map(c => ({ D: 1, C: 3, U: 5 }[c.type[0]] ?? 0) + (c.main === 'droite' ? 1 : 0)).join('')
const corps = (x: Mesure) => x.coups.some(c => c.cible === 'corps')

/** mots qui disent qu'on change de place */
const DEPLACE = /\bpas\b|avan(ce|çant)|recul|rentre|\bentrer\b|\bentre\b (?!ses|tes|les|deux|chaque|de)|\bsor[st]|ressor|bouge|approche|pivot|tourne|change (de place|d’angle|de côté)|place|côté|carré|coin|continue|dehors|diagonale|appui/i
/** ses coups à lui ne sont pas les tiens */
const lui = (t: string) => t.replace(/\bil (avance|recule|jabe|fait 1-2)\b|croire au jab|(son|ses) (direct|jab)s?, (son|ses) (direct|jab)s?/gi, '').replace(/(contre )?\b(son|ses)( long)? (jab|direct|crochet|1-2)s?( avant| arrière| du droit)?/gi, '')
const tousRounds = SEANCES.flatMap(s => [...s.prepa, ...s.geste.rounds, ...s.suite.rounds.map(r => ({ ...r, demo: r.demo ?? s.suite.g, titre: s.suite.t }))].map(r => ({ s, r: r as Round & { titre?: string }, films: videosOf(r.demo) })))
const videos = [...new Map(Object.values(VIDEOS).flat().map(v => [v.src, v])).values()]
/** seules les vidéos de boxe : l'échauffement et le renfo ont leur propre test */
const EXERCICES = ['corde', 'cardio', 'mobil', 'renfo'].flatMap(k => VIDEOS[k]).map(v => v.src)
const boxe = videos.filter(v => M[v.src] && !EXERCICES.includes(v.src) && (M[v.src].coups.length || bouge(M[v.src])))

/** empreinte d'un geste et de tous les fichiers qu'il nomme : même calcul que signature() dans outils/video3d/mesures.py */
const lus = new Map<string, { brut: Uint8Array; mots: string[] } | null>()
const lire = (f: string) => {
  if (!lus.has(f)) { const p = `outils/video3d/${f}.py`, brut = existsSync(p) ? readFileSync(p) : null; lus.set(f, brut && { brut, mots: [...new Set<string>(brut.toString('utf8').match(/[A-Za-z_0-9]+/g) ?? [])] }) }
  return lus.get(f)
}
const signature = (g: string) => {
  const vus = new Set<string>(), file = [g]
  while (file.length) { const f = file.pop()!; if (vus.has(f)) continue; const l = lire(f); if (l) { vus.add(f); file.push(...l.mots) } }
  const h = createHash('sha1'); for (const f of [...vus].sort()) h.update(lire(f)!.brut)
  return h.digest('hex').slice(0, 10)
}

test('les mesures sont celles des gestes d’aujourd’hui', () => {
  const vieux = Object.values(M).filter(x => signature(x.geste) !== x.sig).map(x => x.geste)
  expect(vieux, 'à remesurer : outils/video3d/mesures.py').toEqual([])
  for (const v of videos) m(v.src)
})

test('une vidéo qui change de place le dit dans sa légende, et inversement', () => {
  const faux: string[] = []
  for (const v of boxe) {
    const x = m(v.src), t = `${v.nom}. ${v.t}`
    if (bouge(x) && !DEPLACE.test(t)) faux.push(`${v.src} se déplace sans le dire : ${t}`)
    if (/^Sur place/.test(v.t) && bouge(x)) faux.push(`${v.src} dit « sur place » et se déplace`)
    if (/en avançant|^Un pas(?! arrière)|un pas, direct/i.test(v.nom) && avance(x) < 18) faux.push(`${v.src} : pas en avant trop petit (${avance(x)} cm)`)
    if (/pas arrière|recule|en reculant/i.test(v.nom) && recule(x) < 14) faux.push(`${v.src} : ne recule pas assez (${recule(x)} cm)`)
    if (/de côté|latéral/i.test(v.nom) && cote(x) < 18) faux.push(`${v.src} : pas de côté trop petit (${cote(x)} cm)`)
    if (/pivot/i.test(v.nom) && tourne(x) < 30) faux.push(`${v.src} : ne pivote pas`)
  }
  expect(faux).toEqual([])
})

test('le nom d’une vidéo annonce exactement les coups qu’elle montre', () => {
  const faux: string[] = []
  for (const v of boxe) {
    const x = m(v.src), nom = v.nom.toLowerCase(); if (!x.coups.length || /shadow|contre au corps|jabs$/.test(nom)) continue
    const lus = nom.match(/(double jab|jab|direct|crochet arrière|crochet|uppercut avant|uppercut arrière|uppercut|\d(?:-\d)+)/g) ?? []
    const dits = lus.map(w => (/^\d/.test(w) ? w.replace(/-/g, '') : { 'double jab': '11', jab: '1', direct: '2', 'crochet arrière': '4', crochet: '3', 'uppercut avant': '5', 'uppercut arrière': '6' }[w] ?? '?')).join('')
    const ok = dits.replace('?', numeros(x).match(/[56]/)?.[0] ?? '?') === numeros(x)
    if (!ok) faux.push(`${v.src} « ${v.nom} » : dit ${dits}, montre ${numeros(x)}`)
    if (/corps/.test(nom) !== corps(x)) faux.push(`${v.src} « ${v.nom} » : au corps ou au visage ?`)
  }
  expect(faux).toEqual([])
})

test('chaque consigne de round correspond à sa vidéo', () => {
  const faux: string[] = []
  for (const { s, r, films } of tousRounds) {
    const l = films.filter(f => M[f.src]).map(f => m(f.src)); if (!l.length) continue
    const ou = `séance ${s.id}, « ${r.mot} » : ${r.txt} [${r.demo}]`, brut = `${r.mot}. ${r.txt}. ${r.titre ?? ''}`, t = lui(brut)
    const un = (f: (x: Mesure) => boolean, quoi: string) => { if (!l.some(f)) faux.push(`${ou} → aucune vidéo ne montre ${quoi}`) }
    if (/^sur place|sur place/i.test(r.mot + r.txt) && l.some(bouge)) faux.push(`${ou} → dit « sur place », la vidéo se déplace`)
    if (l.some(bouge) && !DEPLACE.test(brut) && !r.ann) faux.push(`${ou} → la vidéo se déplace, la consigne ne le dit pas`)
    if (/\b(un|petits?|deux|trois|d’un|petit) pas\b|pas (arrière|de côté|en arrière|en avant)|\bavance[rz]?\b|en avançant/i.test(t)) un(x => Math.max(avance(x), recule(x), cote(x)) >= 8, 'un pas')
    if (/\brecule|pas (en )?arrière|en reculant/i.test(t)) un(x => recule(x) >= 8 || avance(x) >= 8, 'un pas en arrière')
    if (/(pas|sor[st]|puis|,) (de )?côté/i.test(t)) un(x => cote(x) >= 8, 'un pas de côté')
    if (/pivot/i.test(t)) un(x => tourne(x) >= 30, 'un pivot')
    if (/au (corps|foie|ventre)|(?<!pause )en bas/i.test(t)) un(corps, 'un coup au corps')
    for (const q of new Set(lui(`${r.mot} ${r.txt}`).match(/\b\d(?:-\d)+/g) ?? [])) { const suite = q.replace(/-/g, ''); un(x => numeros(x).includes(suite), q) }
    if (!/sans frapper|faux jab/i.test(t)) for (const [w, n] of [[/\bjabs?\b/i, /1/], [/\bdirects?\b(?! du)/i, /2/], [/\bcrochets?\b/i, /[34]/], [/\buppercuts?\b/i, /[56]/]] as const) if (w.test(t)) un(x => n.test(numeros(x)), String(w))
  }
  expect(faux).toEqual([])
})

test('chaque fiche correspond à sa première vidéo', () => {
  const faux: string[] = []
  for (const n of NOTIONS) {
    const k = n.geste ?? n.key, f = videosOf(FICHE[k] ?? k)[0]; if (!f || !M[f.src]) continue
    const x = m(f.src), t = `${n.name}. ${n.brief}. ${n.keys.join('. ')}`
    if (bouge(x) && !DEPLACE.test(t)) faux.push(`${n.name} : la vidéo se déplace, la fiche ne le dit pas`)
    const suite = /^\d(?:-\d)*/.exec(n.num ?? '')?.[0].replace(/-/g, ''); if (suite && !numeros(x).startsWith(suite)) faux.push(`${n.name} : ${suite} annoncé, ${numeros(x)} montré`)
  }
  expect(faux).toEqual([])
})

/** Même geste du mannequin, vidéos gardées quand même : ce que voit l'élève est différent, et on dit en quoi */
const JUMELLES: Record<string, string> = {
  'esquive esquive-interieure': 'même esquive, mais contre son direct (dehors) ou contre son jab (entre ses bras)',
  'jabrec jab-recule': 'le jab part pendant le pas arrière, ou le pas vient après le jab',
  'jab-pas-direct undeux-avant': 'le pas entre les deux coups, ou avec le jab',
  'blocage-123 c123-blocage': 'le blocage avant l’attaque, ou après',
}
test('deux vidéos ne montrent jamais la même chose', () => {
  const vues = new Map<string, string>(), faux: string[] = []
  for (const v of boxe.concat(videos.filter(v => /^(esquive|rouler|parade|blocage|epaule|retrait|garde|flexion|poids)/.test(v.src)))) {
    const x = m(v.src), defense = (v.nom.toLowerCase().match(/blocage|parade|feinte|pause|retrait|épaule|esquive|rouler|deux (côtés|sens)|garde|flexion|poids/g) ?? []).sort()
    const cle = [numeros(x), x.coups.map(c => c.cible[0]).join(''), ...[avance(x), recule(x), x.pied.avant.g, x.pied.avant.d].map(d => +(d >= 8)), +(tourne(x) >= 30), /corps/.test(v.nom) ? 'corps' : '', /droite/.test(v.nom) ? 'droite' : '', ...defense].join(' ')
    const autre = vues.get(cle); if (autre && autre !== v.src && !JUMELLES[`${autre} ${v.src}`]) faux.push(`${autre} ${v.src} : ${cle}`)
    if (!autre) vues.set(cle, v.src)
  }
  expect(faux).toEqual([])
})
