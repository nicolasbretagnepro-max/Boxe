import { totalSeconds } from '../logic/coach'
import { fmtLong, today } from '../logic/dates'
import { sessionFor } from '../logic/plan'
import { canReplace } from '../logic/pratique'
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
    update(s => ({ ...s, pos: { seanceId: q.id, step: 0, minutes, date: t, reps: {}, checks: [], worked: 0 } }))
    go('play')
  }

  let lastB = ''
  return (
    <div className="wrap full">
      <div className="row between">
        <button className="back" onClick={() => back()}>‹ Retour</button>
        <span className="small mute">{fmtLong(date)}</span>
      </div>
      <div>
        <div className="eyebrow">{q.name}{q.bonus ? ' · Quand tu veux' : ' · Niveau 1'}</div>
        <h1 style={{ fontSize: 36 }}>{q.sub}</h1>
      </div>
      <div className="row wrapf" style={{ gap: 6 }}>
        <span className="chip">≈ {Math.round(totalSeconds(plan.steps) / 60)} min</span>
        {q.mat.filter(m => m === 'Haltères' ? plan.steps.some(s => s.pk === 'renfo') : m !== 'Corde' || plan.steps.some(s => s.g === 'corde')).map(m => <span key={m} className="chip">{m}</span>)}
        {plan.noLegs && q.steps.some(s => s.legs) && plan.steps.some(s => s.pk === 'renfo') && <span className="chip amber">Club demain : pas de jambes</span>}
      </div>
      {plan.steps.some(s => s.g === 'corde' || s.g === 'cardio') && <ChoixCorde />}
      <div className="card ok tight small"><b style={{ color: 'var(--greentxt)' }}>{q.bonus ? 'Objectif :' : 'Critère pour passer à la suite :'}</b> {q.goal}</div>

      {q.before && <div className="card tight small"><b>Avant de commencer :</b> {q.before[0]} <a className="link" href={`#/geste/${q.before[1]}`}>Voir la fiche ›</a></div>}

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
                    <span>{p.t}{p.tag === 'priorite' && <span className="chip amber" style={{ marginLeft: 6, padding: '2px 8px' }}>coach{p.et && `, ${p.et}`}</span>}{p.tag === 'rappel' && <span className="chip" style={{ marginLeft: 6, padding: '2px 8px' }}>rappel</span>}</span>
                    <span className="d">{stepDur(p)}</span>
                  </span>
                </summary>
                <div className="dbody">
                  <p><b>{p.cue}</b></p>
                  <ul className="clean">{p.list.map(x => <li key={x}>{x}</li>)}</ul>
                  {p.g && <a className="link" href={`#/geste/${p.g}`}>Fiche du geste ›</a>}
                </div>
              </details>
            </div>
          )
        })}
      </div>

      {isToday ? (
        <div style={{ position: 'sticky', bottom: 16 }}><button className="btn" onClick={start}>{Icon.play}Commencer la séance</button></div>
      ) : (
        <p className="small mute">Aperçu : le contenu exact sera ajusté le jour même (priorité du coach, rappels).</p>
      )}
    </div>
  )
}
