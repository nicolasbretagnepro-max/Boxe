import { useState } from 'react'
import Anim, { Thumb } from '../anim/Anim'
import { GESTES, LEXIQUE, PALIERS } from '../data/gestes'
import { FR_FOR, VIDEOS } from '../data/videos'
import { CATS, NOTIONS, type Cat } from '../data/notions'
import { back } from '../store'
import { Demo, TabBar } from '../ui/common'

export function Notion({ k }: { k: string }) {
  const n = NOTIONS.find(x => x.key === k)
  if (!n) return <div className="wrap full"><h1>Introuvable</h1><a className="btn" href="#/biblio">Bibliothèque</a></div>
  const cat = CATS.find(c => c.key === n.cat)!
  const same = NOTIONS.filter(x => x.cat === n.cat)
  const i = same.indexOf(n)
  const next = same[i + 1]
  return (
    <div className="wrap full">
      <button className="back" onClick={() => back('biblio')}>‹ Bibliothèque</button>
      <div>
        <div className="eyebrow">{cat.label}{n.num ? ` · ${n.num}` : ''}</div>
        <h1 style={{ fontSize: 38 }}>{n.name}</h1>
        <div style={{ fontSize: 17, fontWeight: 500, marginTop: 6 }}>{n.brief}</div>
      </div>
      <Anim g={n.anim} />
      <div className="card">
        <b>Les 3 repères</b>
        <ol className="keys">{n.keys.map(x => <li key={x}>{x}</li>)}</ol>
      </div>
      <Demo g={n.key} keys={n.geste ? [...(FR_FOR[n.geste] ?? []), ...GESTES[n.geste].v] : []} />
      <div className="card small"><b>Quand l’utiliser</b><p className="ink2" style={{ margin: '4px 0 0' }}>{n.when}</p></div>
      {n.geste && <a className="btn ghost" href={`#/geste/${n.geste}`}>Fiche complète et ta progression</a>}
      {next && (
        <a className="card tight row" href={`#/biblio/${next.key}`} style={{ textDecoration: 'none' }}>
          <span className="small mute">Suivant</span><b className="grow">{next.name}</b><span aria-hidden="true">›</span>
        </a>
      )}
    </div>
  )
}

export default function Biblio() {
  const [cat, setCat] = useState<Cat | 'all'>('all')
  const list = NOTIONS.filter(n => cat === 'all' || n.cat === cat)
  return (
    <div className="wrap">
      <div>
        <div className="eyebrow">Les notions à connaître, en animation</div>
        <h1>Bibliothèque</h1>
      </div>
      <div className="row wrapf" style={{ gap: 6 }} role="group" aria-label="Catégorie">
        <button className="pick" aria-pressed={cat === 'all'} onClick={() => setCat('all')}>Tout</button>
        {CATS.map(c => <button key={c.key} className="pick" aria-pressed={cat === c.key} onClick={() => setCat(c.key)}>{c.label}</button>)}
      </div>
      {CATS.filter(c => cat === 'all' || c.key === cat).map(c => (
        <div key={c.key} className="col" style={{ gap: 8 }}>
          <h2 style={{ marginTop: 4 }}>{c.label}</h2>
          {list.filter(n => n.cat === c.key).map(n => (
            <a key={n.key} href={`#/biblio/${n.key}`} className="ncard">
              <span className="nthumb"><Thumb g={n.anim} /></span>
              <span className="grow">
                <span className="row" style={{ gap: 6 }}>
                  <b>{n.name}</b>
                  {n.num && <span className="chip" style={{ padding: '2px 8px', fontSize: 12 }}>{n.num}</span>}
                </span>
                <span className="small mute" style={{ display: 'block', lineHeight: 1.35, marginTop: 2 }}>{n.brief}</span>
              </span>
            </a>
          ))}
        </div>
      ))}
      <div className="card col" style={{ gap: 8 }}>
        <b>Rounds à suivre en vidéo</b>
        <span className="small mute">Le coach annonce les numéros, tu enchaînes. Idéal en fin de séance.</span>
        <Demo keys={['six', 'echelle', 'roundmix', 'annonces4', 'annonces5', 'roundpiege', 'avance'].filter(k => VIDEOS[k])} max={7} />
      </div>
      <details>
        <summary>Lexique : les mots du coach</summary>
        <div className="dbody"><dl className="glos">{LEXIQUE.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div>
      </details>
      <details>
        <summary>Les 6 paliers pour apprendre un geste</summary>
        <div className="dbody">{['comprendre', 'ralentir', 'repeter', 'bouger', 'varier', 'situation'].map(k => <p key={k}><b>{PALIERS[k][0]}.</b> {PALIERS[k][1]}</p>)}</div>
      </details>
      <TabBar cur="biblio" />
    </div>
  )
}
