import { AVIS } from '../logic/pratique'
import type { Avis } from '../logic/state'

/** La seule question de l'app sur un geste : à revoir, ça vient ou acquis. Un second appui efface la réponse. */
export default function Choix3({ avis, onChange, nom }: { avis?: Avis; onChange: (a?: Avis) => void; nom: string }) {
  return (
    <div className="col avis" style={{ gap: 10 }} role="group" aria-label={nom}>
      {AVIS.map(([k, titre, aide]) => (
        <button key={k} className="choix" aria-pressed={avis === k} onClick={() => onChange(avis === k ? undefined : k)}><span className="grow">{titre}<small>{aide}</small></span></button>
      ))}
    </div>
  )
}
