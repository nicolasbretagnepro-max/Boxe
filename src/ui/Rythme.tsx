import { RYTHMES } from '../data/annonces'
import type { Rythme as R } from '../logic/state'
import { useStore } from '../store'

/** Réglage du rythme des annonces, le même partout */
export default function Rythme() {
  const { state, update } = useStore()
  return (
    <div className="segm" role="group" aria-label="Rythme des annonces">
      {(Object.keys(RYTHMES) as R[]).map(k => (
        <button key={k} aria-pressed={state.settings.calls === k} onClick={() => update(s => ({ ...s, settings: { ...s.settings, calls: k } }))}>{RYTHMES[k].nom}</button>
      ))}
    </div>
  )
}
