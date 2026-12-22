import { useEffect, useRef, useState } from 'react'
import { duration, frameAt, type Num, type Timeline } from './engine'
import { SIDE, SideFigure, type SidePose } from './side'
import { TOP, TopFigure, type TopPose } from './top'

/** Geste → animation */
const MAP: Record<string, { view: 'side' | 'top'; id: string }> = {
  garde: { view: 'side', id: 'garde' },
  pas: { view: 'side', id: 'pas' },
  shadow: { view: 'side', id: 'garde' },
  lateral: { view: 'top', id: 'lateral' },
  carre: { view: 'top', id: 'carre' },
  pivot: { view: 'top', id: 'pivot' },
  jab: { view: 'side', id: 'jab' },
  jabav: { view: 'side', id: 'jabav' },
  jabrec: { view: 'side', id: 'jabrec' },
  djab: { view: 'side', id: 'djab' },
  jabpivot: { view: 'top', id: 'jabpivot' },
  esq4: { view: 'top', id: 'esq4' },
}

/** Schéma statique → animation équivalente */
export const SCH2ANIM: Record<string, string> = { garde: 'garde', avant: 'pas', recul: 'jabrec', lateral: 'lateral', box: 'carre', pivot: 'pivot', jab: 'jab', jabav: 'jabav' }

export const hasAnim = (g?: string | null) => !!g && g in MAP && g !== 'shadow'

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Anim({ g, compact, at }: { g: string; compact?: boolean; /** temps figé (ms), pour les vérifications */ at?: number }) {
  const m = MAP[g]
  const tl = (m?.view === 'side' ? SIDE[m.id] : m ? TOP[m.id] : undefined) as Timeline<Num> | undefined
  const [t, setT] = useState(0)
  const [play, setPlay] = useState(() => !reduced())
  const [slow, setSlow] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const visible = useRef(true)
  const last = useRef(0)

  useEffect(() => { setT(0) }, [g])
  useEffect(() => {
    const el = box.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!play || !tl || at !== undefined) return
    let raf = 0
    last.current = performance.now()
    const loop = (now: number) => {
      const dt = now - last.current
      last.current = now
      if (visible.current && document.visibilityState === 'visible') setT(x => (x + dt * (slow ? 0.5 : 1)) % duration(tl))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [play, slow, tl])

  if (!tl) return null
  const f = frameAt(tl, at ?? t)
  const vb = m.view === 'side' ? '78 0 232 200' : '62 44 152 160'
  return (
    <div ref={box} className={'anim' + (compact ? ' compact' : '')}>
      <button className="anim-stage" onClick={() => setPlay(!play)} aria-label={play ? 'Mettre en pause l’animation' : 'Lire l’animation'}>
        <svg viewBox={vb} role="img" aria-label={f.label ?? ''}>
          {m.view === 'side' ? <SideFigure p={f.pose as SidePose} focus={f.focus} /> : <TopFigure p={f.pose as TopPose} focus={f.focus} />}
        </svg>
        {!play && <span className="anim-play" aria-hidden="true">▶</span>}
      </button>
      <div className="anim-bar">
        <span className="anim-cap" aria-live="polite">{f.label ?? '\u00a0'}</span>
        <button className="anim-speed" aria-pressed={slow} onClick={() => setSlow(!slow)}>{slow ? 'Ralenti' : '×1'}</button>
      </div>
      <div className="anim-dots" aria-hidden="true">
        {tl.keys.map((k, i) => k.label ? <i key={i} className={i === f.step ? 'on' : ''} /> : null)}
      </div>
    </div>
  )
}
