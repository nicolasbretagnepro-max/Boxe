import { useState } from 'react'
import { GESTES, GRADED } from '../data/gestes'
import { today } from '../logic/dates'
import { uid, type ClubLog } from '../logic/state'
import { back, go, useStore } from '../store'
import { Icon } from '../ui/common'

const CHOICES = ['garde', 'pas', 'lateral', 'pivot', 'jab', 'direct', 'undeux', 'c12pas', 'parry', 'block', 'esquive', 'hook3', 'c123', 'djab', 'jabrec', 'contre2', 'contre3', 'parade2', 'jabcorps', 'esq4']

/** Noter un cours ou un sparring */
export default function JournalForm({ params }: { params: string[] }) {
  const { state, update } = useStore()
  const [kind, setKind] = useState<'cours' | 'sparring'>(params[0] === 'sparring' ? 'sparring' : 'cours')
  const [date, setDate] = useState(today())
  const [correction, setCorrection] = useState('')
  const [geste, setGeste] = useState<string | null>(null)
  const [worked, setWorked] = useState('')
  const [hit, setHit] = useState('')
  const [energy, setEnergy] = useState<ClubLog['energy']>()

  const save = () => {
    const log: ClubLog = { id: uid(), date, kind, correction: correction.trim(), geste, worked: worked.trim(), energy, hit: hit.trim() || undefined }
    update(s => ({ ...s, club: [...s.club, log] }))
    go('carnet')
  }
  const short = (g: string) => GESTES[g].n.replace(/^(Le|La|Les) /, '').replace(/^./, c => c.toUpperCase())

  return (
    <div className="wrap full">
      <div className="row between">
        <button className="back" onClick={() => back()}>{Icon.left}Retour</button>
        <input type="date" value={date} max={today()} onChange={e => setDate(e.target.value || today())} aria-label="Date"
          style={{ background: 'var(--card2)', border: 0, borderRadius: 10, padding: '8px 10px', fontSize: 14 }} />
      </div>
      <h1>{kind === 'cours' ? 'Retour du club' : 'Retour de sparring'}</h1>
      {state.settings.carnet && <p className="ink2" style={{ margin: 0 }}>Le plus simple reste de raconter ton cours à Claude dans la conversation : il remplit le carnet et ajuste tes séances.</p>}
      <div className="grid2">
        <button className="seg" aria-pressed={kind === 'cours'} onClick={() => setKind('cours')}>Cours</button>
        <button className="seg" aria-pressed={kind === 'sparring'} onClick={() => setKind('sparring')}>Sparring</button>
      </div>

      <div className="field">
        <label htmlFor="corr">{kind === 'cours' ? "Qu'a corrigé le coach ?" : 'Ce que tu dois corriger'}</label>
        <textarea id="corr" value={correction} onChange={e => setCorrection(e.target.value)} placeholder="Ex. : garde la main droite à la joue pendant le jab." />
        <span className="xs mute">Avec ses mots, et si possible comme une consigne : ce que tu dois faire. Le micro du clavier permet de dicter.</span>
      </div>

      {kind === 'sparring' && (
        <div className="field">
          <label htmlFor="hit">Les coups que tu as pris</label>
          <input id="hit" value={hit} onChange={e => setHit(e.target.value)} placeholder="Ex. : crochet gauche après mon 1-2" />
        </div>
      )}

      <div className="col">
        <span style={{ fontWeight: 600 }}>Sur quel geste ?</span>
        <div className="row wrapf" style={{ gap: 8 }}>
          {CHOICES.map(g => <button key={g} className="pick" aria-pressed={geste === g} onClick={() => setGeste(geste === g ? null : g)}>{short(g)}</button>)}
          <button className="pick" aria-pressed={geste === null && correction.length > 0} onClick={() => setGeste(null)}>Autre</button>
        </div>
      </div>

      <div className="field">
        <label htmlFor="ok">Ce qui a marché</label>
        <input id="ok" value={worked} onChange={e => setWorked(e.target.value)} placeholder="Ex. : plus de pieds croisés" />
      </div>

      <div className="col">
        <span style={{ fontWeight: 600 }}>Énergie en fin de séance</span>
        <div className="grid3">
          {([['vide', 'Vidé'], ['correct', 'Correct'], ['forme', 'En forme']] as const).map(([k, l]) => (
            <button key={k} className="seg" aria-pressed={energy === k} onClick={() => setEnergy(k)}>{l}</button>
          ))}
        </div>
      </div>

      {correction.trim() && (
        <div className="card">
          <div className="label" style={{ color: 'var(--violet)' }}>Ce que l'app en fait</div>
          <div style={{ fontWeight: 600, marginTop: 4 }}>Ta priorité pendant 14 jours</div>
          <div className="small ink2">
            {geste && GRADED.includes(geste)
              ? `Tes prochaines séances maison travaillent ce geste : ${GESTES[geste].n.toLowerCase()}, avec la consigne du coach affichée.`
              : 'La consigne du coach s\'affiche sur l\'accueil. Choisis un geste pour que les séances l\'intègrent aussi.'}
          </div>
        </div>
      )}
      <button className="btn" onClick={save} disabled={!correction.trim() && !worked.trim() && !hit.trim()}>Enregistrer</button>
      {state.club.length === 0 && <p className="xs mute">Astuce : remplis-le dans le vestiaire, tant que la correction est fraîche.</p>}
    </div>
  )
}
