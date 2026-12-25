import { useState } from 'react'
import { SPARRING_OBJECTIFS } from '../data/seances'
import { allClub } from '../logic/coach'
import { addDays, diffDays, fmtLong, today } from '../logic/dates'
import { back, useStore } from '../store'
import { Icon } from '../ui/common'

export default function Sparring() {
  const { state, update } = useStore()
  const t = today()
  const sp = state.sparring
  const [date, setDate] = useState(sp.date ?? addDays(t, 7))
  const [obj, setObj] = useState(sp.objectif ?? SPARRING_OBJECTIFS[0])
  const [edit, setEdit] = useState(!sp.date || diffDays(sp.date, t) < 0)
  const last = allClub(state).filter(c => c.kind === 'sparring')[0]

  const save = () => { update(s => ({ ...s, sparring: { date, objectif: obj } })); setEdit(false) }

  return (
    <div className="wrap full">
      <button className="back" onClick={() => back()}>{Icon.left}Retour</button>
      <div>
        <div className="eyebrow">Prépa sparring</div>
        <h1>{sp.date && !edit ? (diffDays(sp.date, t) === 0 ? 'Jour J' : 'J-' + diffDays(sp.date, t)) : 'Prochain sparring'}</h1>
      </div>

      {edit ? (
        <div className="col" style={{ gap: 14 }}>
          <div className="field">
            <label htmlFor="d">Date</label>
            <input id="d" type="date" value={date} min={t} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="col">
            <span style={{ fontWeight: 600 }}>Ton seul objectif</span>
            {SPARRING_OBJECTIFS.map(o => <button key={o} className="seg" style={{ textAlign: 'left', padding: '10px 14px' }} aria-pressed={obj === o} onClick={() => setObj(o)}>{o}</button>)}
            <span className="xs mute">Un seul objectif : le sparring sert à tester une technique sous pression, pas à gagner le round.</span>
          </div>
          <button className="btn" onClick={save} disabled={!date}>Enregistrer</button>
        </div>
      ) : (
        <>
          <div className="card objectif">
            <div className="label" style={{ color: 'var(--ink2)' }}>Ton seul objectif</div>
            <div style={{ fontSize: 19, fontWeight: 600, marginTop: 4 }}>{sp.objectif}</div>
            <div className="small" style={{ color: 'var(--ink2)', marginTop: 4 }}>{fmtLong(sp.date!)} · intensité 30 à 50 %, expire sur chaque coup</div>
          </div>
          <div className="card tight small ink2">D'ici là, garde cet objectif en tête pendant le shadow de chaque séance maison. La veille, fais un shadow léger : un « sparring imaginaire » de 2 ou 3 rounds.</div>
          <button className="btn ghost sm" style={{ width: '100%' }} onClick={() => setEdit(true)}>Modifier la date ou l'objectif</button>
        </>
      )}

      <div className="card small">
        <b>Ta sécurité d'abord</b>
        <ul className="clean">
          <li>Protège-dents, casque, coquille ou protection, gants de sparring : jamais sans.</li>
          <li>Un coup te sonne, tu vois flou ou tu as mal à la tête : tu arrêtes pour la journée et tu le dis au coach.</li>
          <li>Douleur au poignet, au coude ou au genou : tu arrêtes aussi.</li>
        </ul>
      </div>

      {last && (
        <div className="card small">
          <div className="label">Dernier sparring · {fmtLong(last.date)}</div>
          <div className="grid2" style={{ marginTop: 8 }}>
            <div><b style={{ color: 'var(--lime)' }}>A marché</b><div className="ink2">{last.worked || '—'}</div></div>
            <div><b style={{ color: 'var(--rose)' }}>Pris</b><div className="ink2">{last.hit || '—'}</div></div>
          </div>
          {last.correction && <div className="mute" style={{ marginTop: 8 }}>À corriger : {last.correction}</div>}
        </div>
      )}
      <a className="btn ghost" href="#/journal/new/sparring">Après le sparring : noter en 30 s</a>
    </div>
  )
}
