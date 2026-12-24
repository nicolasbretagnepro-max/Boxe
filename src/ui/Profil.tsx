import type { Gene, Settings } from '../logic/state'
import { WEEKDAY_LABEL, WEEKDAYS } from '../logic/dates'

/** Gênes physiques : les mêmes libellés au départ et dans les réglages */
export const GENES: [Gene, string][] = [
  ['poignet', 'Poignet'], ['epaule', 'Épaule'], ['coude', 'Coude'], ['genou', 'Genou'], ['mollet', 'Mollet, tendon'], ['dos', 'Dos'],
  ['coeur', 'Cœur, malaises, douleur à la poitrine'],
]
export const bascule = <T,>(l: T[], x: T): T[] => (l.includes(x) ? l.filter(y => y !== x) : [...l, x])

/** Ajouter un problème de cœur redemande toujours l'avis du médecin */
export const avecGenes = (genes: Gene[], s: Pick<Settings, 'avisMedical'>): Pick<Settings, 'genes' | 'avisMedical'> =>
  ({ genes, avisMedical: genes.includes('coeur') && s.avisMedical })

export function Jours({ value, onChange }: { value: number[]; onChange: (v: number[]) => void }) {
  return (
    <div className="row wrapf" style={{ gap: 6 }}>
      {WEEKDAYS.map(d => (
        <button key={d} className="pick" style={{ minWidth: 48 }} aria-pressed={value.includes(d)} onClick={() => onChange(bascule(value, d))}>{WEEKDAY_LABEL[d]}</button>
      ))}
    </div>
  )
}
