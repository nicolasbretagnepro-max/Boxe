import { useEffect, useState } from 'react'
import { Thumb } from '../anim/Anim'
import { LEXIQUE, PALIERS } from '../data/gestes'
import { CATS, NOTIONS, type Cat, type Notion } from '../data/notions'
import { videosOf } from '../data/videos'
import { Icon, TabBar } from '../ui/common'

/** Où tu en étais dans la liste, pour la retrouver en revenant d'une fiche */
export const place = { cat: 'all' as Cat | 'all', q: '', y: 0, open: false }

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'")
export const inCat = (cat: Cat | 'all') => NOTIONS.filter(n => cat === 'all' || n.cat === cat)

/** Image d'un geste : l'affiche de sa vidéo recadrée, sinon le dessin de l'animation */
export function Picture({ n, cls }: { n: Notion; cls: string }) {
  const v = videosOf(n.geste ?? n.key)[0]
  return <span className={'pic ' + cls + (v?.vues ? ' vues' : '')} aria-hidden="true">{v ? <img src={`./videos/${v.src}.jpg`} alt="" loading="lazy" /> : <Thumb g={n.anim} />}</span>
}

export default function Biblio() {
  const [cat, setCatState] = useState<Cat | 'all'>(place.cat)
  const [q, setQState] = useState(place.q)
  const setCat = (c: Cat | 'all') => { place.cat = c; setCatState(c) }
  const setQ = (s: string) => { place.q = s; setQState(s) }
  useEffect(() => {
    if (place.open) window.scrollTo(0, place.y)
    place.open = false
  }, [])
  const words = plain(q).trim().split(/\s+/).filter(Boolean)
  // une recherche porte sur toute la bibliothèque, quelle que soit la catégorie
  const list = words.length ? NOTIONS.filter(n => { const t = plain(`${n.name} ${n.num ?? ''} ${n.brief}`); return words.every(w => t.includes(w)) }) : inCat(cat)
  const cats: [Cat | 'all', string, string][] = [['all', 'Tout', 'Tout'], ...CATS.map(c => [c.key, c.short, c.label] as [Cat, string, string])]
  return (
    <div className="wrap">
      <h1 className="h-big">Gestes</h1>
      <label className="search">
        {Icon.search}
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Nom ou numéro du geste" aria-label="Chercher un geste ou un numéro" />
      </label>
      <div className="cats" role="group" aria-label="Catégorie">
        {cats.map(([k, s, l]) => (
          <button key={k} aria-label={l} aria-pressed={!words.length && cat === k} onClick={() => { setQ(''); setCat(k); window.scrollTo(0, 0) }}>{s}</button>
        ))}
      </div>
      <div className="gestes">
        {list.map(n => (
          <a key={n.key} href={`#/biblio/${n.key}`} className="gestecard" onClick={() => { place.y = window.scrollY; place.open = true }}>
            <span className="gestepic"><Picture n={n} cls="" />{n.num && <span className="num">{n.num}</span>}</span>
            <span className="gestetxt"><b>{n.name}</b><span className="mute">{n.brief}</span></span>
          </a>
        ))}
      </div>
      {list.length === 0 && <p className="ink2">Aucun geste ne correspond. Essaie « jab » ou « 1-2 ».</p>}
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
