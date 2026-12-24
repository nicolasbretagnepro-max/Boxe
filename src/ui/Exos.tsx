import { useEffect, useState } from 'react'
import { exoDe } from '../data/videos'
import { Icon } from './common'
import Demo from './Demo'

/** Liste d'exercices : chaque ligne qui a une vidéo se touche et montre le mouvement en grand */
export default function Exos({ list, simple }: { list: string[]; /** pendant l'effort : sans numéros */ simple?: boolean }) {
  const [vu, setVu] = useState<string | null>(null)
  const v = vu ? exoDe(vu) : undefined
  useEffect(() => {
    if (!vu) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setVu(null) }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [vu])
  return (
    <>
      <ol className={simple ? 'exos' : 's-keys exos'}>
        {list.map(x => (
          <li key={x}>{exoDe(x)
            ? <button className="exo" onClick={() => setVu(x)} aria-label={`Voir le mouvement : ${x}`}><span>{x}</span><i aria-hidden="true">{Icon.play}</i></button>
            : <span>{x}</span>}</li>
        ))}
      </ol>
      {vu && v && <Demo video={v} onClose={() => setVu(null)} titre={vu} />}
    </>
  )
}
