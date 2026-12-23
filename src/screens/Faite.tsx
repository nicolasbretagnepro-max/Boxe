import { useState } from 'react'
import { ALL_SEANCES } from '../data/seances'
import { levelDone, nextSeance, serie, weekCount } from '../logic/coach'
import { addDays, dayName, dayNum, dayShort, diffDays, dow } from '../logic/dates'
import { reussis, UNITS } from '../logic/pratique'
import { bas, dansJours, heure, propose, rdvActif, titreJour } from '../logic/rdv'
import type { SessionLog } from '../logic/state'
import { useStore } from '../store'
import { Icon } from '../ui/common'

/** Accueil une fois la séance du jour faite : ce qui est acquis, et quand on revient */
export default function Faite({ log, t, minutes }: { log: SessionLog; t: string; minutes: number }) {
  const { state } = useStore()
  const q = ALL_SEANCES.find(s => s.id === log.seanceId)
  const g = q?.focus.find(k => log.reps[k]?.[1] && UNITS[k])
  const [ok, total] = g ? log.reps[g] : [0, 0]
  const revu = (q?.focus ?? []).map(k => state.gestes[k]?.nextReview).filter((d): d is string => !!d && d > t).sort()[0]
  const n = serie(state, t), per = state.settings.homePerWeek, week = weekCount(state, t)
  const suite = log.criterionMet
    ? revu ? `On revérifie ${dansJours(diffDays(revu, t))} : c'est là qu'on sait si le geste est acquis.` : 'Critère atteint.'
    : q?.bonus ? "L'objectif n'est pas encore atteint : tu peux la refaire quand tu veux." : "Le critère n'est pas encore atteint, c'est normal : tu refais cette séance la prochaine fois."

  return (
    <>
      <section className="fait">
        <div className="row" style={{ gap: 12 }}>
          <span className="fait-ok">{Icon.check}</span>
          <div>
            <h2>C'est fait pour aujourd'hui</h2>
            {q && <div>{q.bonus ? q.sub : `${q.name}, ${bas(q.sub)}`}, {log.minutes} min de travail</div>}
          </div>
        </div>
        <div className="fait-txt">{g && <b>{ok} {ok > 1 ? reussis(g) : `${UNITS[g][0]} ${UNITS[g][0] === 'ripostes' ? 'réussie' : 'réussi'}`} sur {total}. </b>}{suite}</div>
      </section>

      <Rdv t={t} minutes={minutes} />

      <section className="card row" style={{ gap: 16 }}>
        <span className="num" style={{ fontSize: 48, color: 'var(--greentxt)' }}>{n.semaines || `${week}/${per}`}</span>
        <div className="grow">
          <b>{n.semaines ? `semaine${n.semaines > 1 ? 's' : ''} de suite` : `séance${per > 1 ? 's' : ''} cette semaine`}</b>
          <div className="small ink2">
            {!n.semaines ? (week >= per ? 'Semaine complète.' : `${per - week === 1 ? 'Encore une' : `Encore ${per - week}`} avant dimanche soir, et ta série démarre.`)
              : n.joker ? 'Semaine chargée ? Ton joker du mois garde la série.' : 'Ton joker du mois a gardé ta série. Il revient le mois prochain.'}
          </div>
        </div>
      </section>
    </>
  )
}

/** Choisir quand on revient : un jour, et une heure si on veut */
function Rdv({ t, minutes }: { t: string; minutes: number }) {
  const { state, update } = useStore()
  const actif = rdvActif(state, t)
  const [edit, setEdit] = useState(false)
  const [jour, setJour] = useState(actif?.date ?? propose(state, t))
  const [h, setH] = useState(state.rdv?.time ?? '')
  const next = nextSeance(state)
  const lien = <a className="link rdv-lien" href={`#/apercu/${minutes}`}>{levelDone(state) ? 'Entretien' : next.name}, {bas(next.sub)} ›</a>

  if (actif && !edit) {
    return (
      <section className="card row between">
        <div className="grow">
          <div className="small ink2">Prochain rendez-vous</div>
          <div className="num" style={{ fontSize: 28 }}>{titreJour(actif.date)}{actif.time && `, ${heure(actif.time)}`}</div>
          {lien}
        </div>
        <button className="btn ghost sm" onClick={() => setEdit(true)}>Changer</button>
      </section>
    )
  }
  return (
    <section className="card col" style={{ gap: 12 }}>
      <div>
        <div className="num" style={{ fontSize: 28 }}>Tu reviens quand ?</div>
        {lien}
      </div>
      <div className="rdv-jours" role="group" aria-label="Jour de ta prochaine séance">
        {Array.from({ length: 6 }, (_, k) => addDays(t, k + 1)).map(d => (
          <button key={d} aria-pressed={jour === d} aria-label={`${dayName(d)} ${dayNum(d)}${state.settings.clubDays.includes(dow(d)) ? ', jour de club' : ''}`} onClick={() => setJour(d)}>
            <span>{dayShort(d)}</span><b>{dayNum(d)}</b><small>{state.settings.clubDays.includes(dow(d)) ? 'club' : ' '}</small>
          </button>
        ))}
      </div>
      <label className="row between field" style={{ flexDirection: 'row' }}><span style={{ fontWeight: 600 }}>Heure <span className="mute" style={{ fontWeight: 400 }}>(facultatif)</span></span>
        <input type="time" value={h} onChange={e => setH(e.target.value)} style={{ width: 'auto' }} />
      </label>
      <button className="btn" onClick={() => { update(s => ({ ...s, rdv: { date: jour, time: h || undefined } })); setEdit(false) }}>Noter {dayName(jour)}</button>
      <div className="small mute">Le jour s'affiche sur ton accueil. L'app n'envoie pas de notification.</div>
    </section>
  )
}
