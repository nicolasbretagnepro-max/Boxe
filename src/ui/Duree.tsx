import { useState } from 'react'
import { Icon } from './common'
import Feuille from './Feuille'

/** Ce qui change d'une durée à l'autre, dit partout de la même façon */
export const DUREES = [[20, 'La même, en plus court'], [30, 'La séance complète'], [45, 'Avec une révision et un second exercice']] as const
export type Minutes = (typeof DUREES)[number][0]

/** Durée de la séance du jour : un bouton, puis les trois choix expliqués */
export default function Duree({ value, onChange }: { value: Minutes; onChange: (m: Minutes) => void }) {
  const [ouvert, setOuvert] = useState(false)
  return (
    <>
      <button className="hero-min" aria-label={`Durée de la séance : ${value} minutes`} aria-haspopup="dialog" onClick={() => setOuvert(true)}>{value} min{Icon.bas}</button>
      {ouvert && (
        <Feuille titre="Combien de temps ?" onClose={() => setOuvert(false)}>
          {DUREES.map(([n, aide]) => (
            <button key={n} className="choix" aria-pressed={value === n} onClick={() => { onChange(n); setOuvert(false) }}><span className="grow">{n} min<small>{aide}</small></span>{value === n && Icon.check}</button>
          ))}
        </Feuille>
      )}
    </>
  )
}
