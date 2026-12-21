import { useState } from 'react'
import { SPARRING_OBJECTIFS } from '../data/seances'
import { planWeek } from '../logic/coach'
import { addDays, diffDays, fmtLong, today } from '../logic/dates'
import { back, useStore } from '../store'

export default function Sparring() {
  const { state, update } = useStore()
  const t = today()
  const sp = state.sparring
  const [date, setDate] = useState(sp.date ?? addDays(t, 7))
  const [obj, setObj] = useState(sp.objectif ?? SPARRING_OBJECTIFS[0])
  const [edit, setEdit] = useState(!sp.date || diffDays(sp.date, t) < 0)
  const last = [...state.club].filter(c => c.kind === 'sparring').sort((a, b) => (a.date < b.date ? 1 : -1))[0]

  const save = () => { update(s => ({ ...s, sparring: { date, objectif: obj } })); setEdit(false) }

  // séances maison prévues d'ici au sparring
  const until: { date: string; done: boolean }[] = []
  if (sp.date && !edit) {
    for (let w = t; w <= sp.date; w = addDays(w, 7)) {
      for (const d of planWeek(state, w)) {
        if (d.date >= t && d.date < sp.date && d.kinds.includes('home') && !until.some(u => u.date === d.date)) until.push({ date: d.date, done: d.doneHome })
      }
    }
  }
  const veille = sp.date ? addDays(sp.date, -1) : null

  return (
    <div className="wrap full">
      <button className="back" onClick={() => back()}>‹ Retour</button>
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
          <div className="card red">
            <div className="label" style={{ color: '#ffe2e4' }}>Ton seul objectif</div>
            <div style={{ fontSize: 19, fontWeight: 600, marginTop: 4 }}>{sp.objectif}</div>
            <div className="small" style={{ color: '#ffe2e4', marginTop: 4 }}>{fmtLong(sp.date!)} · intensité 30 à 50 %, expire sur chaque coup</div>
          </div>
          <div className="col" style={{ gap: 4 }}>
            <b>D'ici là</b>
            {until.length === 0 && <span className="small mute">Aucune séance maison prévue avant le sparring.</span>}
            {until.map(u => (
              <div key={u.date} className="row" style={{ minHeight: 44 }}>
                <span style={{ width: 24, height: 24, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 13, background: u.done ? 'var(--greenbtn)' : 'none', border: u.done ? 0 : '2px solid var(--line)', color: '#fff' }}>{u.done ? '✓' : ''}</span>
                <div><b>Séance maison</b><div className="small mute">{fmtLong(u.date)}{u.date === veille ? ' · veille : sparring imaginaire, léger' : ''}</div></div>
              </div>
            ))}
            <div className="small mute">Dans chaque séance, garde ton objectif en tête pendant le shadow.</div>
          </div>
          <button className="btn ghost sm" style={{ width: '100%' }} onClick={() => setEdit(true)}>Modifier la date ou l'objectif</button>
        </>
      )}

      {last && (
        <div className="card small">
          <div className="label">Dernier sparring · {fmtLong(last.date)}</div>
          <div className="grid2" style={{ marginTop: 8 }}>
            <div><b style={{ color: 'var(--greentxt)' }}>A marché</b><div className="ink2">{last.worked || '—'}</div></div>
            <div><b style={{ color: 'var(--redtxt)' }}>Pris</b><div className="ink2">{last.hit || '—'}</div></div>
          </div>
          {last.correction && <div className="mute" style={{ marginTop: 8 }}>À corriger : {last.correction}</div>}
        </div>
      )}
      <a className="btn ghost" href="#/journal/new/sparring">Après le sparring : noter en 30 s</a>
    </div>
  )
}
