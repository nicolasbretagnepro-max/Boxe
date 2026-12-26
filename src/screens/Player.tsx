import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import Anim, { hasAnim, SCH2ANIM } from '../anim/Anim'
import { aDesAnnonces, ANNONCES, annoncesDe, cadence, tire } from '../data/annonces'
import { GESTES, MOTS, PALIERS } from '../data/gestes'
import type { Step } from '../data/types'
import { defile, moitie, moment, prepOf, resteSecondes, restAfter } from '../logic/coach'
import { sessionFor } from '../logic/plan'
import { attendMedecin, type Draft } from '../logic/state'
import { go, useStore } from '../store'
import { durText, fmt, Icon, Schema } from '../ui/common'
import Demo from '../ui/Demo'
import Rythme from '../ui/Rythme'
import { ChoixCorde, ChoixPompes } from '../ui/Physique'
import Medecin from '../ui/Medecin'
import Douleur, { BoutonMal } from '../ui/Douleur'
import { audio, change, cloche, hush, note, say, tic, vibre, wake } from '../ui/son'
import { exoDe, videosOf } from '../data/videos'
import Exos from '../ui/Exos'
import Exemple from '../ui/Exemple'

type Phase = 'idle' | 'prep' | 'work' | 'rest' | 'done'

/** Exercices où l'on garde la consigne du coach en tête */
const TECHNIQUE = ['ralentir', 'repeter', 'bouger', 'situation']

/** « Rowing, change de bras à la moitié : un genou… » → le nom à lire de loin, puis le reste */
const decoupe = (x: string): [string, string | undefined] => {
  const [, nom, a, b] = x.match(/^(.*?)(?:, (change de [^:]*)| (× [^:]*))?(?: : .*)?$/) ?? [, x]
  return [nom!, [a ?? b, x.split(/ : (.*)/)[1]].filter(Boolean).map(y => y!.replace(/^./, c => c.toUpperCase())).join('. ') || undefined]
}

/** Dans une liste : la phrase du coach, ou ce qui dit que c'est réussi */
const NOTE = /^(Coach|C.est bon si)/

/** Une consigne courte s'affiche en très grand, une longue un peu moins */
const cueSize = (t: string) => (t.length <= 32 ? 44 : t.length <= 60 ? 34 : 27)

export default function Player() {
  const { state, update } = useStore()
  const pos = state.pos
  const plan = useMemo(() => (pos ? sessionFor(state, pos.date, pos.minutes, pos.seanceId, pos.mini, pos.libre) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pos?.seanceId, pos?.minutes, pos?.date, pos?.mini, state.settings.corde, state.settings.pompes])
  const [, force] = useReducer((x: number) => x + 1, 0)
  const T = useRef({ ph: 'idle' as Phase, r: 1, left: 0, dur: 0, end: 0, run: false, lb: -1, mid: false, call: null as string | null, callAt: 0, dit: 0, item: 0, place: false, demi: false, saute: 0 })
  const [mal, setMal] = useState(false)
  const opt = state.settings

  const steps = plan?.steps ?? []
  const i = Math.min(pos?.step ?? 0, Math.max(steps.length - 1, 0))
  const p = steps[i]
  const setPos = useCallback((fn: (d: Draft) => Draft) => update(s => (s.pos ? { ...s, pos: fn(s.pos) } : s)), [update])
  const iRef = useRef(i); iRef.current = i
  const prio = plan?.priority
  const filRef = useRef<string | undefined>(undefined); filRef.current = prio?.fil

  /* ---------- Déroulé ---------- */
  const setPhase = useCallback((ph: Phase, dur: number) => {
    const t = T.current, st = steps[iRef.current]
    // la consigne a déjà été dite pendant le repos : au départ, quelques mots suffisent
    const lu = ['prep', 'rest'].includes(t.ph) && t.dur - t.left > 8
    Object.assign(t, { ph, dur, left: dur, end: performance.now() + dur * 1000, lb: -1, mid: ph === 'work' && defile(st), call: null, callAt: dur - (lu ? 5 : 8), dit: dur, item: 0, place: false, demi: false, saute: 0 })
    const voix = (d: string) => say(opt.voice, d), nom = st.n > 1 ? `Round ${t.r}. ` : ''
    if (ph === 'work') {
      const r = st.rounds?.[t.r - 1]
      cloche(opt.snd); vibre()
      voix(r ? nom + (lu ? r.mot : r.txt) : defile(st) ? st.list[0] : nom + (st.mot ?? st.t))
    }
    if (ph === 'rest') { cloche(opt.snd, 2); vibre(); voix(st.rounds ? `Repos. Round ${t.r + 1} : ${st.rounds[t.r].txt}` : `Repos. Ensuite, ${st.pk === 'renfo' ? 'tour' : 'round'} ${t.r + 1} sur ${st.n}.`) }
    if (ph === 'prep') {
      note(opt.snd)
      const reperes = st.pk === 'repeter' || st.pk === 'ralentir' ? st.list.filter(x => !NOTE.test(x)).slice(0, 2) : [st.cue]
      voix(['Ensuite : ' + st.t, ...reperes, st.rounds ? `Premier round : ${st.rounds[0].txt}` : ''].filter(Boolean).join('. '))
    }
    if (ph === 'done') { cloche(opt.snd, 3); vibre(); voix('Terminé. Bravo.') }
    window.scrollTo(0, 0)
    force()
  }, [steps, opt.snd, opt.voice])

  const fini = useCallback(() => {
    T.current.run = false
    setPhase('done', 0)
    wake(false)
    go('fin')
  }, [setPhase])

  const advance = useCallback(() => {
    const t = T.current, st = steps[iRef.current]
    if (t.ph === 'rest') { t.r++; setPhase('work', st.w); return }
    if (t.ph !== 'work') { setPhase('work', st.w); return }
    const fait = Math.max(0, Math.round(st.w - Math.max(0, t.left) - t.saute))
    setPos(d => ({ ...d, worked: d.worked + fait }))
    if (t.r < st.n) {
      if (st.r) setPhase('rest', st.r)
      else { t.r++; setPhase('work', st.w) }
      return
    }
    if (iRef.current >= steps.length - 1) { fini(); return }
    iRef.current++
    t.r = 1
    setPos(d => ({ ...d, step: iRef.current }))
    setPhase('prep', Math.max(prepOf(steps[iRef.current]), restAfter(st)))
  }, [steps, setPhase, setPos, fini])

  useEffect(() => {
    const id = setInterval(() => {
      const t = T.current
      if (!t.run || ['done', 'idle'].includes(t.ph)) return
      const cur = steps[iRef.current]
      t.left = (t.end - performance.now()) / 1000
      // des mouvements qui s'enchaînent : chacun a son chrono, son départ et, s'il le faut, son changement de côté
      const m = t.ph === 'work' && defile(cur) ? moment(cur, t.left) : null
      const s = Math.ceil(m ? m.reste : t.left)
      if (m) {
        const x = cur.list[m.k]
        if (m.k > t.item) {
          Object.assign(t, { item: m.k, place: m.place, demi: false, lb: -1 })
          change(opt.snd); vibre(); say(opt.voice, (m.place ? 'Ensuite : ' : '') + x)
        } else if (t.place && !m.place) { Object.assign(t, { place: false, lb: -1 }); cloche(opt.snd); vibre() }
        else if (!m.place && !t.demi && m.reste <= m.duree / 2) {
          t.demi = true
          const autre = moitie(x)
          if (autre) { change(opt.snd); vibre(); say(opt.voice, autre) }
        }
      }
      // un rappel à mi-temps : l'écran est loin, la voix prend le relais. Pendant les annonces elle parle déjà : seule la consigne du coach passe
      const st = steps[iRef.current], gap = cadence(st, opt.calls), parle = !!gap && annoncesDe(st, t.r).length > 0
      const fil = TECHNIQUE.includes(st.pk) ? filRef.current : undefined
      if (t.ph === 'work' && !t.mid && t.dur >= 60 && t.left <= t.dur / 2 && (!parle || t.dit - t.left > 2.5)) {
        t.mid = true
        if (!parle || (fil && t.dur > 60)) {
          say(opt.voice, 'Mi-temps. ' + (fil || st.rounds?.[t.r - 1]?.mot || st.cue))
          t.callAt = Math.min(t.callAt, t.left - 6)
        }
      }
      // annonces : la première laisse le temps d'entendre la consigne, aucune dans les 5 dernières secondes
      if (t.ph === 'work' && gap && t.left <= t.callAt && t.left > 5) {
        const l = annoncesDe(st, t.r)
        if (l.length) {
          t.call = tire(l, t.call)
          t.dit = t.left
          const a = ANNONCES[t.call]
          // voix coupée : un bip prévient qu'il faut regarder l'écran
          if (opt.voice) say(true, a.dit ?? a.mot); else note(opt.snd)
        }
        // un peu d'irrégularité, pour ne pas anticiper
        t.callAt = t.left - gap * (0.8 + Math.random() * 0.4)
      }
      if (s <= 3 && s > 0 && s !== t.lb) { t.lb = s; tic(opt.snd) }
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
      wake(false)
      // le « Bravo » de la fin se termine sur l'écran suivant
      if (T.current.ph !== 'done') hush()
    }
  }, [])

  if (attendMedecin(state)) return <div className="wrap full"><a className="back" href="#/today">{Icon.left}Retour</a><Medecin /></div>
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
  const next = steps[i + 1]
  const paused = !t.run && !['idle', 'done'].includes(ph)

  const resetStep = () => { Object.assign(t, { run: false, r: 1, ph: 'idle', left: p.w }); hush() }
  const jump = (k: number) => {
    if (k < 0 || k >= steps.length) return
    resetStep(); iRef.current = k
    setPos(d => ({ ...d, step: k })); window.scrollTo(0, 0); force()
  }
  // une douleur : tout s'arrête, puis on choisit
  const douleur = () => { hush(); t.run = false; setMal(true) }
  const passeDouleur = () => { setMal(false); if (next) jump(i + 1); else fini() }
  const arrete = () => { setMal(false); resetStep(); wake(false); setPos(d => ({ ...d, arret: true })); go('fin') }

  const start = () => {
    audio()
    // reprise après un arrêt pour douleur : la séance redevient normale
    if (pos.arret) setPos(d => ({ ...d, arret: undefined }))
    t.run = true
    wake(true)
    setPhase('work', p.w)
  }
  const skip = () => { audio(); advance() }
  /** Un mouvement ne te plaît pas : le suivant, sans perdre les autres. Pendant l'installation : on démarre. */
  const saute = () => {
    const m = moment(p, t.left)
    if (!m.place && m.k >= p.list.length - 1) { skip(); return }
    audio()
    // rien ne s'est écoulé pendant l'arrondi : on tombe juste après la limite
    const d = m.reste + 0.01
    t.saute += d; t.left -= d; t.end -= d * 1000
    force()
  }
  const pause = () => { t.run = false; hush(); force() }
  const resume = () => { audio(); t.run = true; t.end = performance.now() + t.left * 1000; wake(true); force() }
  const more15 = () => { t.end += 15000; t.left += 15; t.dur += 15; force() }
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

  /* ---------- Affichage ---------- */
  const upcoming = ph === 'rest' ? t.r + 1 : t.r
  const round = p.rounds?.[upcoming - 1]
  const G = p.g ? GESTES[p.g] : null
  const coach = prio && (p.tag === 'priorite' || prio.geste === p.g) ? `Coach : « ${prio.text} »` : ''
  const rappel = TECHNIQUE.includes(p.pk) ? [coach, prio?.fil].filter(Boolean).join(' ') : ''
  const shadow = p.pk === 'situation'
  // un exercice peut changer de démonstration à chaque round
  const gDemo = round?.demo ?? p.demo ?? p.g
  const animKey = [gDemo, p.g].find(hasAnim) ?? (p.sch ? SCH2ANIM[p.sch] : undefined)
  const demo = <Demo key={gDemo} g={gDemo} defile>{animKey ? <Anim g={animKey} compact /> : p.sch ? <Schema k={p.sch} /> : null}</Demo>
  const annonces = annoncesDe(p, upcoming).length > 0
  const call = annonces && cadence(p, opt.calls) && t.call ? ANNONCES[t.call] : null
  const roundLabel = p.n > 1 ? `${p.pk === 'renfo' ? 'Tour' : 'Round'} ${upcoming} sur ${p.n}` : ''

  const encore = Math.max(1, Math.ceil(resteSecondes(steps, i, ph, t.r, t.left) / 60))
  // l'étape en cours se remplit au fil des rounds
  const fait = ph === 'idle' || ph === 'prep' ? 0.04 : Math.max(0.04, Math.min(1, (ph === 'rest' ? t.r : t.r - 1 + (p.w - Math.max(0, t.left)) / p.w) / p.n))
  const fin = (x: number) => (Math.ceil(x) <= 3 ? ' fin' : '')
  const top = (
    <>
      <div className="row between s-top">
        <button className="s-quit" onClick={quit}>{Icon.close}Quitter</button>
        <span className="s-etape"><b>Étape {i + 1} sur {steps.length}</b><small>{encore === 1 ? 'dernière minute' : `encore ${encore} min`}</small></span>
        <button className="s-round" aria-label={opt.voice ? 'Couper la voix' : 'Remettre la voix'} aria-pressed={opt.voice} onClick={() => toggleOpt('voice')}>{opt.voice ? Icon.voice : Icon.mute}</button>
      </div>
      <div className="s-segs" aria-hidden="true">{steps.map((_, k) => <i key={k} className={k < i ? 'on' : ''}>{k === i && <b style={{ transform: `scaleX(${fait})` }} />}</i>)}</div>
    </>
  )
  const sheet = mal && <Douleur onSuite={passeDouleur} onStop={arrete} onRetour={() => { setMal(false); if (ph !== 'idle') resume() }} dernier={!next} />
  const screen = (cls: string, content: ReactNode) => <div className={'sess ' + cls}>{content}{sheet}</div>

  /* ---------- Pendant l'effort ---------- */
  if (ph === 'work' && !paused) {
    const m = defile(p) ? moment(p, t.left) : null
    const avance = m ? (m.place ? 0 : 1 - m.reste / m.duree) : 1 - t.left / t.dur
    const barre = <div className="s-avance" aria-hidden="true"><i style={{ transform: `scaleX(${Math.max(0, Math.min(1, avance))})` }} /></div>
    const ctl = (
      <div className="s-ctl">
        <BoutonMal onClick={douleur} />
        <button className="s-pause" aria-label="Mettre en pause" onClick={pause}>{Icon.pause}</button>
        <button className="s-side s-suite" aria-label={!m ? 'Finir le round' : m.place ? 'Commencer ce mouvement' : m.k < p.list.length - 1 ? 'Mouvement suivant' : 'Finir'} onClick={m ? saute : skip}>{Icon.right}</button>
      </div>
    )
    // le geste reste visible pendant qu'on le travaille ; en shadow, la voix et l'annonce suffisent
    if (!shadow && !defile(p) && (videosOf(gDemo).length > 0 || animKey)) return screen('effort', <>
      {top}
      <Demo key={gDemo} g={gDemo} defile lent={p.pk === 'ralentir'}>{animKey ? <Anim g={animKey} compact /> : null}</Demo>
      {barre}
      <div className="s-geste" key={t.r}>
        <h1 className="sr">{p.t}</h1>
        <div className={'num s-time' + fin(t.left)} role="timer">{fmt(t.left)}</div>
        {call ? <><div className="num s-call">{call.mot}</div><div className="s-sous">{call.aide}</div></>
          : <><div className="num s-mot">{round?.mot ?? p.mot ?? MOTS[p.g ?? ''] ?? p.cue}</div>{round && <div className="s-sous">{round.txt}</div>}</>}
        {roundLabel && <div style={{ fontWeight: 600 }}>{roundLabel}</div>}
        {rappel && <div className="s-fil">{rappel}</div>}
      </div>
      {ctl}
    </>)
    // un mouvement à la fois
    const item = m ? p.list[m.k] : ''
    const [nom, detail] = item ? decoupe(item) : [round?.mot ?? p.cue, round?.txt]
    // l'exercice en cours se voit en grand, comme un geste ; le chrono est le sien, pas celui de toute l'étape
    const film = item ? exoDe(item) : undefined
    if (m && film) return screen('effort', <>
      {top}
      <Demo key={item} video={film}><div className="grow" /></Demo>
      {barre}
      <div className="s-geste" key={`${t.r}-${m.k}`}>
        <h1 className="sr">{p.t}</h1>
        <div className={'num s-time' + (m.place ? ' place' : fin(m.reste))} role="timer">{fmt(m.reste)}</div>
        {m.place && <b className="s-place">Installe-toi</b>}
        <div className="num s-mot">{nom}</div>
        {detail && <div className="s-sous">{detail}</div>}
        <div className="s-points" aria-hidden="true">{p.list.map((x, k) => <i key={x} className={k < m.k ? 'on' : k === m.k ? 'ici' : ''} />)}</div>
        <div className="small ink2">{[roundLabel, m.k < p.list.length - 1 ? `Ensuite : ${decoupe(p.list[m.k + 1])[0].replace(/^./, c => c.toLowerCase())}` : `Mouvement ${m.k + 1} sur ${p.list.length}`].filter(Boolean).join('. ')}</div>
      </div>
      {ctl}
    </>)
    return screen('effort', <>
      {top}
      <div className="s-mid">
        <h1 style={{ fontSize: p.t.length > 22 ? 32 : 40, lineHeight: 1 }}>{p.t}</h1>
        <div className={'num s-time' + (item ? ' small' : '') + fin(m ? m.reste : t.left)} role="timer">{fmt(m ? m.reste : t.left)}</div>
        {roundLabel && <div style={{ fontSize: 20, fontWeight: 600, color: 'var(--violet)' }}>{roundLabel}</div>}
        {rappel && <div className="s-fil">{rappel}</div>}
      </div>
      {barre}
      <div className={'s-cue' + (annonces ? ' avec-annonces' : '')}>
        {call ? <><div className="num s-call">{call.mot}</div><div className="ink2">{call.aide}</div></>
          : <><div className="num" style={{ fontSize: Math.min(annonces ? 34 : 44, cueSize(nom)) }}>{nom}</div>{detail && <div className="ink2">{detail.replace(/^./, c => c.toUpperCase())}</div>}</>}
        {m && <div className="small mute" style={{ marginTop: 6 }}>{m.k + 1} sur {p.list.length}</div>}
        {annonces && <Rythme />}
      </div>
      {ctl}
    </>)
  }

  /* ---------- Avant l'effort, repos, pause : ce qui vient, et comment le faire ---------- */
  const repos = ph === 'rest' || (paused && t.r > 1)
  const titre = repos && round ? round.mot : p.t
  const keys = repos && round ? [round.txt] : [...new Set([...(p.list.includes(p.cue) || defile(p) || (p.tag === 'priorite' && p.rounds) ? [] : [p.cue]), ...p.list])].filter(x => !NOTE.test(x))
  // la phrase du coach et le repère de réussite ne sont pas des étapes du geste
  const notes = repos ? [] : p.list.filter(x => NOTE.test(x))
  const label = paused ? 'En pause' : ph === 'idle' ? 'Prêt ?' : ph === 'prep' ? 'Prépare-toi' : 'Repos'
  const un = defile(p) ? durText(Math.floor(moment(p, p.w).duree)) : ''
  const duree = defile(p) ? (p.pk === 'renfo' ? `${p.n > 1 ? `${p.n} tours de ` : ''}${p.list.length} exercices, ${un} chacun` : `${p.list.length} mouvements de ${un}`) : p.n > 1 && !repos ? `${p.n} ${p.pk === 'renfo' ? 'tours' : 'rounds'} de ${durText(p.w)}` : `${roundLabel ? roundLabel + ', ' : ''}${durText(p.w)}`
  return screen('', <>
    {top}
    <div className="s-nav">
      {i > 0 ? <button onClick={() => jump(i - 1)}>{Icon.left}Exercice précédent</button> : <span />}
      {next && <button onClick={() => jump(i + 1)}>Passer{Icon.right}</button>}
    </div>
    <div className="row" style={{ gap: 14, alignItems: 'center' }}>
      {ph !== 'idle' && <span className="num s-clock s-rest" role="timer">{fmt(t.left)}</span>}
      <b className="s-clock" style={{ fontSize: 20 }}>{label}</b>
    </div>
    {!shadow && !defile(p) && demo}
    <div className="col monte" key={ph + i + '-' + t.r} style={{ gap: 6 }}>
      {(p.tag || p.et) && <span className="chip amber" style={{ alignSelf: 'flex-start' }}>{['Priorité coach', p.et].filter(Boolean).join(', ')}</span>}
      <div className="ink2" style={{ fontWeight: 600 }}>{duree}</div>
      <h1 style={{ fontSize: titre.length > 26 ? 36 : titre.length > 16 ? 40 : 46, lineHeight: 1 }}>{titre}</h1>
    </div>
    {defile(p) && <p className="ink2" style={{ margin: 0 }}>{p.cue}</p>}
    {defile(p) ? <Exos list={keys} /> : keys.length > 1 ? <ol className="s-keys">{keys.map(x => <li key={x}><span>{x}</span></li>)}</ol> : <p style={{ margin: 0, fontSize: 18 }}>{keys[0]}</p>}
    {notes.length > 0 && <div className="s-count col" style={{ gap: 6 }}>{notes.map(x => { const [a, b] = x.split(/ : (.*)/); return <div key={x}><b>{a} :</b> {b}</div> })}</div>}
    {!repos && round && <div className="s-count"><b>{p.n > 1 ? 'Premier round : ' : ''}{round.mot}.</b> {round.txt}</div>}
    {(p.g === 'corde' || p.g === 'cardio') && <ChoixCorde />}
    {p.g === 'renfo' && p.list.some(x => x.startsWith('Pompes')) && <div className="s-count col" style={{ gap: 8 }}><b>Tes pompes</b><ChoixPompes /></div>}
    {shadow && !repos && <Exemple />}
    {shadow && aDesAnnonces(p) && !repos && (
      <div className="s-count col" style={{ gap: 12 }}>
        <div><b>Annonces :</b> l'app dit ce que fait ton adversaire, ou le coup à lancer. Réagis, puis reviens en garde.{p.rounds && ' Au dernier round, elle se tait : à toi de choisir.'}</div>
        <Rythme />
      </div>
    )}
    <details>
      <summary>Détails de l'exercice</summary>
      <div className="dbody col" style={{ gap: 10 }}>
        {p.rounds && p.n > 1 && <ol className="clean ink2" style={{ marginTop: 0 }}>{p.rounds.map(x => <li key={x.mot}>{x.mot} : {x.txt.replace(/^./, c => c.toLowerCase())}</li>)}</ol>}
        {G && G.bad.length > 0 && <div className="small"><b style={{ color: 'var(--rose)' }}>À éviter :</b> {G.bad.slice(0, 2).join(' ')}</div>}
        {G && <div className="small"><b style={{ color: 'var(--lime)' }}>C'est bon si :</b> {G.ok}</div>}
        {PALIERS[p.pk] && <div className="small mute"><b>{PALIERS[p.pk][0]}.</b> {PALIERS[p.pk][1]}</div>}
        {G && p.g !== 'mobil' && <a className="link" href={`#/geste/${p.g}`}>Fiche complète : {G.n.toLowerCase()}{Icon.chev}</a>}
        <div className="row wrapf" style={{ gap: 8 }}>
          <button className="pick" aria-pressed={opt.snd} onClick={() => toggleOpt('snd')}>Sons {opt.snd ? 'oui' : 'non'}</button>
        </div>
      </div>
    </details>
    <div className="grow" />
    <div className="s-go row">
      {ph !== 'idle' && !paused && <>
        <button className="btn ghost big fit" onClick={more15}>+ 15 s</button>
        <button className="btn ghost big fit" aria-label="Mettre en pause" onClick={pause}>{Icon.pause}</button>
      </>}
      <button className="btn big" onClick={paused ? resume : ph === 'idle' ? start : skip}>{paused ? 'Reprendre' : 'Commencer'}</button>
    </div>
  </>)
}
