import { useState } from 'react'
import { GESTES } from '../data/gestes'
import { SEANCES } from '../data/seances'
import { etatGeste, levelDone, nextSeance, pratiques } from '../logic/coach'
import { addDays, dayName, dayNum, dayShort, diffDays } from '../logic/dates'
import { jourDeClub } from '../logic/plan'
import { AVIS } from '../logic/pratique'
import { bas, dansJours, heure, propose, rdvActif, titreJour } from '../logic/rdv'
import { dit, instant } from '../logic/rappels'
import type { SessionLog } from '../logic/state'
import { rappelsPossibles } from '../natif'
import { useStore } from '../store'
import { Permis, Quand, useRappel } from '../ui/Rappels'
import { Icon } from '../ui/common'

/** Accueil une fois la séance du jour faite : ce qui est acquis, et quand on revient */
export default function Faite({ log, t, minutes }: { log: SessionLog; t: string; minutes: number }) {
  const { state } = useStore()
  const q = SEANCES.find(s => s.id === log.seanceId)
  const revu = q && !q.intention && state.gestes[q.focus[0]]?.nextReview
  const n = pratiques(state, t.slice(0, 7))
  const suite = log.arret ? 'Tu as bien fait d’arrêter. La même séance reste proposée, quand la douleur est passée.'
    : [log.avis && q && `${q.intention ?? GESTES[q.focus[0]].n} : ${!q.intention && log.avis === 'acquis' && etatGeste(state.gestes[q.focus[0]]) < 3 ? 'une première fois acquis' : bas(AVIS.find(x => x[0] === log.avis)![1])}.`, log.avis && revu && revu > t && `On le revoit ${dansJours(diffDays(revu, t))}.`].filter(Boolean).join(' ')

  return (
    <>
      <section className="fait">
        <div className="row" style={{ gap: 12 }}>
          <span className="fait-ok">{log.arret ? Icon.pause : Icon.check}</span>
          <div>
            <h2>{log.arret ? 'Séance arrêtée' : "C'est fait pour aujourd'hui"}</h2>
            {q && <div>{q.name}, {bas(q.sub)}, {log.minutes} min de travail</div>}
          </div>
        </div>
        {suite && <div className="fait-txt">{suite}</div>}
      </section>

      <Rdv t={t} minutes={minutes} />

      <section className="card row" style={{ gap: 16 }}>
        <span className="num" style={{ fontSize: 48, color: 'var(--lime)' }}>{n}</span>
        <div className="grow">
          <b>pratique{n > 1 ? 's' : ''} ce mois-ci</b>
          <div className="small ink2">{state.settings.club ? 'Séances, révisions, 5 minutes et cours en club comptent.' : 'Séances, révisions et 5 minutes comptent.'}</div>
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
  const [h, setH] = useState(state.rdv?.time ?? (rappelsPossibles && state.settings.rappel.mode !== 'non' ? state.settings.rappel.heure : ''))
  const [rappel, setRappel] = useRappel()
  const avec = rappelsPossibles && rappel.mode !== 'non'
  const next = nextSeance(state)
  const lien = <a className="link rdv-lien" href={`#/apercu/${minutes}`}>{levelDone(state) ? 'Entretien' : next.name}, {bas(next.sub)}{Icon.chev}</a>

  if (actif && !edit) {
    return (
      <section className="card row between">
        <div className="grow">
          <div className="small ink2">Prochain rendez-vous</div>
          <div className="num" style={{ fontSize: 28 }}>{titreJour(actif.date)}{actif.time && `, ${heure(actif.time)}`}</div>
          {avec && instant(actif.date, actif.time ?? rappel.heure, rappel.quand) > Date.now() && <div className="small ink2">Rappel : {dit(actif.date, actif.time ?? rappel.heure, rappel.quand)}</div>}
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
          <button key={d} aria-pressed={jour === d} aria-label={`${dayName(d)} ${dayNum(d)}${jourDeClub(state, d) ? ', jour de club' : ''}`} onClick={() => setJour(d)}>
            <span>{dayShort(d)}</span><b>{dayNum(d)}</b><small>{jourDeClub(state, d) ? 'club' : ' '}</small>
          </button>
        ))}
      </div>
      <label className="row between field" style={{ flexDirection: 'row' }}><span style={{ fontWeight: 600 }}>Heure{!avec && <span className="mute" style={{ fontWeight: 400 }}> (facultatif)</span>}</span>
        <input type="time" value={h} onChange={e => setH(e.target.value)} style={{ width: 'auto' }} />
      </label>
      {rappelsPossibles && (rappel.mode === 'jours'
        ? <div className="small ink2">Rappels : tes jours habituels, et cette séance. <a className="link" href="#/reglages">Régler{Icon.chev}</a></div>
        : <>
          <div className="row between" style={{ gap: 12 }}>
            <span style={{ fontWeight: 600 }}>Me le rappeler</span>
            <button className="inter" role="switch" aria-checked={avec} aria-label="Me le rappeler" onClick={() => { if (!avec && !h) setH(rappel.heure); setRappel({ mode: avec ? 'non' : 'note' }) }}><i /></button>
          </div>
          {avec && <Quand />}
        </>)}
      {avec && <Permis />}
      <button className="btn" onClick={() => { update(s => ({ ...s, rdv: { date: jour, time: h || undefined } })); setEdit(false) }}>Noter {dayName(jour)}</button>
      <div className="small mute">{!rappelsPossibles ? "Le jour s'affiche sur ton accueil. L'app n'envoie pas de notification."
        : avec ? (instant(jour, h || rappel.heure, rappel.quand) > Date.now() ? `Un seul rappel, ${dit(jour, h || rappel.heure, rappel.quand)}. Rien si tu as déjà fait ta séance.` : "L'heure de ce rappel est déjà passée : choisis un autre moment.")
        : "Le jour s'affiche sur ton accueil, sans notification."}</div>
    </section>
  )
}
