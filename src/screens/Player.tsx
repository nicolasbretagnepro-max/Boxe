import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import Anim, { hasAnim, SCH2ANIM } from '../anim/Anim'
import { aDesAnnonces, ANNONCES, annoncesDe, RYTHMES, tire } from '../data/annonces'
import { GESTES, MOTS, PALIERS } from '../data/gestes'
import type { Step } from '../data/types'
import { aFroid, counts, prepOf, REUSSI, restAfter } from '../logic/coach'
import { sessionFor } from '../logic/plan'
import { afterNote, GOAL, notionOf, reussis, UNITS } from '../logic/pratique'
import { attendMedecin, uid, type Draft } from '../logic/state'
import { saveTake } from '../logic/videos'
import { go, useStore } from '../store'
import { durText, fmt, Icon, Schema } from '../ui/common'
import Demo from '../ui/Demo'
import Rythme from '../ui/Rythme'
import { ChoixCorde, ChoixPompes } from '../ui/Physique'
import Medecin from '../ui/Medecin'
import Douleur, { BoutonMal } from '../ui/Douleur'
import { audio, beep, hush, say, wake } from '../ui/son'
import { canRecord, useCamera } from '../ui/useCamera'
import VideoPanel from '../ui/VideoPanel'
import { videosOf } from '../data/videos'

type Phase = 'idle' | 'prep' | 'work' | 'note' | 'rest' | 'manual' | 'done'

/** Séries ajoutées au maximum dans une séance : elle garde à peu près sa durée */
const MAX_EXTRA = 2
const SLOW = "Au ralenti, jusqu'à en réussir 3 de suite"

const filmable = (p: Step, round: number, rounds: number) =>
  !!p.w && (p.filmAll || (p.film && round === rounds) || waits(p))

/** La vidéo de départ ne démarre jamais toute seule : il faut d'abord poser le téléphone */
const waits = (p: Step) => p.pk === 'test' && p.g === 'test' && p.w > 0

/** Un geste nouveau : la voix lit aussi les repères avant de commencer */
const NOUVEAU = ['comprendre', 'ralentir']
/** Exercices où l'on garde la consigne du coach en tête */
const TECHNIQUE = ['comprendre', 'ralentir', 'repeter', 'bouger', 'varier', 'rappel', 'situation']

/** Mouvements ou repères montrés un par un, au fil du temps : pas besoin de revenir au téléphone */
const defile = (p: Step) => p.w > 0 && !p.rt && (['mobil', 'renfo'].includes(p.g ?? '') || p.pk === 'comprendre')
const SLOW_MOT = 'Au ralenti, 3 de suite'

const rang = (p: Step, left: number, dur: number) => Math.max(0, Math.min(p.list.length - 1, Math.floor(((dur - left) / dur) * p.list.length)))

/** Une consigne courte s'affiche en très grand, une longue un peu moins */
const cueSize = (t: string) => (t.length <= 32 ? 44 : t.length <= 60 ? 34 : 27)

/** Aperçu de la caméra, en miroir */
function Preview({ stream }: { stream: MediaStream }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => { if (ref.current) ref.current.srcObject = stream }, [stream])
  return <video ref={ref} autoPlay muted playsInline aria-label="Aperçu de la caméra" />
}

/** Note sur 10 après une série ; sur 5 pour un rappel à froid, convertie sur 10 */
function NoteScreen({ g, ok, froid, left, hint, onDone, onSkip }: { g: string; ok?: string; froid: boolean; left: string; hint: (n: number) => [string, string]; onDone: (n: number) => void; onSkip: () => void }) {
  const [n, setN] = useState<number | null>(null)
  const [unit, clean] = UNITS[g]
  const sur = froid ? 5 : 10, sur10 = (k: number) => k * (froid ? 2 : 1)
  const h = n === null ? null : hint(sur10(n))
  return (
    <>
      <div className="row between" style={{ minHeight: 44 }}>
        <b>Repos</b>
        <span className="num s-clock" role="timer" style={{ fontSize: 34 }}>{left}</span>
      </div>
      <div style={{ marginTop: 12 }}>
        <h1 className="s-q">Sur {sur} {unit}, tu en as réussi combien ?</h1>
        <p className="ink2" style={{ margin: '10px 0 0', fontSize: 17 }}><b style={{ color: 'var(--ink)' }}>C'est réussi si :</b> {ok ?? clean}</p>
      </div>
      <div className="s-notes" role="group" aria-label={`Répétitions réussies sur ${sur}`}>
        {Array.from({ length: sur }, (_, k) => k + 1).map(k => (
          <button key={k} className="num" aria-pressed={n === k} onClick={() => setN(k)}>{k}</button>
        ))}
      </div>
      <div className="row wrapf">
        <button className="s-zero" aria-pressed={n === 0} onClick={() => setN(0)}>0 sur {sur}</button>
        <button className="s-zero" onClick={onSkip}>Je n'ai pas compté</button>
      </div>
      <div className="s-hint" aria-live="polite">
        {h ? <><div className="num" style={{ fontSize: 28 }}>{h[0]}</div><div className="ink2">{h[1]}</div></> : <div className="ink2">{froid ? `À partir de ${REUSSI} sur 5, le geste a tenu. En dessous, on le retravaille.` : `Une estimation suffit. À partir de ${GOAL}, tu passes à la suite. En dessous, tu refais une série.`}</div>}
      </div>
      <div className="grow" />
      <div className="s-go"><button className="btn big" disabled={n === null} onClick={() => n !== null && onDone(sur10(n))}>{n === null ? 'Choisis une note' : `Valider ${n} sur ${sur}`}</button></div>
    </>
  )
}

export default function Player() {
  const { state, update } = useStore()
  const pos = state.pos
  const plan = useMemo(() => (pos ? sessionFor(state, pos.date, pos.minutes, pos.seanceId, pos.mini, pos.libre) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pos?.seanceId, pos?.minutes, pos?.date, pos?.mini, state.settings.corde, state.settings.pompes])
  const [, force] = useReducer((x: number) => x + 1, 0)
  // extra : séries ajoutées à cet exercice ; slow : la série se fait au ralenti
  const T = useRef({ ph: 'idle' as Phase, r: 1, left: 0, dur: 0, end: 0, run: false, lb: -1, mid: false, extra: 0, slow: false, call: null as string | null, callAt: 0, item: 0 })
  const [mal, setMal] = useState(false)
  const opt = state.settings

  const steps = plan?.steps ?? []
  const i = Math.min(pos?.step ?? 0, Math.max(steps.length - 1, 0))
  const p = steps[i]
  const setPos = useCallback((fn: (d: Draft) => Draft) => update(s => (s.pos ? { ...s, pos: fn(s.pos) } : s)), [update])
  const iRef = useRef(i); iRef.current = i
  const prio = plan?.priority
  const filRef = useRef<string | undefined>(undefined); filRef.current = prio?.fil
  const lastTest = steps.map(s => s.pk).lastIndexOf('test')

  /* ---------- Caméra ---------- */
  // le message reste jusqu'à l'exercice suivant, puis s'efface
  const [saved, setSaved] = useState<[string, number]>(['', 0])
  const videoMsg = i <= saved[1] + 1 ? saved[0] : ''
  const setVideoMsg = (m: string) => setSaved([m, iRef.current])
  const takeDepart = useRef(false)
  const cam = useCamera(blob => {
    if (!pos) return
    saveTake({ id: uid(), date: pos.date, seanceId: pos.seanceId, blob, depart: takeDepart.current })
      .then(() => setVideoMsg('Vidéo enregistrée. Tu la retrouves au bilan.'))
      .catch(() => setVideoMsg("La vidéo n'a pas pu être enregistrée : vérifie la place libre sur ton téléphone."))
  })
  const camRef = useRef(cam); camRef.current = cam

  /* ---------- Déroulé ---------- */
  const rounds = (st: Step) => st.n + T.current.extra
  const roundText = (st: Step | undefined, r: number) => st?.rt?.[r - 1] ?? ''

  const setPhase = useCallback((ph: Phase, dur: number, talk?: string) => {
    const t = T.current, st = steps[iRef.current]
    Object.assign(t, { ph, dur, left: dur, end: performance.now() + dur * 1000, lb: -1, mid: ph === 'work' && defile(st), call: null, callAt: dur - 8, item: 0 })
    const voice = (d: string) => say(opt.voice, talk ?? d)
    if (ph === 'work') {
      beep(opt.snd, 880, 0.5)
      voice((rounds(st) > 1 ? 'Round ' + t.r + '. ' : '') + (t.slow ? SLOW : roundText(st, t.r) || (defile(st) ? `${st.t}. ${st.list[0]}` : st.t)))
      if (camRef.current.stream && filmable(st, t.r, rounds(st))) {
        takeDepart.current = st.pk === 'test' && iRef.current !== lastTest
        camRef.current.start()
      }
    }
    if (ph === 'note') { beep(opt.snd, 520, 0.15, 2); voice('Repos. Tu en as réussi combien sur ' + (aFroid(st) && t.r === 1 ? 'cinq' : 'dix') + ' ?') }
    if (ph === 'rest') { if (!talk) beep(opt.snd, 520, 0.15, 2); voice('Repos') }
    if (ph === 'prep') { beep(opt.snd, 660, 0.15); voice('Ensuite : ' + st.t + '. ' + [st.cue, ...(NOUVEAU.includes(st.pk) ? st.list.slice(0, 3) : []), ...(aDesAnnonces(st) && opt.calls !== 'non' ? ['Réagis à mes annonces'] : [])].join('. ')) }
    if (ph === 'manual') { beep(opt.snd, 880, 0.3); voice(st.n > 1 ? st.t + ', tour ' + t.r : st.t + '. ' + st.cue) }
    if (ph === 'done') { beep(opt.snd, 880, 0.2, 3); voice('Terminé. Bravo.') }
    window.scrollTo(0, 0)
    force()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps, opt.snd, opt.voice, opt.calls])

  const begin = useCallback(() => {
    const st = steps[iRef.current]
    if (st.w) setPhase('work', st.w)
    else setPhase('manual', 0)
  }, [steps, setPhase])

  /** Après une série : le même exercice, ou le suivant */
  const proceed = useCallback((to: 'round' | 'next', rest: number, talk?: string) => {
    const t = T.current
    if (to === 'round') {
      if (rest > 0) setPhase('rest', rest, talk)
      else { t.r++; begin() }
      return
    }
    if (iRef.current < steps.length - 1) {
      iRef.current++
      Object.assign(t, { r: 1, extra: 0, slow: false })
      setPos(d => ({ ...d, step: iRef.current }))
      if (waits(steps[iRef.current])) {
        Object.assign(t, { ph: 'idle', run: false, left: steps[iRef.current].w })
        beep(opt.snd, 660, 0.15)
        say(opt.voice, 'Maintenant, ta vidéo de départ. Va à ton téléphone.')
        window.scrollTo(0, 0)
        force()
        return
      }
      setPhase('prep', Math.max(prepOf(steps[iRef.current]), rest))
    } else {
      t.run = false
      setPhase('done', 0)
      wake(false)
    }
  }, [steps, setPhase, setPos, begin, opt.snd, opt.voice])

  const advance = useCallback(() => {
    const t = T.current, st = steps[iRef.current]
    if (t.ph === 'prep') { begin(); return }
    if (t.ph === 'rest') { t.r++; begin(); return }
    const to = t.r < rounds(st) ? 'round' as const : 'next' as const
    if (t.ph === 'work' || t.ph === 'manual') {
      const done = Math.max(0, Math.round(st.w - Math.max(0, t.left)))
      if (t.ph === 'work') setPos(d => ({ ...d, worked: d.worked + done }))
      if (camRef.current.recording) {
        camRef.current.stop(true)
        // la caméra ne reste allumée que si le round suivant se filme aussi
        if (!(to === 'round' && filmable(st, t.r + 1, rounds(st)))) setTimeout(() => camRef.current.close(), 0)
      }
      const rest = to === 'round' ? st.r : restAfter(st)
      if (counts(st)) setPhase('note', Math.max(20, rest))
      // le temps de revenir au téléphone
      else proceed(to, waits(st) ? 20 : rest)
      return
    }
    // pas de note donnée à temps : la séance continue comme prévu
    if (t.ph === 'note') { t.slow = false; proceed(to, 0) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps, setPhase, setPos, begin, proceed])

  useEffect(() => {
    const id = setInterval(() => {
      const t = T.current
      if (!t.run || ['manual', 'done', 'idle'].includes(t.ph)) return
      const cur = steps[iRef.current]
      t.left = (t.end - performance.now()) / 1000
      const s = Math.ceil(t.left)
      if (t.ph === 'work' && defile(cur)) {
        const k = rang(cur, t.left, t.dur)
        if (k > t.item) { t.item = k; beep(opt.snd, 660, 0.12); say(opt.voice, cur.list[k]) }
      }
      // un rappel à mi-temps : l'écran est loin, la voix prend le relais
      if (t.ph === 'work' && !t.mid && t.dur >= 60 && t.left <= t.dur / 2) {
        t.mid = true
        const st = steps[iRef.current]
        say(opt.voice, 'Mi-temps. ' + (t.slow ? SLOW : (TECHNIQUE.includes(st.pk) && filRef.current) || st.cue))
        t.callAt = Math.min(t.callAt, t.left - 6)
      }
      // annonces du shadow : la première laisse le temps d'entendre la consigne, aucune dans les 5 dernières secondes
      const st = steps[iRef.current], gap = RYTHMES[opt.calls].s
      if (t.ph === 'work' && gap && t.left <= t.callAt && t.left > 5) {
        const l = annoncesDe(st, t.r)
        if (l.length) {
          t.call = tire(l, t.call)
          const a = ANNONCES[t.call]
          // voix coupée : un bip prévient qu'il faut regarder l'écran
          if (opt.voice) say(true, a.dit ?? a.mot); else beep(opt.snd, 740, 0.12)
        }
        // un peu d'irrégularité, pour ne pas anticiper
        t.callAt = t.left - gap * (0.8 + Math.random() * 0.4)
      }
      if (s <= 3 && s > 0 && s !== t.lb) { t.lb = s; beep(opt.snd, 1000, 0.08) }
      if (t.left <= 0) advance()
      else force()
    }, 200)
    return () => clearInterval(id)
  }, [advance, opt.snd, opt.voice, opt.calls, steps])

  useEffect(() => {
    const on = () => { if (document.visibilityState === 'visible' && T.current.run) wake(true) }
    document.addEventListener('visibilitychange', on)
    return () => {
      document.removeEventListener('visibilitychange', on)
      wake(false); hush()
    }
  }, [])

  if (attendMedecin(state)) return <div className="wrap full"><a className="back" href="#/today">‹ Retour</a><Medecin /></div>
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
  const n = rounds(p)
  const q = plan.seance
  const next = steps[i + 1]
  const paused = !t.run && !['idle', 'manual', 'done'].includes(ph)

  // une douleur : tout s'arrête, puis on choisit
  const douleur = () => { if (cam.stream) { cam.stop(false); cam.close() } hush(); if (ph !== 'manual') t.run = false; setMal(true) }
  const passeDouleur = () => { setMal(false); if (next) jump(i + 1); else { t.run = false; setPhase('done', 0); wake(false) } }
  const arrete = () => { setMal(false); resetStep(); wake(false); setPos(d => ({ ...d, arret: true })); go('fin') }

  const resetStep = () => { Object.assign(t, { run: false, r: 1, ph: 'idle', left: p.w, extra: 0, slow: false }); cam.close(); hush() }
  const start = () => {
    audio()
    // reprise après un arrêt pour douleur : la séance redevient normale
    if (pos.arret) setPos(d => ({ ...d, arret: undefined }))
    t.run = true
    wake(true)
    if (p.w) begin()
    else { t.ph = 'manual'; advance() }
  }
  // 10 secondes pour poser le téléphone et reculer
  const startFilm = () => { audio(); t.run = true; wake(true); setPhase('prep', 10, 'Place-toi. Ça démarre dans dix secondes.') }
  const closeCam = () => {
    cam.close()
    if (waits(p)) resetStep()
    force()
  }
  const stopFilm = () => {
    if (waits(p)) { advance(); return }
    cam.stop(true); setTimeout(cam.close, 0)
  }
  const skipRest = () => { audio(); advance() }
  const pause = () => { t.run = false; hush(); force() }
  const resume = () => { audio(); t.run = true; t.end = performance.now() + t.left * 1000; wake(true); force() }
  const more15 = () => { t.end += 15000; t.left += 15; t.dur += 15; force() }
  const filmThis = () => {
    audio()
    setVideoMsg('')
    // le temps de poser le téléphone et de se placer
    if (t.run && t.left < 20) { t.left = 20; t.dur = 20; t.end = performance.now() + 20000 }
    cam.open()
  }
  const jump = (k: number) => {
    if (k < 0 || k >= steps.length) return
    resetStep(); iRef.current = k
    setPos(d => ({ ...d, step: k })); window.scrollTo(0, 0); force()
  }
  const quit = () => {
    resetStep(); wake(false)
    // les 5 minutes ne se reprennent pas : on rend la séance mise de côté
    if (pos.mini) update(s => ({ ...s, pos: s.pos?.after }))
    go('today')
  }
  const toggleOpt = (k: 'snd' | 'voice') => {
    if (k === 'voice') hush()
    update(s => ({ ...s, settings: { ...s.settings, [k]: !s.settings[k] } }))
  }

  /* ---------- Note ---------- */
  const canAdd = !pos.mini && t.extra === 0 && (pos.extra ?? 0) < MAX_EXTRA
  const hint = (k: number): [string, string] => {
    const a = afterNote(p, k, t.r, n, canAdd)
    const then = next ? `Ensuite : ${next.t.replace(/^./, c => c.toLowerCase())}.` : 'La séance est finie.'
    if (k >= GOAL) return ['Objectif atteint', a.to === 'next' ? then : 'On garde cette qualité au round suivant.']
    if (k >= 5) return ['Presque', a.to === 'round' ? 'Encore une série, en gardant la même vitesse.' : `Tu y reviendras. ${then}`]
    return ['On ralentit', a.to === 'round' ? SLOW + '.' : `Tu y reviendras au ralenti. ${then}`]
  }
  // rappel à froid : la démonstration n'apparaît qu'une fois la note donnée
  const froid = aFroid(p) && !pos.marks?.some(m => m.g === p.g && m.froid)
  const giveNote = (k: number) => {
    const g = p.g!
    const a = afterNote(p, k, t.r, n, canAdd)
    setPos(d => {
      const [x, y] = d.reps[g] ?? [0, 0]
      return { ...d, reps: { ...d.reps, [g]: [x + k, y + 10] }, marks: [...(d.marks ?? []), { g, pk: p.pk, n: k, ...(froid ? { froid } : {}) }], extra: (d.extra ?? 0) + (a.added ? 1 : 0) }
    })
    if (a.added) t.extra++
    t.slow = a.slow
    t.run = true
    const [h1, h2] = hint(k)
    proceed(a.to, Math.max(a.to === 'round' ? 5 : 10, Math.ceil(t.left)), a.to !== 'round' ? undefined : a.slow ? SLOW : `${h1}. ${h2}`)
  }

  /* ---------- Affichage ---------- */
  const upcoming = ph === 'rest' ? t.r + 1 : t.r
  const consigne = t.slow ? SLOW : roundText(p, upcoming) || p.cue
  const G = p.g ? GESTES[p.g] : null
  const titre = t.slow && G ? `${G.n}, au ralenti` : p.t
  const coach = prio && (p.tag === 'priorite' || prio.geste === p.g) ? `Coach : « ${prio.text} »` : ''
  const rappel = TECHNIQUE.includes(p.pk) ? [coach, prio?.fil].filter(Boolean).join(' ') : ''
  // un exercice peut changer de démonstration à chaque round
  const gDemo = p.demos?.[upcoming - 1] ?? p.demo ?? p.g
  const animKey = hasAnim(p.g) ? p.g! : p.sch ? SCH2ANIM[p.sch] : undefined
  const demo = froid ? null : <Demo key={gDemo} g={gDemo}>{animKey ? <Anim g={animKey} compact /> : p.sch ? <Schema k={p.sch} /> : null}</Demo>
  // en shadow, les consignes et les annonces passent avant la démonstration
  const shadow = aDesAnnonces(p)
  const annonces = annoncesDe(p, upcoming).length > 0
  const call = annonces && opt.calls !== 'non' && t.call ? ANNONCES[t.call] : null
  // pour l'échauffement et la découverte d'un geste, il faut garder toute la liste sous les yeux
  const showList = !t.slow && !p.rt && ['echauf', 'comprendre', 'renfo'].includes(p.pk)
  const canFilm = canRecord() && filmable(p, upcoming, n)
  const filming = !!cam.stream && canFilm
  const checks = q.criteria.map((_, k) => !!pos.checks[k])
  const roundLabel = upcoming > p.n ? 'Série en plus' : n > 1 ? `${p.w ? 'Round' : 'Tour'} ${upcoming} sur ${n}` : ''

  const top = (
    <>
      <div className="row between s-top">
        <button className="s-quit" onClick={quit}>{Icon.close}Quitter</button>
        <span style={{ fontWeight: 600 }}>Étape {i + 1} sur {steps.length}</span>
        <button className="s-round" aria-label={opt.voice ? 'Couper la voix' : 'Remettre la voix'} aria-pressed={opt.voice} onClick={() => toggleOpt('voice')}>{opt.voice ? Icon.voice : Icon.mute}</button>
      </div>
      <div className="s-segs" aria-hidden="true">{steps.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</div>
    </>
  )
  const tag = (p.tag || p.et) && <span className="chip amber" style={{ alignSelf: 'flex-start' }}>{[p.tag === 'priorite' ? 'Priorité coach' : p.tag ? 'Rappel à froid' : '', p.et].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase())}</span>
  const physique = p.g === 'corde' || p.g === 'cardio' ? <ChoixCorde />
    : p.g === 'renfo' && p.list.some(x => x.startsWith('Pompes')) ? <div className="s-count col" style={{ gap: 8 }}><b>Tes pompes</b><ChoixPompes /></div> : null
  const details = (rest: string[]) => (
    <details>
      <summary>Détails de l'exercice</summary>
      <div className="dbody col" style={{ gap: 10 }}>
        {rest.length > 0 && <ul className="clean ink2" style={{ marginTop: 0 }}>{rest.map(x => <li key={x}>{x}</li>)}</ul>}
        {G && !froid && G.bad.length > 0 && <div className="small"><b style={{ color: 'var(--rose)' }}>À éviter :</b> {G.bad.slice(0, 2).join(' ')}</div>}
        {G && <div className="small"><b style={{ color: 'var(--lime)' }}>C'est bon si :</b> {G.ok}</div>}
        {PALIERS[p.pk] && <div className="small mute"><b>{PALIERS[p.pk][0]}.</b> {PALIERS[p.pk][1]}</div>}
        {G && !froid && p.g !== 'mobil' && <a className="link" href={`#/geste/${p.g}`}>Fiche complète : {G.n.toLowerCase()} ›</a>}
        <div className="row wrapf" style={{ gap: 8 }}>
          <button className="pick" aria-pressed={opt.snd} onClick={() => toggleOpt('snd')}>Bips {opt.snd ? 'oui' : 'non'}</button>
        </div>
      </div>
    </details>
  )
  const nav = (
    <div className="s-nav">
      {i > 0 ? <button onClick={() => jump(i - 1)}>{Icon.left}Exercice précédent</button> : <span />}
      {next && <button onClick={() => jump(i + 1)}>Passer{Icon.right}</button>}
    </div>
  )
  const msg = (cam.error || videoMsg) && <div className="small ink2" role="status">{cam.error || videoMsg}</div>
  const sheet = mal && <Douleur onSuite={passeDouleur} onStop={arrete} onRetour={() => { setMal(false); if (ph !== 'manual' && ph !== 'idle') resume() }} dernier={!next} />
  const screen = (cls: string, content: ReactNode) => <div className={'sess ' + cls}>{content}{sheet}</div>

  if (ph === 'done') {
    return screen('', <>
      {top}
      <div className="s-mid">
        <h1 style={{ fontSize: 64, lineHeight: 1 }}>{pos.mini && !pos.libre ? '5 minutes faites' : 'Séance terminée'}</h1>
        {!pos.mini && <p className="ink2" style={{ fontSize: 17 }}>{q.bonus ? 'Objectif' : 'Critère pour passer à la suite'} : {q.goal}</p>}
      </div>
      <button className="btn big" onClick={() => go('fin')}>Voir le bilan</button>
    </>)
  }

  if (ph === 'note' && !paused) {
    return screen('', <>
      {top}
      {nav}
      <NoteScreen key={`${i}-${t.r}`} g={p.g!} ok={p.ok} froid={froid} left={fmt(t.left)} hint={hint} onDone={giveNote} onSkip={() => { t.slow = false; proceed(t.r < n ? 'round' : 'next', Math.max(5, Math.ceil(t.left))) }} />
    </>)
  }

  // tu te filmes : l'image, le chrono et la consigne sur le même écran
  if (filming && !paused) {
    const work = ph === 'work'
    return (
      <div className="sess film">
        <Preview stream={cam.stream!} />
        <div className="row between s-top" style={{ position: 'relative' }}>
          <span className={'s-rec' + (cam.recording ? ' on' : '')} role="status">{cam.recording ? 'Enregistrement' : 'Place-toi'}</span>
          <button className="s-round" aria-label="Fermer la caméra" onClick={closeCam}>{Icon.close}</button>
        </div>
        <div className="grow s-feet" aria-hidden="true"><i /></div>
        <div className="s-panel">
          <div className="row between" style={{ alignItems: 'flex-end' }}>
            <span className={'num s-filmclock' + (work ? '' : ' s-clock')} role="timer">{ph === 'idle' ? fmt(p.w) : fmt(t.left)}</span>
            <b style={{ textAlign: 'right', fontSize: 18, lineHeight: 1.25 }}>{work ? roundLabel || p.t : ph === 'idle' ? 'Prêt' : 'Ça démarre après'}</b>
          </div>
          <div className="num" style={{ fontSize: consigne.length > 40 ? 26 : 34 }}>{consigne}</div>
          <div className="ink2">Garde les pieds au-dessus du repère</div>
          <div className="row">
            {work ? <>
              <button className="btn ghost big" onClick={() => { cam.stop(false); setPhase('prep', 8, 'On recommence. Place-toi.') }}>Recommencer</button>
              <button className="btn big" onClick={stopFilm}>Arrêter</button>
              <BoutonMal onClick={douleur} />
            </> : <>
              {ph !== 'idle' && <button className="btn ghost big fit" onClick={more15}>+ 15 s</button>}
              <button className="btn big" onClick={ph === 'idle' ? startFilm : skipRest}>Commencer</button>
            </>}
          </div>
        </div>
      </div>
    )
  }

  if (ph === 'work' && !paused) {
    const ctl = (
      <div className="s-ctl">
        <BoutonMal onClick={douleur} />
        <button className="s-pause" aria-label="Mettre en pause" onClick={pause}>{Icon.pause}</button>
        <button className="s-side" aria-label="Finir la série" onClick={() => { audio(); advance() }}>{Icon.right}</button>
      </div>
    )
    // un mouvement ou un repère à la fois
    const item = defile(p) ? p.list[rang(p, t.left, t.dur)] : ''
    const compte = counts(p) ? (froid ? 'Compte tes 5 premiers essais' : `Compte tes ${reussis(p.g!)}`) : ''
    // le geste reste visible pendant qu'on le travaille ; en shadow, la voix et l'annonce suffisent
    const film = !shadow && !froid && ['echauf', 'comprendre', 'ralentir', 'repeter', 'bouger', 'varier', 'rappel'].includes(p.pk)
    if (film && (videosOf(gDemo).length > 0 || animKey) && !['corde', 'cardio', 'mobil'].includes(p.g ?? '')) {
      const sous = t.slow ? '' : item || roundText(p, upcoming)
      return screen('effort', <>
        {top}
        <Demo key={gDemo} g={gDemo} lent={t.slow}>{animKey ? <Anim g={animKey} compact /> : null}</Demo>
        <div className="s-geste">
          <h1 className="sr">{titre}</h1>
          <div className="num s-time" role="timer">{fmt(t.left)}</div>
          <div className="num s-mot">{t.slow ? SLOW_MOT : p.mot ?? MOTS[p.g ?? ''] ?? p.cue}</div>
          {sous && <div className="s-sous">{sous}</div>}
          {(roundLabel || compte) && <div style={{ fontWeight: 600 }}>{[roundLabel, compte].filter(Boolean).join(' · ')}</div>}
          {rappel && <div className="s-fil">{rappel}</div>}
        </div>
        {ctl}
      </>)
    }
    const [nom, detail] = item ? item.split(/ : (.*)/) : ['', '']
    return screen('effort', <>
      {top}
      <div className="s-mid">
        <h1 style={{ fontSize: p.t.length > 22 ? 32 : 40, lineHeight: 1 }}>{titre}</h1>
        <div className={'num s-time' + (item ? ' small' : '')} role="timer">{fmt(t.left)}</div>
        {roundLabel && <div style={{ fontSize: 20, fontWeight: 600, color: 'var(--violet)' }}>{roundLabel}</div>}
        {compte && <div className="ink2">{compte}</div>}
        {rappel && <div className="s-fil">{rappel}</div>}
      </div>
      <div className={'s-cue' + (annonces ? ' avec-annonces' : '')}>
        {item ? <><div className="num" style={{ fontSize: cueSize(nom) }}>{nom}</div>{detail && <div className="ink2">{detail}</div>}<div className="small mute" style={{ marginTop: 6 }}>{rang(p, t.left, t.dur) + 1} sur {p.list.length}</div></>
          : call ? <><div className="num s-call">{call.mot}</div><div className="ink2">{call.aide}</div></>
          : <div className="num" style={{ fontSize: annonces ? Math.min(30, cueSize(consigne)) : cueSize(consigne) }}>{consigne}</div>}
        {annonces && <Rythme />}
      </div>
      {ctl}
    </>)
  }

  // la vidéo de départ : à quoi elle sert, puis un seul gros bouton
  if (waits(p) && ph === 'idle') {
    return screen('', <>
      {top}
      {nav}
      <div className="col" style={{ gap: 6 }}>
        <div className="ink2" style={{ fontWeight: 600 }}>1 minute, facultatif</div>
        <h1 style={{ fontSize: 44, lineHeight: 1 }}>{p.t}</h1>
      </div>
      <div className="s-count"><b>À quoi ça sert :</b> garder une trace de ton niveau d'aujourd'hui. Tu la compareras à une nouvelle vidéo en fin de séance, puis au bilan du niveau 3, pour voir tes progrès.</div>
      <ol className="s-keys">{p.list.map(x => <li key={x}><span>{x}</span></li>)}</ol>
      {msg}
      <details key={cam.error} open={!canRecord() || !!cam.error}>
        <summary>Filmer autrement</summary>
        <div className="dbody"><VideoPanel date={pos.date} seanceId={q.id} depart /></div>
      </details>
      <div className="grow" />
      <div className="s-go col">
        {canRecord() && <button className="btn big" disabled={cam.opening} onClick={filmThis}>{cam.opening ? 'Ouverture…' : 'Ouvrir la caméra'}</button>}
        <button className="btn ghost big" onClick={() => jump(i + 1)}>Continuer sans la caméra</button>
      </div>
    </>)
  }

  // à ton rythme : installation, renfo, bilan
  if (!p.w && !paused && ph !== 'prep' && ph !== 'rest') {
    const last = n === 1 || t.r >= n
    return screen('', <>
      {top}
      {nav}
      <div className="col" style={{ gap: 6 }}>
        {tag}
        <div className="ink2" style={{ fontWeight: 600 }}>{roundLabel || 'À ton rythme'}</div>
        <h1 style={{ fontSize: 44, lineHeight: 1 }}>{p.t}</h1>
        <div style={{ fontSize: 18, fontWeight: 600 }}>{consigne}</div>
      </div>
      <ol className="s-keys">{p.list.map(x => <li key={x}><span>{x}</span></li>)}</ol>
      {physique}
      {(animKey || G) && !['test', 'renfo', 'mobil'].includes(p.g ?? '') && demo}
      {msg}
      {p.pk === 'test' && p.g === 'test' && <VideoPanel date={pos.date} seanceId={q.id} depart={i !== lastTest} />}
      {i === lastTest && q.criteria.length > 0 && (
        <div className="card tight">
          <div className="label" style={{ padding: '6px 0' }}>Critères · {checks.filter(Boolean).length} / {q.criteria.length}</div>
          {q.criteria.map((c, k) => (
            <button key={c} className="check" aria-pressed={checks[k]} onClick={() => setPos(d => { const ch = q.criteria.map((_, j) => !!d.checks[j]); ch[k] = !ch[k]; return { ...d, checks: ch } })}>
              <span className="box">{checks[k] ? '✓' : ''}</span><span>{c}{q.must?.includes(k) && <span className="mute"> (obligatoire)</span>}</span>
            </button>
          ))}
        </div>
      )}
      {details([])}
      <div className="grow" />
      <div className="s-go row">{p.pk === 'renfo' && <BoutonMal onClick={douleur} />}<button className="btn big" onClick={ph === 'idle' ? start : skipRest}>{last ? "C'est fait" : 'Tour fait'}</button></div>
    </>)
  }

  // repos, préparation, pause : la vidéo du geste et ce qui vient
  // au ralenti, les repères du geste remplacent les consignes de vitesse
  const list = (t.slow && notionOf(p.g!)?.keys) || p.list
  const keys = [consigne, ...list.filter(x => x !== consigne)].slice(0, showList || p.tag === 'priorite' || ['renfo', 'ralentir'].includes(p.pk) ? 7 : 4)
  const rest = p.list.filter(x => !keys.includes(x))
  const label = paused ? 'En pause' : ph === 'idle' ? 'Prêt ?' : ph === 'prep' ? 'Prépare-toi' : 'Repos'
  return screen('', <>
    {top}
    {nav}
    <div className="row" style={{ gap: 14, alignItems: 'center' }}>
      {ph !== 'idle' && <span className="num s-clock s-rest" role="timer">{fmt(t.left)}</span>}
      <b className="s-clock" style={{ fontSize: 20 }}>{label}</b>
    </div>
    {!shadow && demo}
    <div className="col" style={{ gap: 6 }}>
      {tag}
      <div className="ink2" style={{ fontWeight: 600 }}>
        {[paused ? '' : ph === 'idle' ? '' : 'Ensuite', roundLabel, p.w ? durText(p.w) : 'à ton rythme'].filter(Boolean).join(', ').toLowerCase().replace(/^./, c => c.toUpperCase())}
      </div>
      <h1 style={{ fontSize: titre.length > 26 ? 36 : 46, lineHeight: 1 }}>{titre}</h1>
    </div>
    <ol className="s-keys">{keys.map(x => <li key={x}><span>{x}</span></li>)}</ol>
    {physique}
    {counts(p) && froid && <div className="s-count"><b>Compte tes 5 premiers essais.</b> On vérifie ce qui est resté, avant de retravailler le geste.</div>}
    {counts(p) && !froid && <div className="s-count"><b>Compte tes {reussis(p.g!)}</b>, par séries de 10. C'est réussi si : {p.ok ?? UNITS[p.g!][1]}</div>}
    {shadow && (
      <div className="s-count col" style={{ gap: 12 }}>
        <div><b>Annonces :</b> pendant le round, l'app dit ce que fait ton adversaire ou le coup à lancer. Réagis tout de suite, puis reviens en garde.{p.rt?.some(x => /^Libre/.test(x)) && ' Au round libre, elle se tait : à toi de choisir.'}</div>
        <Rythme />
      </div>
    )}
    {shadow && demo}
    {msg}
    {canFilm && !paused && <button className="btn ghost big" disabled={cam.opening} onClick={filmThis}>{cam.opening ? 'Ouverture…' : 'Filmer ce round'}</button>}
    {details(rest)}
    <div className="grow" />
    <div className="s-go row">
      {ph !== 'idle' && !paused && <>
        <button className="btn ghost big fit" onClick={more15}>+ 15 s</button>
        <button className="btn ghost big fit" aria-label="Mettre en pause" onClick={pause}>{Icon.pause}</button>
      </>}
      <button className="btn big" onClick={paused ? resume : ph === 'idle' ? start : skipRest}>{paused ? 'Reprendre' : 'Commencer'}</button>
    </div>
  </>)
}
