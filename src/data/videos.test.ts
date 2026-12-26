// @ts-ignore : module de Node, présent quand les tests tournent
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { GESTES } from './gestes'
import { NOTIONS } from './notions'
import type { Gene } from '../logic/state'
import { type Physique, adapte, adapteMobilite, avecPompes, CALMES, CIRCUITS, CORDE, HAUT, MOBILITES, POMPES, SANS_CORDE, SANS_SAUT } from './physique'
import { demosDe, gestesDe, SEANCES } from './seances'
import { EXO_VIDEOS, EXOS, FICHE, VIDEOS, videosOf } from './videos'

const files = Object.keys(import.meta.glob('../../public/videos/*')).map(f => f.split('/').pop())

test('chaque vidéo et son image existent, et chaque clé correspond à un geste ou une notion', () => {
  for (const [k, list] of Object.entries(VIDEOS)) {
    expect(GESTES[k] || NOTIONS.some(n => n.key === k) || SEANCES.some(s => gestesDe(s).includes(k) || s.prepa.some(r => demosDe(r).includes(k))) || Object.values(FICHE).some(f => f.split('+').includes(k)), k).toBeTruthy()
    for (const v of list) for (const ext of ['mp4', 'jpg']) expect(files).toContain(`${v.src}.${ext}`)
  }
})

/** Images par seconde, lues dans l'en-tête du fichier : 24 pour les vidéos à trois vues, le seul format que le lecteur recadre bien */
const cadence = (src: string) => {
  const b = readFileSync(`public/videos/${src}.mp4`), i = b.indexOf('mdhd'); expect(i, src).toBeGreaterThan(0)
  return b.readUInt32BE(i + 16) / 512
}
test('toutes les vidéos sont au format à trois vues', () => {
  const toutes = [...Object.values(VIDEOS).flat(), ...EXO_VIDEOS]
  expect(toutes.filter(v => cadence(v.src) !== 24).map(v => v.src)).toEqual([])
})

/** Toutes les consignes qui peuvent s'afficher, remplaçants compris : chaque gêne seule, avec et sans haltères, débutant ou non */
const GENES: Gene[] = ['poignet', 'epaule', 'coude', 'genou', 'mollet', 'dos', 'coeur']
const PROFILS: Physique[] = [[], ...GENES.map(g => [g]), GENES].flatMap(genes => [true, false].flatMap(halteres => [true, false].map(doux => ({ genes, halteres, doux }))))
test('chaque exercice de l’échauffement et du renfo a sa vidéo, et chaque vidéo son fichier', () => {
  for (const v of EXO_VIDEOS) for (const ext of ['mp4', 'jpg']) expect(files).toContain(`${v.src}.${ext}`)
  const tous = [...HAUT, ...CALMES.flat(), ...CORDE, ...SANS_SAUT, ...SANS_CORDE.flat(),
    ...PROFILS.flatMap(p => [...[...CIRCUITS, HAUT, ...CALMES].flatMap(c => [...adapte(c, p), ...adapte(c, p, false)]), ...MOBILITES.flatMap(m => adapteMobilite(m.list, p))])]
  const dits = POMPES.flatMap((_, niveau) => avecPompes(tous, niveau))
  expect([...new Set(dits)].filter(x => !EXOS.some(([r]) => r.test(x)))).toEqual([])
})

test('chaque geste, chaque notion et chaque séance a sa vidéo', () => {
  const cles = [...Object.keys(GESTES).filter(k => k !== 'shadow' && k !== 'test'), ...NOTIONS.map(n => n.key), ...SEANCES.flatMap(gestesDe)]
  expect([...new Set(cles)].filter(k => !videosOf(k).length)).toEqual([])
})

/** Début du round → l'enchaînement qu'il annonce : la vidéo doit montrer celui-là, pas seulement le coup du jour */
const NOMME: [RegExp, string][] = [[/^1-2-3-4/, 'c1234'], [/^(Jab ou )?3-4/, 'c34'], [/^Uppercut, crochet, direct/, 'c632'], [/^Uppercut, puis crochet/, 'c63'], [/^Jab, puis crochet/, 'c13'], [/^Jab, direct au corps/, 'c12corps'], [/^1-2, puis au corps/, 'c123corps'], [/^Corps, puis tête, lentement/, 'c33'],
  [/^Corps, puis tête$/, 'jabct'], [/^Jab au corps, direct/, 'jabc2'], [/^Direct au corps, crochet/, 'c23corps'], [/^Bloque, puis au corps/, 'bloc3c'], [/^Bloque, puis uppercut/, 'bloc5'], [/^Bloque, puis crochet/, 'bloc3'], [/^Esquive, puis au corps/, 'int3c'], [/^Dessous, puis crochet arrière/, 'roll4'], [/^Dessous, uppercut droit/, 'roll6'],
  [/^Parade, puis 1-2/, 'par12'], [/^Parade, double jab/, 'par11'], [/^Parade, jab au corps/, 'par1c'], [/^Bloque, puis 1-2$/, 'bloc12'], [/^Bloque, puis 1-2-3/, 'bloc123'], [/^1-2, bloque, jab/, 'c12bloc'], [/^1-2, esquive/, 'c12esq'],
  [/^1-2-3, puis bloque/, 'c123b'], [/^1-2-3, puis dessous/, 'c123r'], [/^Dans les deux sens/, 'rolldeux'], [/^Crochet, puis (sors|pivot)/, 'c3piv'], [/^Il fonce sur toi|^Jab en reculant, pivot/, 'recpiv'],
  [/^Uppercut avant, crochet arrière/, 'c54'], [/^En bas, puis 1-2/, 'cb12'], [/^1-2, puis en bas/, 'c12b1']]
test('un round qui nomme un enchaînement montre cet enchaînement', () => {
  for (const [r, k] of NOMME) {
    const l = SEANCES.flatMap(s => [...s.geste.rounds, ...s.suite.rounds]).filter(x => r.test(x.mot))
    expect(l.length, k).toBeGreaterThan(0)
    for (const x of l) expect(demosDe(x), x.mot).toContain(k)
  }
})
