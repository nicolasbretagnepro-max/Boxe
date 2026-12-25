import { useEffect, useState } from 'react'
import { SHADOW } from '../data/videos'
import { Icon } from './common'
import Demo from './Demo'

/** Avant un shadow : à quoi ressemble un round. Se ferme tout seul quand l'exercice démarre. */
export default function Exemple() {
  const [vu, setVu] = useState(false)
  useEffect(() => {
    if (!vu) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setVu(false) }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [vu])
  return (
    <>
      <button className="li exemple" onClick={() => setVu(true)}>
        <span className="s-round" aria-hidden="true">{Icon.play}</span>
        <span className="grow"><b>Voir un exemple</b><span className="ink2">Quelques secondes de shadow, en vidéo</span></span>
      </button>
      {vu && <Demo video={SHADOW} onClose={() => setVu(false)} titre="Ne copie pas les coups : regarde comment il bouge entre deux attaques" />}
    </>
  )
}
