import { GESTES } from '../data/gestes'
import { ALL_SEANCES } from '../data/seances'
import { allClub, repsHistory } from '../logic/coach'
import { fmtDate } from '../logic/dates'
import { back, useStore } from '../store'
import { Schema } from '../ui/common'
import Demo from '../ui/Demo'
import Anim, { hasAnim } from '../anim/Anim'

export default function Geste({ k }: { k: string }) {
  const { state } = useStore()
  const G = GESTES[k]
  if (!G) return <div className="wrap full"><h1>Geste introuvable</h1><a className="btn" href="#/parcours">Parcours</a></div>
  const p = state.gestes[k]
  const hist = repsHistory(state, k, 6)
  const notes = allClub(state).filter(c => c.geste === k && c.correction).slice(0, 3)
  const used = ALL_SEANCES.filter(s => s.steps.some(st => st.g === k)).map(s => (s.bonus ? s.sub : s.name))
  const status = p?.status === 'acquired' ? 'Validé' : p?.status === 'learning' ? 'En cours' : 'Pas encore travaillé'

  return (
    <div className="wrap full">
      <button className="back" onClick={() => back('parcours')}>‹ Retour</button>
      <div>
        <h1 style={{ fontSize: 42 }}>{G.n}</h1>
        <div className="small mute" style={{ marginTop: 4 }}>{G.aka}</div>
        <div style={{ fontSize: 17, fontWeight: 500, marginTop: 8 }}>{G.brief}</div>
      </div>

      <Demo g={k}>{hasAnim(k) ? <Anim g={k} /> : G.sch ? <Schema k={G.sch} /> : null}</Demo>

      <div className="card tight row between">
        <div>
          <div className="xs mute">Ton niveau</div>
          <div className="num" style={{ fontSize: 26, color: p?.status === 'acquired' ? 'var(--greentxt)' : undefined }}>{status}</div>
        </div>
        <div className="small mute" style={{ textAlign: 'right' }}>
          {hist.length > 0 && <div>{hist[hist.length - 1].pct} % propres</div>}
          {p?.nextReview && <div>Rappel le {fmtDate(p.nextReview)}</div>}
        </div>
      </div>

      <div className="card"><b>Pourquoi c'est utile</b><p className="ink2" style={{ margin: '4px 0 0' }}>{G.why}</p></div>
      <div className="card"><b>Comment le faire</b><ol className="clean ink2">{G.how.map(h => <li key={h}>{h}</li>)}</ol></div>
      <div className="grid2">
        <div className="card small"><b style={{ color: 'var(--redtxt)' }}>À éviter</b><ul className="clean ink2">{G.bad.map(b => <li key={b}>{b}</li>)}</ul></div>
        <div className="card small"><b style={{ color: 'var(--greentxt)' }}>C'est bon si</b><p className="ink2" style={{ margin: '4px 0 0' }}>{G.ok}</p></div>
      </div>
      {notes.length > 0 && (
        <div className="card small">
          <b>Notes du coach sur ce geste</b>
          {notes.map(n => <p key={n.id} className="ink2" style={{ margin: '6px 0 0' }}>{fmtDate(n.date)} : « {n.correction} »</p>)}
        </div>
      )}
      <div className="card small"><b>Le réutiliser</b><p className="ink2" style={{ margin: '4px 0 0' }}>{G.reuse}</p>{used.length > 0 && <p className="mute" style={{ margin: '6px 0 0' }}>Travaillé dans : {used.join(', ')}</p>}</div>
    </div>
  )
}
