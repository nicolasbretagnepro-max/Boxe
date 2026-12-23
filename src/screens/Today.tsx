import { useState } from 'react'
import { GESTES } from '../data/gestes'
import { BONUS, LEVELS } from '../data/seances'
import { feelAdvice, levelDone, levelProgress, totalSeconds, weekCount } from '../logic/coach'
import { diffDays, fmtLong, today } from '../logic/dates'
import { sessionFor } from '../logic/plan'
import { go, useStore } from '../store'
import { Icon, TabBar } from '../ui/common'

export default function Today() {
  const { state, update } = useStore()
  const t = today()
  const advice = feelAdvice(state)
  const [minutes, setMinutes] = useState<20 | 30 | 45>(advice ?? state.settings.minutes)
  const plan = sessionFor(state, t, minutes)
  const done = weekCount(state, t)
  const per = state.settings.homePerWeek
  const doneToday = state.sessions.some(s => s.date === t && s.completed)
  const lvl = LEVELS[0]
  const acquired = levelProgress(state, lvl.gestes)
  // une séance interrompue reste à reprendre pendant une semaine
  const draft = state.pos && diffDays(t, state.pos.date) <= 7 ? state.pos : null
  const sp = state.sparring.date && diffDays(state.sparring.date, t) >= 0 ? state.sparring : null

  const start = () => {
    update(s => ({ ...s, pos: { seanceId: plan.seance.id, step: 0, minutes, date: t, reps: {}, checks: [], worked: 0 } }))
    go('play')
  }

  return (
    <div className="wrap">
      <div className="row between" style={{ alignItems: 'flex-start' }}>
        <div>
          <div className="eyebrow">{fmtLong(t)}</div>
          <h1>Aujourd'hui</h1>
        </div>
        <a href="#/reglages" className="back" aria-label="Réglages"><span style={{ width: 24, height: 24, display: 'inline-flex' }}>{Icon.gear}</span></a>
      </div>
      <div className="row" aria-label={`${done} séance(s) maison sur ${per} cette semaine`} style={{ marginTop: -6 }}>
        <div className="weekbar">{Array.from({ length: per }, (_, i) => <span key={i} className={i < done ? 'on' : ''} />)}</div>
        <span className="small mute">{done} / {per} séances maison cette semaine</span>
      </div>

      {draft && (
        <a href="#/play" className="card hl row" style={{ textDecoration: 'none' }}>
          <div className="grow"><b>Reprendre la séance</b><div className="small mute">{draft.date === t ? 'Tu' : `${fmtLong(draft.date)} : tu`} t'es arrêté à l'étape {draft.step + 1}</div></div>
          {Icon.chev}
        </a>
      )}

      {plan.priority ? (
        <div className="card">
          <div className="label" style={{ color: 'var(--amber)' }}>Priorité de la semaine</div>
          <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4, lineHeight: 1.3 }}>{plan.priority.text}</div>
          <div className="small mute" style={{ marginTop: 2 }}>
            Coach, {fmtLong(plan.priority.date).toLowerCase()}{plan.priority.geste && GESTES[plan.priority.geste] ? ` · ${GESTES[plan.priority.geste].n.toLowerCase()}` : ''} · intégré à ta séance
          </div>
        </div>
      ) : (
        <a href="#/journal/new" className="card dash" style={{ textDecoration: 'none' }}>
          <div className="label">Priorité de la semaine</div>
          <div className="small ink2" style={{ marginTop: 4 }}>Aucune correction récente. Après ton prochain cours, raconte-le à Claude dans la conversation : la correction du coach deviendra ta priorité.</div>
        </a>
      )}

      <div className="card red col" style={{ gap: 12 }}>
        <div className="eyebrow">
          {doneToday ? 'Séance faite aujourd\'hui · une autre est possible' : levelDone(state) ? 'Niveau 1 validé, entretien' : 'Ta prochaine séance'} · {plan.seance.name}
        </div>
        <h2 style={{ fontSize: 32 }}>{plan.seance.sub}</h2>
        <div className="row" role="group" aria-label="Durée">
          {([20, 30, 45] as const).map(m => (
            <button key={m} className="btn sm" aria-pressed={minutes === m} onClick={() => setMinutes(m)}
              style={{ flex: 1, background: minutes === m ? '#fff' : 'rgba(255,255,255,.18)', color: minutes === m ? '#b3141f' : '#fff' }}>{m} min</button>
          ))}
        </div>
        {advice && <div className="small" style={{ color: '#ffe2e4' }}>{advice === 20 ? 'Tes 2 dernières séances étaient dures : version courte proposée.' : 'Tes 2 dernières séances étaient faciles : version longue proposée.'}</div>}
        <a href={`#/apercu/${minutes}`} className="link" style={{ color: '#ffe2e4' }}>{plan.steps.length} étapes · ≈ {Math.round(totalSeconds(plan.steps) / 60)} min · voir le détail ›</a>
        <button className="btn white" onClick={start}>{Icon.play}Démarrer</button>
      </div>

      {BONUS.map(b => (
        <a key={b.id} href={`#/apercu/${minutes}/${t}/${b.id}`} className="card row" style={{ textDecoration: 'none' }}>
          <div className="grow"><div className="label">Séance à la carte</div><b>{b.sub}</b><div className="small mute">3 défenses, 3 ripostes. Ta prochaine séance ne change pas.</div></div>
          {Icon.chev}
        </a>
      ))}

      <div className="grid2">
        <a href="#/sparring" className="card col" style={{ textDecoration: 'none', gap: 4 }}>
          <span className="xs mute">Sparring</span>
          {sp ? <>
            <span className="num" style={{ fontSize: 30 }}>{diffDays(sp.date!, t) === 0 ? 'Jour J' : 'J-' + diffDays(sp.date!, t)}</span>
            <span className="small ink2" style={{ lineHeight: 1.3 }}>{sp.objectif ?? 'Choisis un objectif'}</span>
          </> : <>
            <span className="num" style={{ fontSize: 24 }}>À planifier</span>
            <span className="small ink2">Date et objectif</span>
          </>}
        </a>
        <a href="#/parcours" className="card col" style={{ textDecoration: 'none', gap: 4 }}>
          <span className="xs mute">Niveau 1 · {lvl.name}</span>
          <span className="num" style={{ fontSize: 30 }}>{acquired} / {lvl.gestes.length}</span>
          <span className="bar" style={{ height: 6, marginTop: 4 }}><i style={{ width: `${(100 * acquired) / lvl.gestes.length}%` }} /></span>
        </a>
      </div>

      <div className="card dash small ink2">
        <b style={{ color: 'var(--ink)' }}>Après le club</b> : raconte ton cours à Claude dans la conversation, il remplit ton journal et ajuste tes séances. <a className="link" href="#/journal/new" style={{ minHeight: 0 }}>Ou note-le ici</a>
      </div>
      <TabBar cur="today" />
    </div>
  )
}
