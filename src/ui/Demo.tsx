import { useEffect, useRef, useState, type ReactNode } from 'react'
import { videosOf, type Video } from '../data/videos'
import { natif } from '../natif'
import { Icon } from './common'

const VUES = ['corps', 'pieds', 'dessus']

/**
 * Démonstration d'un geste : la vidéo si elle existe, en boucle et sans le son, sinon l'animation.
 * Une vidéo marquée « vues » contient le corps, les pieds et le dessus dans la même image : un bouton change de vue,
 * et en grand les trois se voient ensemble.
 * Sans réseau, on retombe sur l'animation.
 */
export default function Demo({ g, video, children, note, lent, liste, titre, defile, onClose }: {
  g?: string | null; /** une vidéo précise, à la place de celles du geste */ video?: Video; children?: ReactNode
  /** affiche ce que montre la vidéo */ note?: boolean; /** démarre au ralenti */ lent?: boolean; /** vidéos imposées, pour les vérifications */ liste?: Video[]
  /** plusieurs vidéos : passe seul à la suivante, on ne touche pas le téléphone pendant l'effort */ defile?: boolean
  /** ouverte en grand depuis une liste : le bouton la ferme */ onClose?: () => void; titre?: string
}) {
  const toutes = liste ?? (video ? [video] : videosOf(g))
  // une vidéo qui ne se charge pas laisse la place aux autres ; l'animation ne sert que s'il n'en reste aucune
  const [absentes, setAbsentes] = useState<string[]>([])
  const list = toutes.filter(x => !absentes.includes(x.src)), ko = toutes.length > 0 && !list.length
  const [i, setI] = useState(0)
  // un choix à la main arrête le défilé : la vidéo choisie reste
  const [choisie, setChoisie] = useState(false)
  const [slow, setSlow] = useState(!!lent)
  const [vue, setVue] = useState(0)
  const [play, setPlay] = useState(true)
  const [agrandie, setGrand] = useState(false)
  const grand = agrandie || !!onClose
  const ref = useRef<HTMLVideoElement>(null)
  const noms = useRef<HTMLDivElement>(null)
  useEffect(() => { setI(0); setChoisie(false); setAbsentes([]); setVue(0); setGrand(false) }, [g, video])
  useEffect(() => { setSlow(!!lent) }, [lent])
  useEffect(() => {
    if (!agrandie) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setGrand(false) }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [agrandie])
  const v = list[Math.min(i, list.length - 1)]
  useEffect(() => { if (ref.current) ref.current.playbackRate = slow ? 0.5 : 1 }, [slow, v?.src])

  // le nom de la vidéo montrée reste visible quand la rangée est plus large que l'écran
  useEffect(() => {
    const r = noms.current, b = r?.children[i] as HTMLElement | undefined
    if (r && b) r.scrollLeft = b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2
  }, [i, v?.src])

  if (ko && onClose) return (
    <div className="demo"><div className="demo-stage grand"><p>La vidéo ne se charge pas.{!natif && ' Vérifie ta connexion.'}</p><button className="demo-big" aria-label="Fermer la vidéo" onClick={onClose}>{Icon.left}Fermer</button></div></div>
  )
  if (!v) return <>{children}</>
  const toggle = () => {
    const el = ref.current
    if (!el) return
    if (el.paused) el.play().catch(() => {}); else el.pause()
  }
  // l'enveloppe ne change jamais : passer en grand ne recharge pas la vidéo
  const cadre = v.vues && !grand
  const suite = !!defile && !choisie && list.length > 1
  return (
    <div className="demo">
      <div className={'demo-stage' + (grand ? ' grand' : '')} onTouchStart={e => { if (grand) e.stopPropagation() }}>
        <button className="demo-vid" onClick={toggle} aria-label={play ? 'Mettre la vidéo en pause' : 'Lire la vidéo'}>
          <span className={cadre ? 'vues' : ''} data-vue={vue} style={{ display: 'block' }}><span className={cadre ? 'cad' : ''}>
            <video key={v.src} ref={ref} src={`./videos/${v.src}.mp4`} poster={`./videos/${v.src}.jpg`} autoPlay muted loop={!suite} playsInline preload="auto" onEnded={() => { if (suite) setI((i + 1) % list.length) }}
              onLoadedMetadata={e => { e.currentTarget.playbackRate = slow ? 0.5 : 1 }}
              onPlay={() => setPlay(true)} onPause={() => setPlay(false)} onError={() => { setAbsentes(l => [...l, v.src]); setI(k => (k >= list.length - 1 ? 0 : k)) }} />
          </span></span>
          {!play && <span className="anim-play" aria-hidden="true">▶</span>}
        </button>
        <button className="demo-big" aria-label={onClose ? 'Fermer la vidéo' : grand ? 'Réduire la vidéo' : 'Agrandir la vidéo'} onClick={() => (onClose ? onClose() : setGrand(!grand))}>{grand ? <>{Icon.left}{onClose ? 'Fermer' : 'Réduire'}</> : Icon.expand}</button>
        <div className="demo-bts">
          {cadre && <button className="demo-slow" onClick={() => setVue((vue + 1) % VUES.length)}>Vue : {vue === 1 && typeof v.vues === 'string' ? v.vues : VUES[vue]}</button>}
          <button className="demo-slow" aria-pressed={slow} onClick={() => setSlow(!slow)}>Ralenti</button>
        </div>
        {titre && <p className="demo-titre">{titre}</p>}
      </div>
      {list.length > 1 && (
        <div ref={noms} className="row demo-pick" role="group" aria-label="Choix de la vidéo">
          {list.map((x, k) => <button key={x.src} className="pick" aria-pressed={k === i} onClick={() => { setChoisie(true); setI(k) }}>{x.nom}</button>)}
        </div>
      )}
      {note && <div className="small mute demo-note">{v.t}</div>}
    </div>
  )
}
