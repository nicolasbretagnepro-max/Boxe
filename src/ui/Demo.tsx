import { useEffect, useRef, useState, type ReactNode } from 'react'
import { videosOf } from '../data/videos'
import { Icon } from './common'

/**
 * Démonstration d'un geste : la vidéo si elle existe, en boucle et sans le son, sinon l'animation.
 * Sans réseau, on retombe sur l'animation.
 */
export default function Demo({ g, children, note }: { g?: string | null; children?: ReactNode; /** affiche ce que montre la vidéo */ note?: boolean }) {
  const list = videosOf(g)
  const [i, setI] = useState(0)
  const [ko, setKo] = useState(false)
  const [slow, setSlow] = useState(false)
  const [play, setPlay] = useState(true)
  /** vidéo sur tout l'écran : les trois vues sont trop petites dans la fiche */
  const [grand, setGrand] = useState(false)
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => { setI(0); setKo(false); setGrand(false) }, [g])
  useEffect(() => {
    if (!grand) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setGrand(false) }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [grand])
  const v = list[Math.min(i, list.length - 1)]
  useEffect(() => { if (ref.current) ref.current.playbackRate = slow ? 0.5 : 1 }, [slow, v?.src])

  if (!v || ko) return <>{children}</>
  const toggle = () => {
    const el = ref.current
    if (!el) return
    if (el.paused) el.play().catch(() => {}); else el.pause()
  }
  return (
    <div className="demo">
      <div className={'demo-stage' + (grand ? ' grand' : '')} onTouchStart={e => { if (grand) e.stopPropagation() }}>
        <button className="demo-vid" onClick={toggle} aria-label={play ? 'Mettre la vidéo en pause' : 'Lire la vidéo'}>
          <video key={v.src} ref={ref} src={`./videos/${v.src}.mp4`} poster={`./videos/${v.src}.jpg`} autoPlay muted loop playsInline preload="auto"
            onLoadedMetadata={e => { e.currentTarget.playbackRate = slow ? 0.5 : 1 }}
            onPlay={() => setPlay(true)} onPause={() => setPlay(false)} onError={() => setKo(true)} />
          {!play && <span className="anim-play" aria-hidden="true">▶</span>}
        </button>
        <button className="demo-big" aria-label={grand ? 'Réduire la vidéo' : 'Agrandir la vidéo'} onClick={() => setGrand(!grand)}>{grand ? <>{Icon.left}Réduire</> : Icon.expand}</button>
        <button className="demo-slow" aria-pressed={slow} onClick={() => setSlow(!slow)}>Ralenti</button>
      </div>
      {list.length > 1 && (
        <div className="row demo-pick" role="group" aria-label="Choix de la vidéo">
          {list.map((x, k) => <button key={x.src} className="pick" aria-pressed={k === i} onClick={() => setI(k)}>{x.nom}</button>)}
        </div>
      )}
      {note && <div className="small mute demo-note">{v.t}</div>}
    </div>
  )
}
