import { useEffect, useRef } from 'react'

export const BoutonMal = ({ onClick }: { onClick: () => void }) => <button className="s-mal" onClick={onClick}>Ça fait mal</button>

/** Une douleur pendant l'effort : on arrête l'exercice, puis on choisit la suite */
export default function Douleur({ onSuite, onStop, onRetour, dernier }: { onSuite: () => void; onStop: () => void; onRetour: () => void; dernier?: boolean }) {
  const ref = useRef<HTMLButtonElement>(null)
  const retour = useRef(onRetour); retour.current = onRetour
  useEffect(() => {
    ref.current?.focus()
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') retour.current() }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="mal">
      <div>
        <h2 id="mal">On arrête cet exercice</h2>
        <p className="ink2" style={{ margin: 0 }}>Une douleur vive n'est jamais normale. Ne force pas.</p>
        <button ref={ref} className="btn big" onClick={onSuite}>{dernier ? 'Finir ici' : 'Passer à la suite'}</button>
        <button className="btn ghost big" onClick={onStop}>Arrêter la séance</button>
        <div className="card alerte"><b>Douleur à la poitrine ou malaise ?</b><br />Arrête tout et appelle le 15 ou le 112.</div>
        <button className="link" data-ferme style={{ alignSelf: 'center', minHeight: 44 }} onClick={onRetour}>Fausse alerte, je reprends</button>
      </div>
    </div>
  )
}
