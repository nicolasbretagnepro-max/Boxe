import { POMPES, POMPES_REGLE } from '../data/physique'
import { useStore } from '../store'

/** Avec ou sans corde à sauter, le même choix partout */
export function ChoixCorde() {
  const { state, update } = useStore()
  return (
    <div className="segm" role="group" aria-label="Corde à sauter">
      {([[true, 'Avec corde'], [false, 'Sans corde']] as const).map(([v, nom]) => (
        <button key={nom} aria-pressed={state.settings.corde === v} onClick={() => update(s => ({ ...s, settings: { ...s.settings, corde: v } }))}>{nom}</button>
      ))}
    </div>
  )
}

/** Niveau de pompes, du plus facile au plus dur */
export function ChoixPompes() {
  const { state, update } = useStore()
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="segm" role="group" aria-label="Niveau de pompes">
        {POMPES.map((x, k) => (
          <button key={x.nom} aria-pressed={state.settings.pompes === k} onClick={() => update(s => ({ ...s, settings: { ...s.settings, pompes: k } }))}>{x.nom}</button>
        ))}
      </div>
      <span className="small mute">{POMPES_REGLE}</span>
    </div>
  )
}
