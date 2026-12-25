import { GESTES } from '../data/gestes'
import { totalSeconds } from '../logic/coach'
import { fmtLong, today } from '../logic/dates'
import { sessionFor } from '../logic/plan'
import { canReplace, notionOf } from '../logic/pratique'
import { attendMedecin } from '../logic/state'
import { back, go, useStore } from '../store'
import { ChoixCorde } from '../ui/Physique'
import Programme from '../ui/Programme'
import { Icon } from '../ui/common'
import { Picture } from './Biblio'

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

  const pic = q.focus.map(notionOf).find(Boolean)
  const cle = GESTES[q.focus[0]].n.replace(/^(Le |La |Les |L’)/, '').replace(/^./, c => c.toUpperCase())
  const exos = plan.steps.flatMap(p => p.list)
  const materiel = [plan.steps.some(p => p.g === 'corde') && 'Corde', exos.some(x => /haltère/.test(x)) && 'Haltères', exos.some(x => /une chaise/.test(x)) && 'Chaise', exos.some(x => /une table/.test(x)) && 'Table'].filter(Boolean).join(', ') || 'Rien'
  const repere = (v: string, l: string) => <div><b className="num" style={v.length > 7 ? { fontSize: 20 } : undefined}>{v}</b><span>{l}</span></div>

  return (
    <div className="wrap full affiche">
      <div className="af-haut">
        {pic && <Picture n={pic} cls="" anime />}
        <div className="row between">
          <button className="back rond" aria-label="Retour" onClick={() => back()}>{Icon.left}</button>
          <span className="chip">{isToday ? q.name : fmtLong(date)}</span>
        </div>
        <h1 className={q.sub.length > 20 ? 'long' : ''}>{q.sub}</h1>
      </div>
      <p className="ink2" style={{ margin: 0 }}>{q.pourquoi}</p>
      <div className="reperes">
        {repere(`${Math.round(totalSeconds(plan.steps) / 60)} min`, `${plan.steps.length} étapes`)}
        {repere(cle, q.intention ? 'geste clé' : 'geste du jour')}
        {repere(materiel, 'à prévoir')}
      </div>
      {plan.noLegs && <div className="chip amber" style={{ alignSelf: 'flex-start' }}>Club demain : pas de jambes</div>}
      {plan.steps.some(s => s.g === 'corde' || s.g === 'cardio') && <ChoixCorde />}
      {q.before && <div className="card tight small"><b>Avant de commencer :</b> {q.before[0]} <a className="link" href={`#/geste/${q.before[1]}`}>Voir la fiche{Icon.chev}</a></div>}

      <Programme key={`${q.id}-${minutes}`} steps={plan.steps} />

      <div className="card ok tight small"><b style={{ color: 'var(--lime)' }}>Objectif :</b> {q.goal}</div>
      <p className="small ink2" style={{ margin: 0 }}>Une douleur, un vertige ? Arrête l'exercice et repose-toi. Tu peux passer n'importe quelle étape.</p>

      {state.seances[q.id] !== 'ok' && (
        state.seances[q.id] === 'skip'
          ? <button className="btn ghost" onClick={() => passer(false)}>Remettre au programme</button>
          : <button className="btn ghost" onClick={() => passer(true)}>Je la maîtrise déjà : passer</button>
      )}
      {attendMedecin(state) ? <a className="btn" href="#/today">Avis médical d'abord</a> : isToday ? (
        <div className="s-go"><button className="btn big" onClick={start}>{Icon.play}Commencer la séance</button></div>
      ) : (
        <p className="small mute">Aperçu : le contenu exact sera ajusté le jour même (priorité du coach, exercices physiques).</p>
      )}
    </div>
  )
}
