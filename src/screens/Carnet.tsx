import { useState } from 'react'
import { GESTES } from '../data/gestes'
import { RETIREES, SEANCES } from '../data/seances'
import { allClub, pratiques } from '../logic/coach'
import { addDays, fmtLong, iso, parse, today, weekStart } from '../logic/dates'
import { AVIS, notionOf } from '../logic/pratique'
import type { ClubLog, SessionLog } from '../logic/state'
import { useStore } from '../store'
import { dayKind, Icon, TabBar } from '../ui/common'

const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']
type Filter = 'all' | 'club' | 'home'
type Entry = { id: string; date: string; club?: ClubLog; home?: SessionLog }

/** Carnet : les cours du club et les séances maison, au même endroit */
export default function Carnet() {
  const { state, update } = useStore()
  const t = today()
  const [ym, setYm] = useState<[number, number]>([parse(t).getFullYear(), parse(t).getMonth()])
  const [f, setF] = useState<Filter>('all')
  const [max, setMax] = useState(12)
  const club = allClub(state)
  const sessions = state.sessions.filter(s => s.completed)
  const start = weekStart(iso(new Date(ym[0], ym[1], 1)))
  const inMonth = (d: string) => parse(d).getMonth() === ym[1] && parse(d).getFullYear() === ym[0]
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i)).filter((_, i, a) => i < 28 || a.slice(i - (i % 7), i - (i % 7) + 7).some(inMonth))
  const shift = (n: number) => setYm(([y, m]) => { const d = new Date(y, m + n, 1); return [d.getFullYear(), d.getMonth()] })
  const mois = `${ym[0]}-${String(ym[1] + 1).padStart(2, '0')}`, n = pratiques(state, mois)
  const avecClub = state.settings.club || club.length > 0

  const entries: Entry[] = [
    ...(f === 'home' ? [] : club.map(c => ({ id: c.id, date: c.date, club: c }))),
    ...(f === 'club' ? [] : [...sessions].reverse().map(s => ({ id: s.id, date: s.date, home: s }))),
  ].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  const del = (id: string) => { if (confirm('Supprimer cette entrée ?')) update(s => ({ ...s, club: s.club.filter(c => c.id !== id) })) }

  return (
    <div className="wrap">
      <a className="back" href="#/parcours">{Icon.left}Progrès</a>
      <div className="row between">
        <h1 className="h-big">Carnet</h1>
        {state.settings.club && <a className="btn sm" href="#/journal/new">Noter un cours</a>}
      </div>

      <div className="card">
        <div className="row between">
          <button className="s-icon" aria-label="Mois précédent" onClick={() => shift(-1)}>{Icon.left}</button>
          <span className="num" style={{ fontSize: 24 }}>{MOIS[ym[1]]} {ym[0]}</span>
          <button className="s-icon" aria-label="Mois suivant" onClick={() => shift(1)}>{Icon.right}</button>
        </div>
        <div className="cal" role="group" aria-label={`Calendrier de ${MOIS[ym[1]].toLowerCase()}`}>
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i} className="calhead" aria-hidden="true">{d}</span>)}
          {days.map(d => {
            if (!inMonth(d)) return <span key={d} />
            const [cls, desc] = dayKind(d, state.sessions, club)
            return <span key={d} className={'calday ' + cls + (d === t ? ' today' : d > t ? ' later' : '')}><span aria-hidden="true">{parse(d).getDate()}</span><span className="sr">{fmtLong(d)}{desc && ` : ${desc}`}</span></span>
          })}
        </div>
        <div className="legende" aria-hidden="true"><span><i className="calday home" />Séance</span><span><i className="calday mini" />Pratique courte</span>{avecClub && <span><i className="calday club" />Cours</span>}</div>
      </div>
      <div className="ink2">
        <b>{n} pratique{n > 1 ? 's' : ''}</b> {mois === t.slice(0, 7) ? 'ce mois-ci' : `en ${MOIS[ym[1]].toLowerCase()}`} : séances, révisions, 5 minutes{avecClub ? ' et cours' : ''}
      </div>

      {avecClub && <div className="row filters" role="group" aria-label="Filtrer">
        {([['all', 'Tout'], ['club', 'Club'], ['home', 'Maison']] as const).map(([k, l]) => (
          <button key={k} aria-pressed={f === k} onClick={() => setF(k)}>{k !== 'all' && <i className={k} aria-hidden="true" />}{l}</button>
        ))}
      </div>}

      {entries.length === 0 && <p className="mute">{f === 'club' ? 'Aucun cours noté.' : 'Ta première séance apparaîtra ici.'}</p>}
      <div className="log">
        {entries.slice(0, max).map(e => (
          <div key={e.id} className={'logrow ' + (e.club ? 'club' : e.home!.mini ? 'mini' : 'home')}>
            <i aria-hidden="true" />
            <div className="grow">
              {e.club ? <Club c={e.club} del={() => del(e.id)} /> : <Home s={e.home!} />}
            </div>
          </div>
        ))}
      </div>
      {entries.length > max && <button className="btn ghost sm" style={{ width: '100%' }} onClick={() => setMax(max + 20)}>Voir plus</button>}
      <TabBar cur="parcours" />
    </div>
  )
}

function Home({ s }: { s: SessionLog }) {
  const [ok, n] = Object.values(s.reps).reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0])
  const title = s.mini === 'libre' ? 'Séance libre' : s.mini ? `${s.revision ? 'Révision' : '5 minutes'} : ${notionOf(s.mini)?.name.toLowerCase() ?? 'entraînement'}` : SEANCES.find(q => q.id === s.seanceId)?.sub ?? RETIREES[s.seanceId] ?? 'Séance'
  const parts = [`${s.minutes} min`, n > 0 && `${ok} sur ${n} réussis`, s.avis && AVIS.find(x => x[0] === s.avis)![1].toLowerCase(), s.criterionMet === true && 'critère atteint', s.arret && 'arrêtée']
  return <>
    <div className="small mute">{fmtLong(s.date)}</div>
    <b>{title}</b>
    <div className="ink2">{parts.filter(Boolean).join(', ')}</div>
  </>
}

function Club({ c, del }: { c: ClubLog; del: () => void }) {
  const more = !!(c.contenu?.length || c.difficultes?.length || c.worked || c.hit || (c.geste && GESTES[c.geste]) || c.by !== 'claude')
  return <>
    <div className="small mute">{fmtLong(c.date)}{c.kind === 'sparring' ? ', sparring' : ''}</div>
    <b>{c.title ?? (c.kind === 'sparring' ? 'Sparring' : 'Cours au club')}</b>
    {c.correction && <div className="ink2">Coach : « {c.correction} »</div>}
    {more && (
      <details className="plain">
        <summary>Voir le détail</summary>
        <div className="col ink2">
          {c.contenu && <ul className="clean" style={{ marginTop: 0 }}>{c.contenu.map(x => <li key={x}>{x}</li>)}</ul>}
          {c.difficultes && c.difficultes.length > 0 && <div><b style={{ color: 'var(--violet)' }}>Difficile :</b> {c.difficultes.join(' ; ')}</div>}
          {c.worked && <div><b style={{ color: 'var(--lime)' }}>A marché :</b> {c.worked}</div>}
          {c.hit && <div><b style={{ color: 'var(--rose)' }}>Pris :</b> {c.hit}</div>}
          {c.geste && GESTES[c.geste] && <a href={`#/geste/${c.geste}`} className="link">Fiche : {GESTES[c.geste].n.toLowerCase()}{Icon.chev}</a>}
          {c.by !== 'claude' && <button className="link" style={{ alignSelf: 'flex-start' }} onClick={del}>Supprimer</button>}
        </div>
      </details>
    )}
  </>
}
