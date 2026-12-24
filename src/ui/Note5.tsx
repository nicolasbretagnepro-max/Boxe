import { GESTES } from '../data/gestes'
import { REUSSI } from '../logic/coach'
import { reussis, UNITS } from '../logic/pratique'

/** Une note de 0 à 5 sur un geste. Facultative : un second appui l'efface. */
export default function Note5({ g, n, onChange, info }: { g: string; n?: number; onChange: (n?: number) => void; info?: string }) {
  return (
    <div className="col" style={{ gap: 8 }} role="group" aria-label={GESTES[g].n}>
      <div><b>{GESTES[g].n}</b>{info && <span className="small ink2">, {info}</span>}</div>
      <div className="small ink2">Réussi si : {UNITS[g][1]}</div>
      <div className="note5">
        {[0, 1, 2, 3, 4, 5].map(k => <button key={k} className="num" aria-label={`${k} sur 5`} aria-pressed={n === k} onClick={() => onChange(n === k ? undefined : k)}>{k}</button>)}
      </div>
      {n !== undefined && <div className="small" role="status">{n >= REUSSI
        ? <><b>Tient en séance.</b> On le vérifie à froid dans 3 jours.</>
        : <><b>À travailler.</b> {n} {n > 1 ? reussis(g) : 'réussi'} sur 5 : il revient dès la prochaine séance.</>}</div>}
    </div>
  )
}
