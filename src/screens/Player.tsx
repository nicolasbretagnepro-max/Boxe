import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import { GESTES } from '../data/gestes'
import { counts, restAfter } from '../logic/coach'
import { sessionFor } from '../logic/plan'
import type { Draft } from '../logic/state'
import { go, useStore } from '../store'
import { Icon, Schema, fmt, stepDur } from '../ui/common'
import Anim, { hasAnim, SCH2ANIM } from '../anim/Anim'
import { PALIERS } from '../data/gestes'
import VideoPanel from '../ui/VideoPanel'
import Demo from '../ui/Demo'

type Phase = 'idle' | 'prep' | 'work' | 'rest' | 'manual' | 'done'

/* ---------- Sons et voix ---------- */
let ac: AudioContext | null = null
const audio = () => {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ac = ac || new AC()
    ac.resume()
  } catch { /* pas de son */ }
}
function beep(on: boolean, f: number, d: number, n = 1) {
  if (!on || !ac) return
  try {
    for (let k = 0; k < n; k++) {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + k * (d + 0.08)
      o.frequency.value = f; o.type = 'square'
      g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + d)
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d)
    }
  } catch { /* ignore */ }
}
function say(on: boolean, t: string) {
  if (!on) return
  try {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(t)
    u.lang = 'fr-FR'; u.rate = 1.05
    speechSynthesis.speak(u)
  } catch { /* ignore */ }
}
let lock: WakeLockSentinel | null = null
async function wake(on: boolean) {
  try {
    if (on && !lock) {
      const l = await navigator.wakeLock.request('screen')
      lock = l
      // le navigateur relâche le verrou dès qu'on quitte l'app : il faudra le redemander au retour
      l.addEventListener('release', () => { if (lock === l) lock = null })
    }
    if (!on && lock) { await lock.release(); lock = null }
  } catch { /* pas de verrou d'écran */ }
}

export default function Player() {
  const { state, update } = useStore()
  const pos = state.pos
  const plan = useMemo(() => (pos ? sessionFor(state, pos.date, pos.minutes, pos.seanceId) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pos?.seanceId, pos?.minutes, pos?.date])
  const [, force] = useReducer((x: number) => x + 1, 0)
  const T = useRef({ ph: 'idle' as Phase, r: 1, left: 0, dur: 0, end: 0, run: false, lb: -1 })
  const opt = state.settings

  const steps = plan?.steps ?? []
  const i = Math.min(pos?.step ?? 0, Math.max(steps.length - 1, 0))
  const p = steps[i]
  const setPos = useCallback((fn: (d: Draft) => Draft) => update(s => (s.pos ? { ...s, pos: fn(s.pos) } : s)), [update])
  const posRef = useRef(pos); posRef.current = pos
  const iRef = useRef(i); iRef.current = i

  const roundText = (st = steps[iRef.current], r = T.current.r) => st?.rt?.[r - 1] ?? ''

  const setPhase = useCallback((ph: Phase, dur: number) => {
    const t = T.current, st = steps[iRef.current]
    Object.assign(t, { ph, dur, left: dur, end: performance.now() + dur * 1000, lb: -1 })
    if (ph === 'work') { beep(opt.snd, 880, 0.5); say(opt.voice, (st.n > 1 ? 'Round ' + t.r + '. ' : '') + (roundText(st, t.r) || st.t)) }
    if (ph === 'rest') { beep(opt.snd, 520, 0.15, 2); say(opt.voice, 'Repos') }
    if (ph === 'prep') { beep(opt.snd, 660, 0.15); say(opt.voice, (dur > 10 ? 'Repos. ' : '') + 'Prochain : ' + st.t + '. ' + st.cue) }
    if (ph === 'manual') { beep(opt.snd, 880, 0.3); say(opt.voice, st.n > 1 ? st.t + ', tour ' + t.r : st.t + '. ' + st.cue) }
    if (ph === 'done') { beep(opt.snd, 880, 0.2, 3); say(opt.voice, 'Séance terminée. Bravo.') }
    force()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps, opt.snd, opt.voice])

  const startStep = useCallback((prep: number) => {
    const st = steps[iRef.current]
    T.current.r = 1
    if (prep) setPhase('prep', prep)
    else if (st.w) setPhase('work', st.w)
    else setPhase('manual', 0)
  }, [steps, setPhase])

  const advance = useCallback(() => {
    const t = T.current, st = steps[iRef.current]
    if (t.ph === 'work') setPos(d => ({ ...d, worked: d.worked + st.w }))
    if (t.ph === 'prep') { st.w ? setPhase('work', st.w) : setPhase('manual', 0); return }
    if ((t.ph === 'work' || t.ph === 'manual') && t.r < st.n) {
      if (st.r) setPhase('rest', st.r)
      else { t.r++; st.w ? setPhase('work', st.w) : setPhase('manual', 0) }
      return
    }
    if (t.ph === 'rest') { t.r++; st.w ? setPhase('work', st.w) : setPhase('manual', 0); return }
    if (iRef.current < steps.length - 1) {
      iRef.current++
      setPos(d => ({ ...d, step: iRef.current }))
      window.scrollTo(0, 0)
      startStep(Math.max(10, restAfter(st)))
    } else {
      t.run = false
      setPhase('done', 0)
      wake(false)
    }
  }, [steps, setPhase, setPos, startStep])

  useEffect(() => {
    const id = setInterval(() => {
      const t = T.current
      if (!t.run || ['manual', 'done', 'idle'].includes(t.ph)) return
      t.left = (t.end - performance.now()) / 1000
      const s = Math.ceil(t.left)
      if (s <= 3 && s > 0 && s !== t.lb) { t.lb = s; beep(opt.snd, 1000, 0.08) }
      if (t.left <= 0) advance()
      else force()
    }, 200)
    return () => clearInterval(id)
  }, [advance, opt.snd])

  useEffect(() => {
    const on = () => { if (document.visibilityState === 'visible' && T.current.run) wake(true) }
    document.addEventListener('visibilitychange', on)
    return () => { document.removeEventListener('visibilitychange', on); wake(false); try { speechSynthesis.cancel() } catch { /* */ } }
  }, [])

  if (!pos || !plan || !p) {
    return (
      <div className="wrap full">
        <h1>Pas de séance en cours</h1>
        <a className="btn" href="#/today">Retour à l'accueil</a>
      </div>
    )
  }

  const t = T.current
  const ph = t.ph
  const resetStep = () => { t.run = false; t.r = 1; t.ph = 'idle'; t.left = p.w; try { speechSynthesis.cancel() } catch { /* */ } }
  const onGo = () => {
    audio()
    if (ph === 'done') { go('fin'); return }
    if (ph === 'manual') { t.run = true; advance(); return }
    if (ph === 'idle') { t.run = true; wake(true); startStep(0); return }
    t.run = !t.run
    if (t.run) { t.end = performance.now() + t.left * 1000; wake(true) } else { try { speechSynthesis.cancel() } catch { /* */ } }
    force()
  }
  const jump = (k: number) => {
    if (k < 0 || k >= steps.length) return
    resetStep(); iRef.current = k
    setPos(d => ({ ...d, step: k })); window.scrollTo(0, 0); force()
  }
  const rep = (ok: boolean) => {
    const g = p.g!
    setPos(d => {
      const [a, b] = d.reps[g] ?? [0, 0]
      return { ...d, reps: { ...d.reps, [g]: [a + (ok ? 1 : 0), b + 1] } }
    })
    beep(opt.snd, ok ? 990 : 330, 0.06)
  }
  const toggleOpt = (k: 'snd' | 'voice') => update(s => ({ ...s, settings: { ...s.settings, [k]: !s.settings[k] } }))

  const label: Record<Phase, string> = { idle: 'Prêt', prep: 'Prépare-toi', work: 'Travail', rest: 'Repos', manual: 'À ton rythme', done: 'Terminé' }
  const phaseCls = ph === 'work' ? 'chip red' : ph === 'rest' ? 'chip teal' : ph === 'prep' ? 'chip prep' : 'chip'
  const clock = ph === 'manual' ? 'À toi' : ph === 'done' ? 'Fini' : ph === 'idle' ? (p.w ? fmt(p.w) : '—') : fmt(t.left)
  const frac = ph === 'done' ? 1 : t.dur && !['manual', 'idle'].includes(ph) ? 1 - t.left / t.dur : 0
  const r = roundText(p)
  const G = p.g ? GESTES[p.g] : null
  const lastTest = steps.map(s => s.pk).lastIndexOf('test')
  const repG = counts(p) ? pos.reps[p.g!] ?? [0, 0] : null
  const next = steps[i + 1]
  const q = plan.seance
  const checks = q.criteria.map((_, k) => !!pos.checks[k])
  const animKey = hasAnim(p.g) ? p.g! : p.sch ? SCH2ANIM[p.sch] : undefined
  const all = r ? [p.cue, ...p.list] : p.list
  const keys = all.slice(0, 3)
  const more = all.slice(3)

  return (
    <div className="wrap full" style={{ gap: 12 }}>
      <div className="row between">
        <button className="back" onClick={() => { resetStep(); wake(false); go('today') }}>✕ Quitter</button>
        <span className="small mute">Étape {i + 1} / {steps.length}</span>
      </div>
      <div className="segs" aria-hidden="true">{steps.map((_, k) => <i key={k} className={k < i ? 'd' : k === i ? 'c' : ''} />)}</div>
      <div className="row wrapf" style={{ gap: 6 }}>
        <span className={phaseCls}>{label[ph]}</span>
        <span className="chip">{p.b}</span>
        {p.tag === 'priorite' && <span className="chip amber">Priorité coach</span>}
        {p.tag === 'rappel' && <span className="chip amber">Rappel</span>}
      </div>
      <div>
        <h1 style={{ fontSize: 36 }}>{p.t}</h1>
        {G && !p.t.toLowerCase().includes(G.n.toLowerCase().replace(/^(le|la) /, '')) && !['mobil', 'test', 'renfo', 'shadow'].includes(p.g!) && <div className="small mute" style={{ marginTop: 2 }}>{G.n}</div>}
      </div>

      <Demo g={p.g}>{animKey ? <Anim g={animKey} /> : p.sch ? <Schema k={p.sch} /> : null}</Demo>

      <div className="card tight row" style={{ gap: 14 }}>
        <div className="ringw sm">
          <svg viewBox="0 0 240 240" aria-hidden="true">
            <circle cx="120" cy="120" r="104" fill="none" strokeWidth="18" className="trk" />
            <circle cx="120" cy="120" r="104" fill="none" strokeWidth="18" strokeLinecap="round" className={'pr ' + (ph === 'rest' ? 'rest' : ph === 'prep' ? 'prep' : '')}
              strokeDasharray="654" strokeDashoffset={654 * (1 - frac)} style={ph === 'done' || ph === 'idle' ? { transition: 'none' } : undefined} />
          </svg>
          <div className="ringc">
            <span className="num" role="timer" aria-live="off">{clock}</span>
          </div>
        </div>
        <div className="col grow" style={{ gap: 8, alignItems: 'stretch' }}>
          <span className="small mute">{ph === 'done' ? 'Séance terminée' : p.n > 1 ? (p.w ? 'Round ' : 'Tour ') + t.r + ' / ' + p.n : ph === 'prep' ? 'Prépare-toi' : ph === 'idle' ? 'Appuie pour lancer' : '\u00a0'}</span>
          <div className="ctl" style={{ justifyContent: 'flex-start', gap: 10 }}>
            <button className="sm" aria-label="Étape précédente" onClick={() => jump(i - 1)}>{Icon.prev}</button>
            <button className={'big' + (ph === 'manual' || ph === 'done' ? ' txt' : '')} aria-label={t.run ? 'Pause' : 'Démarrer'} onClick={onGo}>
              {ph === 'manual' ? (p.n > 1 && t.r < p.n ? 'Tour fait ✓' : 'Fait ✓') : ph === 'done' ? 'Terminer ›' : t.run ? Icon.pause : Icon.play}
            </button>
            <button className="sm" aria-label="Étape suivante" onClick={() => jump(i + 1)}>{Icon.next}</button>
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.3 }}>{r || p.cue}</div>
        {keys.length > 0 && (
          <ol className="keys">{keys.map(x => <li key={x}>{x}</li>)}</ol>
        )}
      </div>

      {repG && (
        <div className="card tight counter">
          <div className="grow">
            <div className="small mute">Répétitions propres</div>
            <div className="num" style={{ fontSize: 30 }}>{repG[0]} <span className="mute" style={{ fontSize: 22 }}>/ {repG[1]}</span></div>
          </div>
          <button aria-label="Une répétition ratée" onClick={() => rep(false)}>✕</button>
          <button className="yes" aria-label="Une répétition propre" onClick={() => rep(true)}>✓</button>
        </div>
      )}

      {p.pk === 'test' && p.g === 'test' && <VideoPanel date={pos.date} seanceId={q.id} depart={i !== lastTest} />}
      {i === lastTest && (
        <div className="card tight">
          <div className="label" style={{ padding: '6px 0' }}>Critères · {checks.filter(Boolean).length} / {q.criteria.length}</div>
          {q.criteria.map((c, k) => (
            <button key={c} className="check" aria-pressed={checks[k]} onClick={() => setPos(d => { const ch = q.criteria.map((_, j) => !!d.checks[j]); ch[k] = !ch[k]; return { ...d, checks: ch } })}>
              <span className="box">{checks[k] ? '✓' : ''}</span>{c}
            </button>
          ))}
        </div>
      )}

      <details>
        <summary>Détails de l'exercice</summary>
        <div className="dbody col" style={{ gap: 10 }}>
          {more.length > 0 && <ul className="clean ink2" style={{ marginTop: 0 }}>{more.map(x => <li key={x}>{x}</li>)}</ul>}
          {G && G.bad.length > 0 && <div className="small"><b style={{ color: 'var(--redtxt)' }}>À éviter :</b> {G.bad.slice(0, 2).join(' ')}</div>}
          {G && <div className="small"><b style={{ color: 'var(--greentxt)' }}>C'est bon si :</b> {G.ok}</div>}
          {PALIERS[p.pk] && <div className="small mute"><b>{PALIERS[p.pk][0]}.</b> {PALIERS[p.pk][1]}</div>}
          {G && p.g !== 'mobil' && <a className="link" href={`#/geste/${p.g}`}>Fiche complète : {G.n.toLowerCase()} ›</a>}
          <div className="row" style={{ gap: 8 }}>
            <button className="chip" aria-pressed={opt.snd} style={{ minHeight: 40, opacity: opt.snd ? 1 : 0.55 }} onClick={() => toggleOpt('snd')}>Bips {opt.snd ? 'oui' : 'non'}</button>
            <button className="chip" aria-pressed={opt.voice} style={{ minHeight: 40, opacity: opt.voice ? 1 : 0.55 }} onClick={() => toggleOpt('voice')}>Voix {opt.voice ? 'oui' : 'non'}</button>
          </div>
        </div>
      </details>

      {next ? (
        <div className="card tight row small" style={{ background: 'var(--card2)', border: 0 }}>
          <span className="mute">Ensuite</span><b>{next.t}</b><span className="mute" style={{ marginLeft: 'auto' }}>{stepDur(next)}</span>
        </div>
      ) : (
        <div className="card ok tight small"><b>{q.bonus ? 'Objectif de la séance' : 'Critère pour passer à la suite'}</b><br />{q.goal}</div>
      )}
    </div>
  )
}
