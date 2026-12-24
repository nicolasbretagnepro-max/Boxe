import { useEffect, useRef, useState, type ReactNode } from 'react'
import { videosOf, type Video } from '../data/videos'

const VUES = ['corps', 'pieds', 'dessus']

/**
 * Démonstration d'un geste : la vidéo si elle existe, en boucle et sans le son, sinon l'animation.
 * Une vidéo marquée « vues » contient le corps, les pieds et le dessus dans la même image : un bouton change de vue.
 * Sans réseau, on retombe sur l'animation.
 */
export default function Demo({ g, children, note, lent, liste }: { g?: string | null; children?: ReactNode; /** affiche ce que montre la vidéo */ note?: boolean; /** démarre au ralenti */ lent?: boolean; /** vidéos imposées, pour les vérifications */ liste?: Video[] }) {
  const list = liste ?? videosOf(g)
  const [i, setI] = useState(0)
  const [ko, setKo] = useState(false)
  const [slow, setSlow] = useState(!!lent)
  const [vue, setVue] = useState(0)
  const [play, setPlay] = useState(true)
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => { setI(0); setKo(false); setVue(0) }, [g])
  useEffect(() => { setSlow(!!lent) }, [lent])
  const v = list[Math.min(i, list.length - 1)]
  useEffect(() => { if (ref.current) ref.current.playbackRate = slow ? 0.5 : 1 }, [slow, v?.src])

  if (!v || ko) return <>{children}</>
  const toggle = () => {
    const el = ref.current
    if (!el) return
    if (el.paused) el.play().catch(() => {}); else el.pause()
  }
  const video = (
    <video key={v.src} ref={ref} src={`./videos/${v.src}.mp4`} poster={`./videos/${v.src}.jpg`} autoPlay muted loop playsInline preload="auto"
      onLoadedMetadata={e => { e.currentTarget.playbackRate = slow ? 0.5 : 1 }}
      onPlay={() => setPlay(true)} onPause={() => setPlay(false)} onError={() => setKo(true)} />
  )
  return (
    <div className="demo">
      <div className="demo-stage">
        <button className="demo-vid" onClick={toggle} aria-label={play ? 'Mettre la vidéo en pause' : 'Lire la vidéo'}>
          {v.vues ? <span className="vues" data-vue={vue} style={{ display: 'block' }}><span className="cad">{video}</span></span> : video}
          {!play && <span className="anim-play" aria-hidden="true">▶</span>}
        </button>
        <div className="demo-bts">
          {v.vues && <button className="demo-slow" onClick={() => setVue((vue + 1) % VUES.length)}>Vue : {VUES[vue]}</button>}
          <button className="demo-slow" aria-pressed={slow} onClick={() => setSlow(!slow)}>Ralenti</button>
        </div>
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
