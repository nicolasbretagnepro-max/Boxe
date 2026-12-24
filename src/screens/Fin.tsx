import { useState } from 'react'
import { GESTES, GRADED } from '../data/gestes'
import { BILAN } from '../data/seances'
import { aFroid, etatGeste, FROID, gestesANoter, noterGeste, pratiques, repsHistory, REUSSI } from '../logic/coach'
import { finDate, fmtDate, fmtLong, today } from '../logic/dates'
import { sessionFor } from '../logic/plan'
import { notionOf } from '../logic/pratique'
import { uid, type AppState, type Draft, type Feel, type GesteProgress } from '../logic/state'
import { go, useStore } from '../store'
import { Icon } from '../ui/common'
import Note5 from '../ui/Note5'

export default function Fin() {
  const { state, update } = useStore()
  const pos = state.pos
  const [met, setMet] = useState<boolean | null>(null)
  const [notes, setNotes] = useState<Record<string, number | undefined>>({})
  const [feel, setFeel] = useState<Feel | null>(null)
  if (!pos) {
    return <div className="wrap full"><h1>Pas de séance en cours</h1><a className="btn" href="#/today">Retour à l'accueil</a></div>
  }
  if (pos.arret) return <FinArret pos={pos} />
  if (pos.mini) return <FinMini pos={pos} />
  const plan = sessionFor(state, pos.date, pos.minutes, pos.seanceId)
  const q = plan.seance
  const score = pos.checks.filter(Boolean).length
  const need = q.id === BILAN ? 4 : 3
  const missing = (q.must ?? []).filter(k => !pos.checks[k])
  const suggested = score >= need && !missing.length
  const avis = !q.criteria.length ? '' : `Tu as coché ${score} critère${score > 1 ? 's' : ''} sur ${q.criteria.length}${suggested ? ' : tu peux valider.' : '.'}`
  const allReps = Object.values(pos.reps).reduce((a, [o, n]) => [a[0] + o, a[1] + n], [0, 0])
  const pct = allReps[1] ? Math.round((100 * allReps[0]) / allReps[1]) : null
  const chartG = q.focus.find(g => pos.reps[g]?.[1]) ?? Object.keys(pos.reps)[0] ?? null
  const hist = chartG ? [...repsHistory(state, chartG, 5), ...(pos.reps[chartG]?.[1] ? [{ date: pos.date, pct: Math.round((100 * pos.reps[chartG][0]) / pos.reps[chartG][1]) }] : [])] : []
  const minutes = Math.max(1, Math.round(pos.worked / 60))
  // une séance reprise plus tard compte le jour où elle est finie
  const day = today()
  const aNoter = gestesANoter(state.gestes, plan.steps, q.focus)
  // la note d'un rappel à froid est donnée pendant l'exercice : seul le premier essai compte
  const froids = plan.steps.filter(aFroid).flatMap(s => {
    const m = (pos.marks ?? []).find(x => x.g === s.g && x.froid)
    return m ? [{ g: m.g, n: m.n / 2, apres: noterGeste(state.gestes[m.g], m.n / 2, true, day) }] : []
  })

  const finish = () => {
    update((s): AppState => {
      const gestes = { ...s.gestes }
      for (const g of q.focus) if (!gestes[g] && pos.reps[g]?.[1]) gestes[g] = { status: 'learning' }
      // sans réponse, rien ne change
      for (const g of aNoter) { const n = notes[g]; if (n !== undefined) gestes[g] = noterGeste(gestes[g], n, false, day) }
      for (const f of froids) gestes[f.g] = f.apres
      return {
        ...s,
        gestes,
        seances: met === null ? s.seances : { ...s.seances, [q.id]: met ? 'ok' : (s.seances[q.id] === 'ok' ? 'ok' : 'redo') },
        sessions: [...s.sessions, { id: uid(), date: day, seanceId: q.id, minutes, completed: true, feel: feel ?? undefined, score, scoreMax: q.criteria.length, criterionMet: met ?? undefined, reps: pos.reps, marks: pos.marks }],
        pos: undefined,
      }
    })
    go('today')
  }

  const mois = pratiques(state, day.slice(0, 7)) + 1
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
        {avis && <div className="small">{avis}</div>}
        {score >= need && missing.length > 0 && <div className="small"><b>Il manque un critère obligatoire :</b> {missing.map(k => q.criteria[k].toLowerCase()).join(', ')}.</div>}
        <div className="grid2">
          <button className="seg" aria-pressed={met === true} onClick={() => setMet(true)}>Oui, validé</button>
          <button className="seg" aria-pressed={met === false} onClick={() => setMet(false)}>Pas encore</button>
        </div>
        <div className="xs mute">{met === null ? (q.bonus ? 'Facultatif : ça ne change pas ta prochaine séance.' : 'Sans réponse, cette séance reste ta prochaine séance.') : met ? (q.bonus ? 'Objectif atteint. Tu peux la refaire quand tu veux.' : 'Tu passes à la séance suivante.') : q.bonus ? 'Normal et prévu : refais-la quand tu veux. Ta prochaine séance ne change pas.' : 'Normal et prévu : la prochaine fois, tu refais cette séance.'}</div>
      </div>

      {froids.length > 0 && (
        <div className="card col">
          <b>{froids.length > 1 ? 'Tes rappels à froid' : 'Ton rappel à froid'}</b>
          {froids.map(f => (
            <div key={f.g} className="small"><b>{GESTES[f.g].n} : {f.n} sur 5.</b> <span className="ink2">{bilanFroid(f.n, f.apres)}</span></div>
          ))}
        </div>
      )}

      {aNoter.length > 0 && (
        <div className="card col" style={{ gap: 14 }}>
          <div>
            <b>{aNoter.length > 1 ? 'Ces gestes tiennent ?' : 'Ce geste tient ?'}</b>
            <div className="small ink2">Refais 5 essais de chaque, puis note combien sont réussis. À partir de {REUSSI}, le geste tient.</div>
          </div>
          {aNoter.map(g => <Note5 key={g} g={g} n={notes[g]} onChange={n => setNotes(x => ({ ...x, [g]: n }))} info={pos.reps[g]?.[1] ? `${pos.reps[g][0]} sur ${pos.reps[g][1]} pendant la séance` : undefined} />)}
          <div className="xs mute">Facultatif : sans réponse, rien ne change.</div>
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

      <div className="card row">
        <div className="num" style={{ fontSize: 40, color: 'var(--lime)' }}>{mois}</div>
        <div><b>pratique{mois > 1 ? 's' : ''} ce mois-ci</b><div className="small mute">Avec celle-ci. {state.settings.club ? 'Séances, révisions, 5 minutes et cours comptent.' : 'Séances, révisions et 5 minutes comptent.'}</div></div>
      </div>

      <button className="btn" onClick={finish}>Enregistrer et terminer</button>
      <button className="btn ghost" onClick={() => go('today')}>Finir plus tard</button>
    </div>
  )
}

/** Ce que change un rappel à froid, en une phrase */
function bilanFroid(n: number, p: GesteProgress): string {
  if (n < REUSSI) return etatGeste(p) === 2 ? 'Il repasse en « Tient en séance » et revient dès la prochaine séance.' : 'À travailler : il revient dès la prochaine séance.'
  if (etatGeste(p) === 3) return `Tient à froid, à ${FROID} dates différentes. Prochain rappel le ${finDate(p.nextReview!)}`
  return `Réussi à froid 1 fois sur ${FROID}. On le revoit le ${finDate(p.nextReview!)}`
}

/** Séance arrêtée à cause d'une douleur : on enregistre ce qui est fait, sans demander un essai de plus */
function FinArret({ pos }: { pos: Draft }) {
  const { update } = useStore()
  const minutes = Math.max(1, Math.round(pos.worked / 60)), day = today()
  const finish = (vers: 'today' | 'reglages') => {
    update((s): AppState => ({
      ...s, pos: pos.after,
      sessions: [...s.sessions, { id: uid(), date: day, seanceId: pos.seanceId, ...(pos.mini ? { mini: pos.mini } : {}), minutes, completed: true, arret: true, reps: pos.reps, marks: pos.marks }],
    }))
    go(vers)
  }
  return (
    <div className="sess">
      <button className="s-quit" onClick={() => { update(s => (s.pos ? { ...s, pos: { ...s.pos, arret: undefined } } : s)); go('play') }}>{Icon.left}Retour à la séance</button>
      <div className="s-mid" style={{ gap: 14 }}>
        <h1 style={{ fontSize: 52, lineHeight: 1 }}>Séance arrêtée</h1>
        <p className="ink2" style={{ margin: 0, fontSize: 18 }}>Tu as bien fait. Repose la zone, et ne reprends que quand la douleur est passée. Si elle dure plus de quelques jours, montre-la à un médecin ou à un kiné.</p>
        <div className="card alerte"><b>Douleur à la poitrine ou malaise ?</b><br />Appelle le 15 ou le 112.</div>
      </div>
      <button className="btn big" onClick={() => finish('today')}>Enregistrer et terminer</button>
      <button className="btn ghost big" onClick={() => finish('reglages')}>Signaler une gêne pour adapter les exercices</button>
    </div>
  )
}

/** Fin des 5 minutes : une seule note, facultative, si le geste ne tient pas encore */
function FinMini({ pos }: { pos: Draft }) {
  const { state, update } = useStore()
  const [note, setNote] = useState<number | undefined>()
  const n = notionOf(pos.mini!)
  const g = n?.geste && GRADED.includes(n.geste) ? n.geste : null
  const [ok, total] = (g && pos.reps[g]) || [0, 0]
  const day = today()
  const aNoter = !!g && total > 0 && etatGeste(state.gestes[g]) < 2
  const finish = () => {
    update((s): AppState => {
      const gestes = { ...s.gestes }
      if (g && note !== undefined) gestes[g] = noterGeste(gestes[g], note, false, day)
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
        <h1 style={{ fontSize: 60, lineHeight: 1 }}>{pos.libre ? 'Séance libre' : n?.name}</h1>
        <p className="ink2" style={{ fontSize: 18 }}>{total > 0 ? `${ok} répétitions réussies sur ${total}.` : pos.libre ? `${pos.libre.rounds} round${pos.libre.rounds > 1 ? 's' : ''} à l’annonce.` : 'Tes 5 minutes sont faites.'} C'est noté dans ton carnet.</p>
        {aNoter && <div className="card col" style={{ marginTop: 14 }}>
          <div className="small ink2">Refais 5 essais : combien sont réussis ? Facultatif.</div>
          <Note5 g={g!} n={note} onChange={setNote} />
        </div>}
        {pos.after && <p className="ink2">Ta séance en cours t'attend sur l'accueil.</p>}
      </div>
      <button className="btn big" onClick={finish}>Enregistrer et terminer</button>
    </div>
  )
}
