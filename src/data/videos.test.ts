import { expect, test } from 'vitest'
import { GESTES } from './gestes'
import { NOTIONS } from './notions'
import { ALL_SEANCES } from './seances'
import { VIDEOS } from './videos'

const files = Object.keys(import.meta.glob('../../public/videos/*')).map(f => f.split('/').pop())

test('chaque vidéo et son image existent, et chaque clé correspond à un geste ou une notion', () => {
  for (const [k, list] of Object.entries(VIDEOS)) {
    expect(GESTES[k] || NOTIONS.some(n => n.key === k) || ALL_SEANCES.some(s => s.steps.some(p => p.demo === k)), k).toBeTruthy()
    for (const v of list) for (const ext of ['mp4', 'jpg']) expect(files).toContain(`${v.src}.${ext}`)
  }
})
