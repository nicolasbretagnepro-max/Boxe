// @ts-ignore : module de Node, présent quand les tests tournent
import { readFileSync } from 'node:fs'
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

/** Images par seconde, lues dans l'en-tête du fichier : 24 au nouveau format (trois vues), 30 à l'ancien */
const cadence = (src: string) => {
  const b = readFileSync(`public/videos/${src}.mp4`), i = b.indexOf('mdhd'); expect(i, src).toBeGreaterThan(0)
  return b.readUInt32BE(i + 16) / 512
}
test('une vidéo est annoncée à trois vues seulement si son fichier est au nouveau format', () => {
  const toutes = [...Object.values(VIDEOS).flat(), ...EXO_VIDEOS]
  expect(toutes.filter(v => cadence(v.src) !== (v.vues ? 24 : 30)).map(v => v.src)).toEqual([])
})

/** Consignes sans mouvement à montrer, ou dont la vidéo reste à créer */
const SANS_VIDEO = [/^Marche/, /^Poignets/, /^Respire/, /^Mollets/, /^Épaules : un bras/, /^Hanches : grand pas/]
test('chaque exercice de l’échauffement et du renfo a sa vidéo, et chaque vidéo son fichier', () => {
  for (const v of EXO_VIDEOS) for (const ext of ['mp4', 'jpg']) expect(files).toContain(`${v.src}.${ext}`)
  const tous = [...CIRCUITS, HAUT, CALME, CORDE, SANS_SAUT, ...MOBILITES.map(m => m.list), ...SANS_CORDE].flat()
  const dits = POMPES.flatMap((_, niveau) => avecPompes(tous, niveau))
  expect([...new Set(dits)].filter(x => !EXOS.some(([r]) => r.test(x)) && !SANS_VIDEO.some(r => r.test(x)))).toEqual([])
})
