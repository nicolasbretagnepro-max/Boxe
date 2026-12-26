import { useEffect, useState } from 'react'
import { Thumb } from '../anim/Anim'
import { GESTES, GRADED, LEXIQUE, PALIERS } from '../data/gestes'
import { CATS, NOTIONS, type Cat, type Notion } from '../data/notions'
import { videosOf } from '../data/videos'
import { dueReviews } from '../logic/coach'
import { today } from '../logic/dates'
import { gesteLevel, notionOf } from '../logic/pratique'
import { attendMedecin } from '../logic/state'
import { useStore } from '../store'
import Etat from '../ui/Etat'
import { Icon, TabBar } from '../ui/common'

/** Où tu en étais dans la liste, pour la retrouver en revenant d'une fiche */
export const place = { cat: 'all' as Cat | 'all', q: '', y: 0, open: false }

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'")
export const inCat = (cat: Cat | 'all') => NOTIONS.filter(n => cat === 'all' || n.cat === cat)

/** Image d'un geste : l'affiche de sa vidéo recadrée, sinon le dessin de l'animation */
export function Picture({ n, cls, anime }: { n: Notion; cls: string; /** le geste tourne en boucle, sauf si le téléphone demande moins d'animations */ anime?: boolean }) {
  const v = videosOf(n.geste ?? n.key)[0]
  if (v && anime && !matchMedia('(prefers-reduced-motion: reduce)').matches) return (
    <span className={'pic ' + cls + (v.vues ? ' neuf' : '')} aria-hidden="true"><video src={`./videos/${v.src}.mp4`} poster={`./videos/${v.src}.jpg`} autoPlay muted loop playsInline /></span>
  )
  return <span className={'pic ' + cls + (v?.vues ? ' neuf' : '')} aria-hidden="true">{v ? <img src={`./videos/${v.src}.jpg`} alt="" loading="lazy" /> : <Thumb g={n.anim} />}</span>
}

export default function Biblio() {
  const { state } = useStore()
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
  const t = today(), dus = dueReviews(state.gestes, t, 3)
  return (
    <div className="wrap">
      <h1 className="h-big">Réviser</h1>
      {!attendMedecin(state) && <div className="col" style={{ gap: 10 }}>
        {dus.map(g => (
          <a key={g} className="li" href={`#/reviser/${g}`}>
            <Picture n={notionOf(g)!} cls="mini" />
            <span className="grow"><b>{GESTES[g].n}</b><span className="ink2">À revoir maintenant, 4 minutes</span></span>
            {Icon.right}
          </a>
        ))}
        <a className="li" href="#/libre">
          <span className="s-round" aria-hidden="true">{Icon.voice}</span>
          <span className="grow"><b>Séance libre</b><span className="ink2">Choisis tes coups, la voix les annonce</span></span>
          {Icon.right}
        </a>
      </div>}
      <h2>Tous les gestes</h2>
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
            <span className="gestetxt"><b>{n.name}</b><span className="mute">{n.brief}</span>{n.geste && GRADED.includes(n.geste) && gesteLevel(state.gestes, state.sessions, n.geste) > 0 && <Etat g={n.geste} />}</span>
          </a>
        ))}
      </div>
      {list.length === 0 && <p className="ink2">Aucun geste ne correspond. Essaie « jab » ou « 1-2 ».</p>}
      <details>
        <summary>Lexique : les mots du coach</summary>
        <div className="dbody"><dl className="glos">{LEXIQUE.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div>
      </details>
      <details>
        <summary>Comment une séance est construite</summary>
        <div className="dbody">{(['echauf', 'repeter', 'situation', 'renfo', 'calme'] as const).map(k => <p key={k}><b>{PALIERS[k][0]}.</b> {PALIERS[k][1]}</p>)}</div>
      </details>
      <TabBar cur="biblio" />
    </div>
  )
}
