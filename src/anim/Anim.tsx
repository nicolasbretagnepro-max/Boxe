import { useEffect, useRef, useState } from 'react'
import { duration, frameAt, type Num, type Timeline } from './engine'
import { SIDE, SideFigure, type SidePose } from './side'
import { TOP, TopFigure, type TopPose } from './top'
import { FRONT, FrontFigure, type FrontPose } from './front'

type View = 'side' | 'top' | 'front'
/** Geste ou notion → animation */
const MAP: Record<string, { view: View; id: string }> = {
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
  direct: { view: 'side', id: 'direct' },
  retrait: { view: 'side', id: 'retrait' },
  undeux: { view: 'side', id: 'c12' },
  c12: { view: 'side', id: 'c12' },
  c123: { view: 'front', id: 'c123' },
  c1632: { view: 'front', id: 'c1632' },
  c12pas: { view: 'side', id: 'c12' },
  c12piv: { view: 'top', id: 'c12piv' },
  roll32: { view: 'front', id: 'roll32' },
  hook3: { view: 'front', id: 'hook3' },
  hook4: { view: 'front', id: 'hook4' },
  upper5: { view: 'front', id: 'upper5' },
  upper6: { view: 'front', id: 'upper6' },
  body3: { view: 'front', id: 'body3' },
  block: { view: 'front', id: 'block' },
  parry: { view: 'front', id: 'parry' },
  slipout: { view: 'front', id: 'slipout' },
  slipin: { view: 'front', id: 'slipin' },
  esquive: { view: 'front', id: 'slipout' },
  jabcorps: { view: 'side', id: 'jab' },
  c112: { view: 'side', id: 'djab' },
  c121: { view: 'side', id: 'c12' },
  feinte2: { view: 'side', id: 'c12' },
  parade2: { view: 'front', id: 'parry' },
  contre2: { view: 'front', id: 'slipout' },
  contre3: { view: 'front', id: 'slipout' },
  roll: { view: 'front', id: 'roll' },
  shoulder: { view: 'front', id: 'shoulder' },
}

const VIEW_LABEL: Record<View, string> = { side: 'Vue de profil', top: 'Vue de dessus', front: 'Vue de face, comme dans un miroir' }

/** Schéma statique → animation équivalente */
export const SCH2ANIM: Record<string, string> = { garde: 'garde', avant: 'pas', recul: 'jabrec', lateral: 'lateral', box: 'carre', pivot: 'pivot', jab: 'jab', jabav: 'jabav' }

export const hasAnim = (g?: string | null) => !!g && g in MAP && g !== 'shadow'

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Image fixe représentative (fin de la 2e image clé), pour les vignettes */
export function thumbTime(g: string) {
  const m = MAP[g]
  if (!m) return 0
  const tl = (m.view === 'side' ? SIDE : m.view === 'top' ? TOP : FRONT)[m.id] as Timeline<Num>
  let acc = 0
  const n = Math.min(tl.keys.length - 1, tl.keys.findIndex((k, i) => i > 0 && k.focus) >= 0 ? tl.keys.findIndex((k, i) => i > 0 && k.focus) : 1)
  for (let i = 0; i <= n; i++) acc += tl.keys[i].go + (i < n ? tl.keys[i].hold ?? 0 : 0)
  return acc + 1
}

export function Thumb({ g }: { g: string }) {
  const m = MAP[g]
  if (!m) return null
  const tl = (m.view === 'side' ? SIDE : m.view === 'top' ? TOP : FRONT)[m.id] as Timeline<Num>
  const f = frameAt(tl, thumbTime(g))
  const vb = m.view === 'side' ? '78 0 232 206' : m.view === 'top' ? '62 40 152 164' : '20 0 200 220'
  return (
    <svg viewBox={vb} className="thumb" aria-hidden="true">
      {m.view === 'side' ? <SideFigure p={f.pose as SidePose} /> : m.view === 'top' ? <TopFigure p={f.pose as TopPose} /> : <FrontFigure p={f.pose as FrontPose} />}
    </svg>
  )
}

export default function Anim({ g, compact, at }: { g: string; compact?: boolean; /** temps figé (ms), pour les vérifications */ at?: number }) {
  const m = MAP[g]
  const tl = (m ? (m.view === 'side' ? SIDE : m.view === 'top' ? TOP : FRONT)[m.id] : undefined) as Timeline<Num> | undefined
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
  const now = at ?? t
  const f = frameAt(tl, now)
  const trail = [3, 2, 1].map(i => frameAt(tl, now - i * 28).pose)
  const vb = m.view === 'side' ? '78 0 232 206' : m.view === 'top' ? '62 40 152 164' : '20 0 200 220'
  return (
    <div ref={box} className={'anim' + (compact ? ' compact' : '')}>
      <button className="anim-stage" onClick={() => setPlay(!play)} aria-label={play ? 'Mettre en pause l’animation' : 'Lire l’animation'}>
        <svg viewBox={vb} role="img" aria-label={f.label ?? ''}>
          {m.view === 'side' ? <SideFigure p={f.pose as SidePose} focus={f.focus} trail={trail as SidePose[]} from={f.from as SidePose} />
            : m.view === 'top' ? <TopFigure p={f.pose as TopPose} focus={f.focus} from={f.from as TopPose} />
            : <FrontFigure p={f.pose as FrontPose} focus={f.focus} trail={trail as FrontPose[]} />}
        </svg>
        <span className="anim-view">{VIEW_LABEL[m.view]}</span>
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
