import { useState } from 'react'
import { BONUS } from '../data/seances'
import { allClub, drillOf, feelAdvice, levelDone, palierOf } from '../logic/coach'
import { addDays, diffDays, fmtLong, parse, today, weekStart } from '../logic/dates'
import { sessionFor } from '../logic/plan'
import { canReplace, miniDraft, miniGeste, notionOf } from '../logic/pratique'
import { attendMedecin, debutant } from '../logic/state'
import { go, useStore } from '../store'
import Medecin from '../ui/Medecin'
import { dayKind, Icon, TabBar } from '../ui/common'
import { faiteLe, rdvActif, rdvTexte } from '../logic/rdv'
import { Picture } from './Biblio'
import Faite from './Faite'

export default function Today() {
  const { state, update } = useStore()
  const t = today()
  const advice = feelAdvice(state)
  const [minutes, setMinutes] = useState<20 | 30 | 45>(advice ?? state.settings.minutes)
  const plan = sessionFor(state, t, minutes)
  const s = plan.seance
  const club = allClub(state)
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart(t), i))
  // une séance interrompue reste à reprendre pendant une semaine
  const draft = state.pos && diffDays(t, state.pos.date) <= 7 ? state.pos : null
  const sp = state.settings.club && state.sparring.date && diffDays(state.sparring.date, t) >= 0 ? state.sparring : null
  const mini = miniGeste(state, t)
  const prio = plan.priority
  const etape = (g: string) => drillOf(g, palierOf(state.sessions, g))
  const tip = prio?.fil ?? (prio?.geste ? etape(prio.geste)?.cue : undefined)
  const faite = faiteLe(state, t)
  const rdv = rdvActif(state, t)
  const jours = week.map(d => dayKind(d, state.sessions, club)[0])
  // la légende n'explique que ce qui est affiché
  const legende = ([['club', 'Club', /club|both/], ['home', 'Maison', /home|both/], ['mini', '5 minutes', /mini/]] as const).filter(([, , r]) => jours.some(j => r.test(j)))
  const info = faite ? '' : rdvTexte(state, t)
  const pic = s.focus.map(notionOf).find(Boolean)

  if (attendMedecin(state)) return <div className="wrap"><Medecin /><TabBar cur="today" /></div>

  const start = () => {
    if (!canReplace(draft)) return
    update(x => ({ ...x, pos: { seanceId: s.id, step: 0, minutes, date: t, reps: {}, checks: [], worked: 0 } }))
    go('play')
  }
  const startMini = () => {
    update(x => ({ ...x, pos: miniDraft(x, mini, t) }))
    go('play')
  }

  return (
    <div className="wrap">
      <div className="row between">
        <h1 className="h-big">Aujourd'hui</h1>
        <a href="#/reglages" className="s-icon gear" aria-label="Réglages">{Icon.gear}</a>
      </div>

      <div className="week" role="group" aria-label="Ta semaine">
        {week.map((d, i) => {
          const [cls, desc] = dayKind(d, state.sessions, club)
          return (
            <div key={d}>
              <span className="calhead" aria-hidden="true">{'LMMJVSD'[i]}</span>
              <span className={'calday ' + cls + (d === t ? ' today' : cls ? '' : ' later') + (rdv?.date === d ? ' plan' : '')}><span aria-hidden="true">{parse(d).getDate()}</span><span className="sr">{fmtLong(d)}{desc && ` : ${desc}`}{rdv?.date === d && ' : séance prévue'}</span></span>
            </div>
          )
        })}
      </div>

      {(legende.length > 0 || rdv) && (
        <div className="legende" aria-hidden="true">
          {legende.map(([k, l]) => <span key={k}><i className={'calday ' + k} />{l}</span>)}
          {rdv && week.includes(rdv.date) && <span><i className="calday plan" />Prévu</span>}
        </div>
      )}
      {info && <div role="status" style={{ fontWeight: 600 }}>{info}</div>}

      {draft && (
        <a href="#/play" className="card hl row" style={{ textDecoration: 'none' }}>
          <div className="grow">
            <b>{draft.mini ? 'Reprendre tes 5 minutes' : 'Reprendre la séance'}</b>
            <div className="small mute">{draft.date === t ? '' : `${fmtLong(draft.date)}, `}{draft.date === t ? 'Étape' : 'étape'} {draft.step + 1}</div>
          </div>
          {Icon.chev}
        </a>
      )}

      {faite ? <Faite key={faite.id} log={faite} t={t} minutes={minutes} /> : <section className="hero">
        {pic && <Picture n={pic} cls="" />}
        <div className="hero-txt">
          <a href={`#/apercu/${minutes}`} className="hero-title">
            <span style={{ fontWeight: 600 }}>{levelDone(state) ? 'Entretien, ' : ''}{levelDone(state) ? s.name.toLowerCase() : s.name} sur 8</span>
            <h2>{s.sub}</h2>
            <span className="hero-link">Voir les {plan.steps.length} étapes{Icon.chev}</span>
          </a>
          {prio && <div className="hero-coach"><b>Ton coach :</b> « {prio.text} »{tip ? ` ${tip.replace(/\.$/, '')}.` : ''}</div>}
          {advice && <div className="small">{advice === 20 ? 'Tes 2 dernières séances étaient dures : version courte proposée.' : 'Tes 2 dernières séances étaient faciles : version longue proposée.'}</div>}
          <div className="row">
            <button className="btn white big" onClick={start}>{Icon.play}Démarrer</button>
            <select className="hero-min" aria-label="Durée de la séance" value={minutes} onChange={e => setMinutes(+e.target.value as 20 | 30 | 45)}>
              {[20, 30, 45].map(m => <option key={m} value={m}>{m} min</option>)}
            </select>
          </div>
        </div>
      </section>}

      <button className="mini5" onClick={startMini}>
        <span className="num" aria-hidden="true">5</span>
        <span className="grow"><b>{faite ? 'Encore envie ? 5 minutes' : 'Pas le temps ? 5 minutes'}</b><span className="ink2">{etape(mini)?.t ?? notionOf(mini)?.name}, sans matériel</span></span>
        {Icon.right}
      </button>

      <div className="links">
        {!debutant(state) && BONUS.map(b => <a key={b.id} href={`#/apercu/${minutes}/${t}/${b.id}`}><span className="grow">{b.sub}<span className="small mute" style={{ display: 'block', fontWeight: 400 }}>Séance à la carte, hors parcours</span></span>{Icon.right}</a>)}
        {state.settings.club && <a href="#/journal/new"><span className="grow">Raconter mon cours</span>{Icon.right}</a>}
        {state.settings.club && <a href="#/sparring"><span className="grow">{sp ? `Sparring ${diffDays(sp.date!, t) === 0 ? "aujourd'hui" : `dans ${diffDays(sp.date!, t)} jour${diffDays(sp.date!, t) > 1 ? 's' : ''}`}` : 'Préparer un sparring'}{sp?.objectif && <span className="small mute" style={{ display: 'block', fontWeight: 400 }}>{sp.objectif}</span>}</span>{Icon.right}</a>}
      </div>
      <TabBar cur="today" />
    </div>
  )
}
