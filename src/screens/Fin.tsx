import { useState } from 'react'
import { GESTES, GRADED } from '../data/gestes'
import { isDue, repsHistory, reviewFromReps, reviewGeste, reviewsToJudge, validateGeste, weekStreak } from '../logic/coach'
import { fmtDate, fmtLong, today } from '../logic/dates'
import { sessionFor } from '../logic/plan'
import { notionOf } from '../logic/pratique'
import { uid, type AppState, type Draft, type Feel } from '../logic/state'
import { go, useStore } from '../store'
import { Icon } from '../ui/common'

export default function Fin() {
  const { state, update } = useStore()
  const pos = state.pos
  const [met, setMet] = useState<boolean | null>(null)
  const [kept, setKept] = useState<Record<string, boolean>>({})
  const [feel, setFeel] = useState<Feel | null>(null)
  if (!pos) {
    return <div className="wrap full"><h1>Pas de séance en cours</h1><a className="btn" href="#/today">Retour à l'accueil</a></div>
  }
  if (pos.mini) return <FinMini pos={pos} />
  const plan = sessionFor(state, pos.date, pos.minutes, pos.seanceId)
  const q = plan.seance
  const score = pos.checks.filter(Boolean).length
  const need = q.id === 8 ? 4 : 3
  const missing = (q.must ?? []).filter(k => !pos.checks[k])
  const suggested = score >= need && !missing.length
  const allReps = Object.values(pos.reps).reduce((a, [o, n]) => [a[0] + o, a[1] + n], [0, 0])
  const pct = allReps[1] ? Math.round((100 * allReps[0]) / allReps[1]) : null
  const chartG = q.focus.find(g => pos.reps[g]?.[1]) ?? Object.keys(pos.reps)[0] ?? null
  const hist = chartG ? [...repsHistory(state, chartG, 5), ...(pos.reps[chartG]?.[1] ? [{ date: pos.date, pct: Math.round((100 * pos.reps[chartG][0]) / pos.reps[chartG][1]) }] : [])] : []
  const minutes = Math.max(1, Math.round(pos.worked / 60))
  const finalMet = met ?? suggested
  // une séance reprise plus tard compte le jour où elle est finie
  const day = today()
  const reviews = reviewsToJudge(state.gestes, plan.steps, q.focus, pos.date)
  const verdict = (g: string) => kept[g] ?? reviewFromReps(pos.reps[g])

  const finish = () => {
    update((s): AppState => {
      const gestes = { ...s.gestes }
      if (finalMet) for (const g of q.focus) {
        if (gestes[g]?.status !== 'acquired') gestes[g] = validateGeste(gestes[g], day)
        else if (isDue(gestes[g], day)) gestes[g] = reviewGeste(gestes[g], true, day)
      }
      if (!finalMet) for (const g of q.focus) if (!gestes[g]) gestes[g] = { status: 'learning' }
      // sans réponse ni répétition comptée, le rappel reste dû
      for (const g of reviews) {
        const ok = verdict(g)
        if (ok !== null) gestes[g] = reviewGeste(gestes[g], ok, day)
      }
      return {
        ...s,
        gestes,
        seances: { ...s.seances, [q.id]: finalMet ? 'ok' : (s.seances[q.id] === 'ok' ? 'ok' : 'redo') },
        sessions: [...s.sessions, { id: uid(), date: day, seanceId: q.id, minutes, completed: true, feel: feel ?? undefined, score, scoreMax: q.criteria.length, criterionMet: finalMet, reps: pos.reps, marks: pos.marks }],
        pos: undefined,
      }
    })
    go('today')
  }

  const streakAfter = weekStreak({ ...state, sessions: [...state.sessions, { id: 'x', date: day, seanceId: q.id, minutes, completed: true, reps: {} }] }, day)
  const maxPct = Math.max(100, ...hist.map(h => h.pct))

  return (
    <div className="wrap full">
      <button className="s-quit" onClick={() => go('play')}>{Icon.left}Retour à la séance</button>
      <div>
        <div className="eyebrow">{fmtLong(pos.date)} · {q.name}</div>
        <h1 style={{ fontSize: 44 }}>Séance terminée</h1>
      </div>
      <div className="grid3">
        <div className="card tight"><div className="num" style={{ fontSize: 30 }}>{minutes}</div><div className="xs mute">min de travail</div></div>
        <div className="card tight"><div className="num" style={{ fontSize: 30 }}>{q.criteria.length ? `${score}/${q.criteria.length}` : '—'}</div><div className="xs mute">critères</div></div>
        <div className="card tight"><div className="num" style={{ fontSize: 30 }}>{pct === null ? '—' : pct + ' %'}</div><div className="xs mute">de réussite</div></div>
      </div>

      {chartG && hist.length > 1 && (
        <div className="card">
          <b>{GESTES[chartG].n} : ta progression</b>
          <div className="small mute">Répétitions réussies, séance par séance</div>
          <div className="chart" style={{ marginTop: 10 }} role="img" aria-label={hist.map(h => `${fmtDate(h.date)} : ${h.pct} %`).join(', ')}>
            {hist.map((h, k) => (
              <div key={k}><span className="xs mute">{h.pct} %</span><span className="v" style={{ height: `${(80 * h.pct) / maxPct}%` }} /><span className="xs mute">{fmtDate(h.date)}</span></div>
            ))}
          </div>
        </div>
      )}

      <div className="card col">
        <b>Critère atteint ?</b>
        <div className="small ink2">{q.goal}</div>
        {score >= need && missing.length > 0 && <div className="small"><b>Il manque un critère obligatoire :</b> {missing.map(k => q.criteria[k].toLowerCase()).join(', ')}.</div>}
        <div className="grid2">
          <button className="seg" aria-pressed={finalMet} onClick={() => setMet(true)}>Oui, validé</button>
          <button className="seg" aria-pressed={!finalMet} onClick={() => setMet(false)}>Pas encore</button>
        </div>
        <div className="xs mute">{finalMet ? `Les gestes de la séance sont réussis. Ils reviennent en rappel dans 3 jours : s'ils tiennent encore, ils seront confirmés.` : q.bonus ? 'Normal et prévu : refais-la quand tu veux. Ta prochaine séance ne change pas.' : 'Normal et prévu : la prochaine fois, tu refais cette séance.'}</div>
      </div>

      {reviews.length > 0 && (
        <div className="card col">
          <b>Tes rappels tiennent toujours ?</b>
          {reviews.map(g => (
            <div key={g} className="col" style={{ gap: 6 }} role="group" aria-label={GESTES[g].n}>
              <div className="small"><b>{GESTES[g].n}</b> <span className="ink2">: {GESTES[g].ok}</span></div>
              <div className="grid2">
                <button className="seg" aria-pressed={verdict(g) === true} onClick={() => setKept(k => ({ ...k, [g]: true }))}>Oui, tenu</button>
                <button className="seg" aria-pressed={verdict(g) === false} onClick={() => setKept(k => ({ ...k, [g]: false }))}>À reprendre</button>
              </div>
            </div>
          ))}
          <div className="xs mute">Sans réponse, le rappel revient à la prochaine séance.</div>
        </div>
      )}

      <div className="col">
        <b>C'était comment ?</b>
        <div className="grid3">
          {([['facile', 'Trop facile'], ['juste', 'Juste bien'], ['dur', 'Trop dur']] as const).map(([k, l]) => (
            <button key={k} className="seg" aria-pressed={feel === k} onClick={() => setFeel(k)}>{l}</button>
          ))}
        </div>
        <span className="xs mute">Après deux séances trop dures ou trop faciles, l'app te propose une autre durée.</span>
      </div>

      {streakAfter > 0 && <div className="card row">
        <div className="num" style={{ fontSize: 40, color: 'var(--green)' }}>{streakAfter}</div>
        <div><b>semaine{streakAfter > 1 ? 's' : ''} complète{streakAfter > 1 ? 's' : ''} d'affilée</b><div className="small mute">{state.settings.homePerWeek} séances maison par semaine</div></div>
      </div>}

      <button className="btn" onClick={finish}>Enregistrer et terminer</button>
      <button className="btn ghost" onClick={() => go('today')}>Finir plus tard</button>
    </div>
  )
}

/** Fin des 5 minutes : rien à remplir, juste à enregistrer */
function FinMini({ pos }: { pos: Draft }) {
  const { update } = useStore()
  const n = notionOf(pos.mini!)
  const g = n?.geste && GRADED.includes(n.geste) ? n.geste : null
  const [ok, total] = (g && pos.reps[g]) || [0, 0]
  const day = today()
  const finish = () => {
    update((s): AppState => {
      const gestes = { ...s.gestes }
      const kept = g ? reviewFromReps(pos.reps[g]) : null
      if (g && isDue(gestes[g], day) && kept !== null) gestes[g] = reviewGeste(gestes[g], kept, day)
      else if (g && !gestes[g]) gestes[g] = { status: 'learning' }
      return {
        ...s, gestes, pos: pos.after,
        sessions: [...s.sessions, { id: uid(), date: day, seanceId: 0, mini: pos.mini, minutes: Math.max(1, Math.round(pos.worked / 60)), completed: true, reps: pos.reps, marks: pos.marks }],
      }
    })
    go('today')
  }
  return (
    <div className="sess">
      <button className="s-quit" onClick={() => go('play')}>{Icon.left}Retour</button>
      <div className="s-mid">
        <h1 style={{ fontSize: 60, lineHeight: 1 }}>{n?.name}</h1>
        <p className="ink2" style={{ fontSize: 18 }}>{total > 0 ? `${ok} répétitions réussies sur ${total}.` : 'Tes 5 minutes sont faites.'} C'est noté dans ton carnet.</p>
        {pos.after && <p className="ink2">Ta séance en cours t'attend sur l'accueil.</p>}
      </div>
      <button className="btn big" onClick={finish}>Enregistrer et terminer</button>
    </div>
  )
}
