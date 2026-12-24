import { expect, test } from 'vitest'
import { GESTES } from './gestes'
import { NOTIONS } from './notions'
import { avecPompes, CIRCUITS, HAUT, MOBILITES, POMPES, REVEIL, REVEIL_HAUT, SANS_CORDE } from './physique'
import { EXO_VIDEOS, EXOS, VIDEOS } from './videos'

const files = Object.keys(import.meta.glob('../../public/videos/*')).map(f => f.split('/').pop())

test('chaque vidéo et son image existent, et chaque clé correspond à un geste ou une notion', () => {
  for (const [k, list] of Object.entries(VIDEOS)) {
    expect(GESTES[k] || NOTIONS.some(n => n.key === k), k).toBeTruthy()
    for (const v of list) for (const ext of ['mp4', 'jpg']) expect(files).toContain(`${v.src}.${ext}`)
  }
})

/** Consignes sans mouvement à montrer, ou montrées par une autre ligne */
const SANS_VIDEO = [/^Marche active/, /^Poignets/, /^Demi-squats/, /^Chaise contre/, /^Tirage/, /^Mollets/]
test('chaque exercice des circuits, de la mobilité et du cardio a sa vidéo, et chaque vidéo son fichier', () => {
  for (const v of EXO_VIDEOS) for (const ext of ['mp4', 'jpg']) expect(files).toContain(`${v.src}.${ext}`)
  const tous = [...CIRCUITS, HAUT, REVEIL, REVEIL_HAUT, ...MOBILITES.map(m => m.list), ...SANS_CORDE].flat()
  const dits = POMPES.flatMap((_, niveau) => avecPompes(tous, niveau))
  expect([...new Set(dits)].filter(x => !EXOS.some(([r]) => r.test(x)) && !SANS_VIDEO.some(r => r.test(x)))).toEqual([])
})
