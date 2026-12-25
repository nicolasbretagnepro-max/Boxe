import Exos from '../ui/Exos'
import { totalSeconds } from '../logic/coach'
import { fmtLong, today } from '../logic/dates'
import { sessionFor } from '../logic/plan'
import { canReplace } from '../logic/pratique'
import { attendMedecin } from '../logic/state'
import { back, go, useStore } from '../store'
import { ChoixCorde } from '../ui/Physique'
import { Icon, stepDur } from '../ui/common'

export default function Apercu({ params }: { params: string[] }) {
  const { state, update } = useStore()
  const t = today()
  const minutes = ([20, 30, 45].includes(+params[0]) ? +params[0] : state.settings.minutes) as 20 | 30 | 45
  const date = params[1] || t
  const sid = params[2] ? +params[2] : undefined
  const plan = sessionFor(state, date, minutes, sid)
  const q = plan.seance
  const isToday = date === t

  const start = () => {
    if (!canReplace(state.pos)) return
    update(s => ({ ...s, pos: { seanceId: q.id, step: 0, minutes, date: t, worked: 0 } }))
    go('play')
  }

  /** Séance déjà maîtrisée : elle sort du programme, sans être comptée comme réussie */
  const passer = (oui: boolean) => {
    update(s => { const seances = { ...s.seances }; if (oui) seances[q.id] = 'skip'; else delete seances[q.id]; return { ...s, seances } })
    go(oui ? 'today' : 'parcours')
  }

  let lastB = ''
  return (
    <div className="wrap full">
      <div className="row between">
        <button className="back" onClick={() => back()}>{Icon.left}Retour</button>
        <span className="small mute">{fmtLong(date)}</span>
      </div>
      <div>
        <div className="eyebrow">{q.name}</div>
        <h1 style={{ fontSize: 36 }}>{q.sub}</h1>
      </div>
      <div className="row wrapf" style={{ gap: 6 }}>
        <span className="chip">≈ {Math.round(totalSeconds(plan.steps) / 60)} min</span>
        {[plan.steps.some(s => s.g === 'corde') && 'Corde', plan.steps.some(s => s.pk === 'renfo' && /haltère/.test(s.list.join())) && 'Haltères'].filter(Boolean).map(m => <span key={m as string} className="chip">{m}</span>)}
        {plan.noLegs && <span className="chip amber">Club demain : pas de jambes</span>}
      </div>
      <p className="ink2" style={{ margin: 0 }}>{q.pourquoi}</p>
      {plan.steps.some(s => s.g === 'corde' || s.g === 'cardio') && <ChoixCorde />}
      <div className="card ok tight small"><b style={{ color: 'var(--lime)' }}>Objectif :</b> {q.goal}</div>

      <p className="small ink2" style={{ margin: 0 }}>Une douleur, un vertige ? Arrête l'exercice et repose-toi. Tu peux passer n'importe quelle étape.</p>

      {q.before && <div className="card tight small"><b>Avant de commencer :</b> {q.before[0]} <a className="link" href={`#/geste/${q.before[1]}`}>Voir la fiche{Icon.chev}</a></div>}

      <div className="col" style={{ gap: 6 }}>
        {plan.steps.map((p, i) => {
          const head = p.b !== lastB ? (lastB = p.b, <div key={'h' + i} className="label" style={{ marginTop: 8 }}>{p.b}</div>) : null
          return (
            <div key={i}>
              {head}
              <details>
                <summary style={{ fontWeight: 500 }}>
                  <span className="steprow grow" style={{ minHeight: 0 }}>
                    <span className="k">{i + 1}</span>
                    <span>{p.t}{p.tag === 'priorite' && <span className="chip amber" style={{ marginLeft: 6, padding: '2px 8px' }}>coach{p.et && `, ${p.et}`}</span>}</span>
                    <span className="d">{stepDur(p)}</span>
                  </span>
                </summary>
                <div className="dbody">
                  <p><b>{p.cue}</b></p>
                  {p.rounds ? <ol className="clean">{p.rounds.map(x => <li key={x.mot}><b>{x.mot}.</b> {x.txt}</li>)}</ol> : <Exos list={p.list} simple />}
                  {p.g && <a className="link" href={`#/geste/${p.g}`}>Fiche du geste{Icon.chev}</a>}
                </div>
              </details>
            </div>
          )
        })}
      </div>

      {state.seances[q.id] !== 'ok' && (
        state.seances[q.id] === 'skip'
          ? <button className="btn ghost" onClick={() => passer(false)}>Remettre au programme</button>
          : <button className="btn ghost" onClick={() => passer(true)}>Je la maîtrise déjà : passer</button>
      )}
      {attendMedecin(state) ? <a className="btn" href="#/today">Avis médical d'abord</a> : isToday ? (
        <div style={{ position: 'sticky', bottom: 16 }}><button className="btn" onClick={start}>{Icon.play}Commencer la séance</button></div>
      ) : (
        <p className="small mute">Aperçu : le contenu exact sera ajusté le jour même (priorité du coach, exercices physiques).</p>
      )}
    </div>
  )
}
