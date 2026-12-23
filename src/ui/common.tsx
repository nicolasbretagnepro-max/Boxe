import { useState, type ReactNode } from 'react'
import { GESTES, PALIERS } from '../data/gestes'
import { FR_FOR, videosFor } from '../data/videos'
import { schemaSvg } from '../data/schemas'
import type { Step } from '../data/types'

export const fmt = (s: number) => {
  s = Math.max(0, Math.ceil(s))
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
}
export const stepDur = (p: Step) => (p.w ? (p.n > 1 ? p.n + ' × ' : '') + fmt(p.w) : p.n > 1 ? p.n + ' tours' : 'à ton rythme')

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
export const Icon = {
  home: <svg viewBox="0 0 24 24" aria-hidden="true" {...P}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>,
  cal: <svg viewBox="0 0 24 24" aria-hidden="true" {...P}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>,
  path: <svg viewBox="0 0 24 24" aria-hidden="true" {...P}><path d="M4 20h4v-6h4V9h4V4h4" /></svg>,
  book: <svg viewBox="0 0 24 24" aria-hidden="true" {...P}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5" /><path d="M9 7h6" /></svg>,
  note: <svg viewBox="0 0 24 24" aria-hidden="true" {...P}><path d="M5 4h14v16H5z" /><path d="M9 9h6M9 13h6M9 17h3" /></svg>,
  gear: <svg viewBox="0 0 24 24" aria-hidden="true" {...P}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>,
  play: <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg>,
  pause: <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>,
  prev: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M6 5h2v14H6zM20 5v14L9 12z" /></svg>,
  next: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M16 5h2v14h-2zM4 5v14l11-7z" /></svg>,
  plus: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" {...P}><path d="M12 5v14M5 12h14" /></svg>,
  chev: <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" {...P}><path d="M9 5l7 7-7 7" /></svg>,
  lock: <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" {...P}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>,
}

export function TabBar({ cur }: { cur: string }) {
  const tabs: [string, string, ReactNode][] = [['today', "Aujourd'hui", Icon.home], ['suivi', 'Suivi', Icon.cal], ['parcours', 'Parcours', Icon.path], ['biblio', 'Biblio', Icon.book], ['journal', 'Journal', Icon.note]]
  return (
    <nav className="tabs" aria-label="Navigation">
      {tabs.map(([k, l, i]) => (
        <a key={k} href={'#/' + k} aria-current={cur === k ? 'page' : undefined}>{i}{l}</a>
      ))}
    </nav>
  )
}

export function Demo({ keys, g, max }: { keys?: string[]; g?: string | null; max?: number }) {
  const v = videosFor([...(g ? FR_FOR[g] ?? [] : []), ...(keys ?? [])], max)
  const [open, setOpen] = useState<string | null>(null)
  const [sound, setSound] = useState(false)
  if (!v.length) return null
  const cur = v.find(x => x.url === open)
  return (
    <div className="col">
      <div className="demo">
        {v.map(x => x.yt ? (
          <button key={x.url} aria-pressed={open === x.url} onClick={() => setOpen(open === x.url ? null : x.url)}>
            <b>{open === x.url ? '■' : '▶'}</b>{x.t}
          </button>
        ) : (
          <a key={x.url} href={x.url} target="_blank" rel="noopener"><b>↗</b>{x.t}</a>
        ))}
      </div>
      {cur?.yt && (() => {
        const id = cur.yt!.split('?')[0], start = cur.yt!.includes('start=') ? '&' + cur.yt!.split('?')[1] : ''
        // en boucle et sans le son, comme une animation ; « Avec le son » passe en lecture normale
        const params = sound ? `autoplay=1&playsinline=1&rel=0${start}` : `autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&playsinline=1&rel=0&modestbranding=1${start}`
        return (
          <div className={'vplayer' + (cur.short ? ' short' : '')}>
            <iframe key={id + sound} src={`https://www.youtube-nocookie.com/embed/${id}?${params}`} title={cur.t} allow="autoplay; encrypted-media; picture-in-picture" loading="lazy" />
            <div className="row" style={{ gap: 14 }}>
              <button className="link" style={{ minHeight: 36 }} onClick={() => setSound(!sound)}>{sound ? 'Sans le son' : 'Avec le son'}</button>
              <a className="xs mute" href={cur.url} target="_blank" rel="noopener">YouTube ↗</a>
            </div>
          </div>
        )
      })()}
      {v.some(x => x.lang === 'en') && <p className="xs mute" style={{ margin: 0 }}>Pour les vidéos en anglais, active les sous-titres traduits en français.</p>}
    </div>
  )
}

export function Schema({ k }: { k?: string | null }) {
  const s = schemaSvg(k)
  return s ? <div className="schema" dangerouslySetInnerHTML={{ __html: s }} /> : null
}

/** Flèches des schémas, à poser une fois dans la page */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" style={{ fill: 'var(--ink)' }} /></marker>
        <marker id="ahr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#ff3b47" /></marker>
      </defs>
    </svg>
  )
}

export function BadOk({ g, open }: { g: string | null; open?: boolean }) {
  const G = g ? GESTES[g] : null
  if (!G) return null
  return (
    <details open={open}>
      <summary><span className="chip redsoft">!</span>À éviter · C'est bon si</summary>
      <div className="dbody">
        <ul className="clean">{G.bad.map(b => <li key={b}>{b}</li>)}</ul>
        <div className="card ok tight" style={{ marginTop: 10 }}><b>C'est bon si</b><br />{G.ok}</div>
        <p className="small mute">Règle d'or : 2 répétitions fausses de suite → pause, retour au ralenti jusqu'à 3 propres.</p>
      </div>
    </details>
  )
}

export function WhyStep({ pk }: { pk: string }) {
  const P = PALIERS[pk]
  if (!P) return null
  return (
    <details>
      <summary><span className="chip amber">?</span>Pourquoi cet exercice maintenant</summary>
      <div className="dbody"><p><b>{P[0]}.</b> {P[1]}</p></div>
    </details>
  )
}

export function Header({ eyebrow, title, backTo, right }: { eyebrow?: string; title: string; backTo?: string; right?: ReactNode }) {
  return (
    <>
      {(backTo || right) && (
        <div className="row between">
          {backTo ? <a className="back" href={'#/' + backTo}>‹ Retour</a> : <span />}
          {right}
        </div>
      )}
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
      </div>
    </>
  )
}
