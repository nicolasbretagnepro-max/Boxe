import { ETAPES, gesteLevel, PAS_COMMENCE } from '../logic/pratique'
import { useStore } from '../store'

/** Où en est un geste : trois traits et les mots qui vont avec */
export default function Etat({ g, suite }: { g: string; suite?: string }) {
  const { state } = useStore()
  const n = gesteLevel(state.gestes, state.sessions, g)
  return <span className="etat"><i className={'e' + n} aria-hidden="true"><u /><u /><u /></i><span>{n ? ETAPES[n - 1] : PAS_COMMENCE}{suite}</span></span>
}
