import Anim from './Anim'
import { SIDE } from './side'
import { TOP } from './top'
import type { Num, Timeline } from './engine'

/** Planche de vérification : chaque image clé de chaque animation (route #/lab) */
export default function Lab({ g }: { g?: string }) {
  const all: [string, Timeline<Num>][] = [...Object.entries(SIDE), ...Object.entries(TOP)] as [string, Timeline<Num>][]
  const list = g ? all.filter(([k]) => k === g) : all
  return (
    <div className="wrap full">
      {list.map(([k, tl]) => {
        let acc = 0
        const times = tl.keys.map(key => { acc += key.go + (key.hold ?? 0); return acc - Math.min(key.hold ?? 0, 150) - 1 })
        return (
          <div key={k} className="col">
            <h2>{k}</h2>
            <div className="grid2">{times.map(t => <Anim key={t} g={k === 'garde' ? 'garde' : k} at={t} compact />)}</div>
          </div>
        )
      })}
    </div>
  )
}
