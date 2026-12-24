import { expect, test } from 'vitest'
import { GESTES } from './gestes'
import { NOTIONS } from './notions'
import { avecPompes, CALME, CIRCUITS, CORDE, HAUT, MOBILITES, POMPES, SANS_CORDE, SANS_SAUT } from './physique'
import { gestesDe, SEANCES } from './seances'
import { EXO_VIDEOS, EXOS, VIDEOS } from './videos'

const files = Object.keys(import.meta.glob('../../public/videos/*')).map(f => f.split('/').pop())

test('chaque vidéo et son image existent, et chaque clé correspond à un geste ou une notion', () => {
  for (const [k, list] of Object.entries(VIDEOS)) {
    expect(GESTES[k] || NOTIONS.some(n => n.key === k) || SEANCES.some(s => gestesDe(s).includes(k)), k).toBeTruthy()
    for (const v of list) for (const ext of ['mp4', 'jpg']) expect(files).toContain(`${v.src}.${ext}`)
  }
})

/** Consignes sans mouvement à montrer, ou dont la vidéo reste à créer */
const SANS_VIDEO = [/^Marche/, /^Poignets/, /^Respire/, /^Mollets/, /^Épaules : un bras/, /^Hanches : grand pas/, /, .*jabs/, /^Petit trot/, /^Pompes lentes/]
test('chaque exercice de l’échauffement et du renfo a sa vidéo, et chaque vidéo son fichier', () => {
  for (const v of EXO_VIDEOS) for (const ext of ['mp4', 'jpg']) expect(files).toContain(`${v.src}.${ext}`)
  const tous = [...CIRCUITS, HAUT, CALME, CORDE, SANS_SAUT, ...MOBILITES.map(m => m.list), ...SANS_CORDE].flat()
  const dits = POMPES.flatMap((_, niveau) => avecPompes(tous, niveau))
  expect([...new Set(dits)].filter(x => !EXOS.some(([r]) => r.test(x)) && !SANS_VIDEO.some(r => r.test(x)))).toEqual([])
})
