import Demo from '../ui/Demo'
import Anim from './Anim'
import { SIDE } from './side'
import { TOP } from './top'
import { FRONT } from './front'
import type { Num, Timeline } from './engine'

const ID2G: Record<string, string> = { c12: 'c12' }

/** Planche de vérification : chaque image clé de chaque animation (route #/lab) */
export default function Lab({ g }: { g?: string }) {
  if (g === 'vues') return <div className="sess"><h1>Lecteur à trois vues</h1><Demo liste={[{ src: 'jab', nom: 'Essai', t: 'Essai du recadrage', vues: true }, { src: 'poignets', nom: 'Mains', t: 'Essai du gros plan', vues: 'mains' }]} /></div>
  const all: [string, Timeline<Num>][] = [...Object.entries(SIDE).map(([k, v]) => [k, v]), ...Object.entries(TOP), ...Object.entries(FRONT)] as [string, Timeline<Num>][]
  const list = g ? all.filter(([k]) => k === g) : all
  return (
    <div className="wrap full">
      {list.map(([k, tl]) => {
        let acc = 0
        const times = tl.keys.map(key => { acc += key.go + (key.hold ?? 0); return acc - Math.min(key.hold ?? 0, 150) - 1 })
        return (
          <div key={k} className="col">
            <h2>{k}</h2>
            <div className="grid2">{times.map(t => <Anim key={t} g={ID2G[k] ?? k} at={t} compact />)}</div>
          </div>
        )
      })}
    </div>
  )
}
