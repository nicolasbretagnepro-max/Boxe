import { useState } from 'react'
import { GESTES } from '../data/gestes'
import { drillOf, dueReviews, levelDone, palierOf, passages, raison } from '../logic/coach'
import { diffDays, fmtLong, today } from '../logic/dates'
import { sessionFor } from '../logic/plan'
import { canReplace, miniDraft, miniGeste, notionOf } from '../logic/pratique'
import { attendMedecin } from '../logic/state'
import { go, useStore } from '../store'
import Medecin from '../ui/Medecin'
import { Icon, TabBar } from '../ui/common'
import { faiteLe, rdvTexte } from '../logic/rdv'
import { Picture } from './Biblio'
import Faite from './Faite'

export default function Today() {
  const { state, update } = useStore()
  const t = today()
  const [minutes, setMinutes] = useState<20 | 30 | 45>(state.settings.minutes)
  const plan = sessionFor(state, t, minutes)
  const s = plan.seance
  // une séance interrompue reste à reprendre pendant une semaine
  const draft = state.pos && diffDays(t, state.pos.date) <= 7 ? state.pos : null
  const sp = state.settings.club && state.sparring.date && diffDays(state.sparring.date, t) >= 0 ? state.sparring : null
  const mini = miniGeste(state, t)
  const prio = plan.priority
  const etape = (g: string) => drillOf(g, palierOf(state.sessions, g))
  const tip = prio?.fil ?? (prio?.geste ? etape(prio.geste)?.cue : undefined)
  const faite = faiteLe(state, t)
  const du = dueReviews(state.gestes, t, 1)[0]
  const info = faite ? '' : rdvTexte(state, t)
  const pic = s.focus.map(notionOf).find(Boolean)

  if (attendMedecin(state)) return <div className="wrap"><Medecin /><TabBar cur="today" /></div>

  const start = () => {
    if (!canReplace(draft)) return
    update(x => ({ ...x, pos: { seanceId: s.id, step: 0, minutes, date: t, worked: 0 } }))
    go('play')
  }
  const startMini = () => {
    update(x => ({ ...x, pos: miniDraft(x, mini, t) }))
    go('play')
  }

  /** Séance déjà faite au moins une fois : on peut avancer sans la refaire */
  const suivante = () => update(x => ({ ...x, seances: { ...x.seances, [s.id]: 'ok' } }))

  return (
    <div className="wrap">
      <div className="row between">
        <h1 className="h-big">Aujourd'hui</h1>
        <a href="#/reglages" className="s-icon gear" aria-label="Réglages">{Icon.gear}</a>
      </div>

      {info && <div role="status" style={{ fontWeight: 600 }}>{info}</div>}

      {draft && (
        <a href="#/play" className="card hl row" style={{ textDecoration: 'none' }}>
          <div className="grow">
            <b>{draft.mini && !draft.libre ? 'Reprendre tes 5 minutes' : draft.libre ? 'Reprendre ta séance libre' : 'Reprendre la séance'}</b>
            <div className="small mute">{draft.date === t ? '' : `${fmtLong(draft.date)}, `}{draft.date === t ? 'Étape' : 'étape'} {draft.step + 1}</div>
          </div>
          {Icon.chev}
        </a>
      )}

      {faite ? <Faite key={faite.id} log={faite} t={t} minutes={minutes} /> : <section className="hero">
        {pic && <Picture n={pic} cls="" />}
        <div className="hero-txt">
          <a href={`#/apercu/${minutes}`} className="hero-title">
            <span style={{ fontWeight: 600 }}>{levelDone(state) ? 'Entretien' : s.name}</span>
            <h2>{s.sub}</h2>
            <span className="ink2" style={{ display: 'block' }}>{raison(state, s)}</span>
            <span className="hero-link">Voir les {plan.steps.length} étapes{Icon.chev}</span>
          </a>
          {prio && <div className="hero-coach"><b>Ton coach :</b> « {prio.text} »{tip ? ` ${tip.replace(/\.$/, '')}.` : ''}</div>}
          <div className="row">
            <button className="btn big" onClick={start}>{Icon.play}Démarrer</button>
            <select className="hero-min" aria-label="Durée de la séance" value={minutes} onChange={e => setMinutes(+e.target.value as 20 | 30 | 45)}>
              {[20, 30, 45].map(m => <option key={m} value={m}>{m} min</option>)}
            </select>
          </div>
          {!levelDone(state) && passages(state, s.id) > 0 && <button className="link hero-link" style={{ minHeight: 44 }} onClick={suivante}>Passer à la séance suivante{Icon.chev}</button>}
        </div>
      </section>}

      {faite?.arret ? null : du && notionOf(du) ? (
        <a className="mini5" href={`#/reviser/${du}`}>
          <Picture n={notionOf(du)!} cls="mini" />
          <span className="grow"><b>À revoir : {GESTES[du].n.replace(/^./, c => c.toLowerCase())}</b><span className="ink2">4 minutes, sans matériel</span></span>
          {Icon.right}
        </a>
      ) : (
        <button className="mini5" onClick={startMini}>
          <span className="num" aria-hidden="true">5</span>
          <span className="grow"><b>{faite ? 'Encore envie ? 5 minutes' : 'Pas le temps ? 5 minutes'}</b><span className="ink2">{etape(mini)?.t ?? notionOf(mini)?.name}, sans matériel</span></span>
          {Icon.right}
        </button>
      )}

      <div className="links">
        <a href="#/parcours"><span className="grow">Choisir une autre séance</span>{Icon.right}</a>
        {state.settings.club && <a href="#/journal/new"><span className="grow">Raconter mon cours</span>{Icon.right}</a>}
        {state.settings.club && <a href="#/sparring"><span className="grow">{sp ? `Sparring ${diffDays(sp.date!, t) === 0 ? "aujourd'hui" : `dans ${diffDays(sp.date!, t)} jour${diffDays(sp.date!, t) > 1 ? 's' : ''}`}` : 'Préparer un sparring'}{sp?.objectif && <span className="small mute" style={{ display: 'block', fontWeight: 400 }}>{sp.objectif}</span>}</span>{Icon.right}</a>}
      </div>
      <TabBar cur="today" />
    </div>
  )
}
