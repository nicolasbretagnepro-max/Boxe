import { useState } from 'react'
import { LIBRE } from '../data/annonces'
import { today } from '../logic/dates'
import { gesteLevel, libreDefaut, libreDraft } from '../logic/pratique'
import { attendMedecin } from '../logic/state'
import { back, go, useStore } from '../store'
import Medecin from '../ui/Medecin'
import Rythme from '../ui/Rythme'
import { Icon } from '../ui/common'

/** Séance libre : tu coches des coups, la voix les annonce au hasard */
export default function Libre() {
  const { state, update } = useStore()
  const [coups, setCoups] = useState(() => libreDefaut(state))
  const [rounds, setRounds] = useState(2)
  if (attendMedecin(state)) return <div className="wrap full"><a className="back" href="#/today">{Icon.left}Retour</a><Medecin /></div>
  const muet = state.settings.calls === 'non'
  const start = () => {
    update(s => ({ ...s, settings: { ...s.settings, libre: coups }, pos: libreDraft(s, coups, rounds, today()) }))
    go('play')
  }
  const bouton = (x: (typeof LIBRE)[number]) => {
    const on = coups.includes(x.k)
    return (
      <button key={x.k} className="choix" aria-pressed={on} onClick={() => setCoups(on ? coups.filter(c => c !== x.k) : [...coups, x.k])}>
        <span className="grow">{x.nom}{gesteLevel(state.gestes, state.sessions, x.g) === 0 && <small>Pas encore vu</small>}</span>{on && Icon.check}
      </button>
    )
  }
  return (
    <div className="wrap full">
      <button className="back" onClick={() => back('biblio')}>{Icon.left}Retour</button>
      <div>
        <h1>Séance libre</h1>
        <p className="ink2" style={{ margin: '6px 0 0' }}>Coche ce que tu veux travailler. La voix l'annonce au hasard, tu réagis.</p>
      </div>
      <div className="libre">{LIBRE.map(bouton)}</div>
      <div className="col">
        <b>Rounds de 2 minutes</b>
        <div className="grid3">{[1, 2, 3].map(r => <button key={r} className="seg" aria-pressed={rounds === r} onClick={() => setRounds(r)}>{r}</button>)}</div>
      </div>
      <div className="col">
        <b>Rythme des annonces</b>
        <Rythme />
        {muet ? <span className="small" role="status">Annonces coupées : choisis un rythme pour cette séance.</span> : !state.settings.voice && <span className="small ink2">Ta voix est coupée dans les réglages : les annonces s'affichent à l'écran, avec un bip.</span>}
      </div>
      <div className="s-go"><button className="btn big" disabled={!coups.length || muet} onClick={start}>{coups.length ? <>{Icon.play}Commencer, {Math.round((120 + rounds * 120 + (rounds - 1) * 45 + 30) / 60)} min</> : 'Coche au moins un geste'}</button></div>
      <p className="small mute" style={{ margin: 0 }}>2 minutes d'échauffement comprises. Elle compte comme une pratique et ne change pas ta prochaine séance.</p>
    </div>
  )
}
