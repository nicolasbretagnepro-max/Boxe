import { useEffect, useRef, type ReactNode } from 'react'

/** Panneau qui monte du bas de l'écran. Échap, le bouton Retour du téléphone ou un appui à côté le ferment. */
export default function Feuille({ titre, onClose, children }: { titre: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const ferme = useRef(onClose); ferme.current = onClose
  useEffect(() => {
    const avant = document.activeElement as HTMLElement | null
    const b = ref.current; (b?.querySelector<HTMLElement>('[aria-pressed=true]') ?? b?.querySelector('button'))?.focus()
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') ferme.current() }
    addEventListener('keydown', on)
    return () => { removeEventListener('keydown', on); avant?.focus?.() }
  }, [])
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="feuille" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={ref}>
        <h2 id="feuille">{titre}</h2>
        {children}
        <button className="btn ghost" data-ferme onClick={onClose}>Fermer</button>
      </div>
    </div>
  )
}
