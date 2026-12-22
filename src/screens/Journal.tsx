import { useState } from 'react'
import { GESTES, GRADED } from '../data/gestes'
import { allClub, currentPriority } from '../logic/coach'
import { fmtLong, today } from '../logic/dates'
import { uid, type ClubLog } from '../logic/state'
import { back, go, useStore } from '../store'
import { Icon, TabBar } from '../ui/common'

const CHOICES = ['garde', 'pas', 'lateral', 'pivot', 'jab', 'direct', 'undeux', 'djab', 'jabrec', 'esq4']

export function JournalForm({ params }: { params: string[] }) {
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
    go('today')
  }
  const short = (g: string) => GESTES[g].n.replace(/^(Le|La|Les) /, '').replace(/^./, c => c.toUpperCase())

  return (
    <div className="wrap full">
      <div className="row between">
        <button className="back" onClick={() => back()}>‹ Retour</button>
        <input type="date" value={date} max={today()} onChange={e => setDate(e.target.value || today())} aria-label="Date"
          style={{ background: 'var(--card2)', border: 0, borderRadius: 10, padding: '8px 10px', fontSize: 14 }} />
      </div>
      <h1>{kind === 'cours' ? 'Retour du club' : 'Retour de sparring'}</h1>
      <div className="grid2">
        <button className="seg" aria-pressed={kind === 'cours'} onClick={() => setKind('cours')}>Cours</button>
        <button className="seg" aria-pressed={kind === 'sparring'} onClick={() => setKind('sparring')}>Sparring</button>
      </div>

      <div className="field">
        <label htmlFor="corr">{kind === 'cours' ? "Qu'a corrigé le coach ?" : 'Ce que tu dois corriger'}</label>
        <textarea id="corr" value={correction} onChange={e => setCorrection(e.target.value)} placeholder="Ex. : ta main droite descend quand tu lances le jab." />
        <span className="xs mute">Note-le avec ses mots. Sur le clavier, le micro permet de dicter.</span>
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
          <div className="label" style={{ color: 'var(--amber)' }}>Ce que l'app en fait</div>
          <div style={{ fontWeight: 600, marginTop: 4 }}>Nouvelle priorité de la semaine</div>
          <div className="small ink2">
            {geste && GRADED.includes(geste)
              ? `Tes prochaines séances maison ajoutent des séries ciblées sur ${GESTES[geste].n.toLowerCase()}, avec la consigne du coach affichée.`
              : 'La consigne du coach s\'affiche en haut de l\'accueil. Choisis un geste pour que les séances l\'intègrent aussi.'}
          </div>
        </div>
      )}
      <button className="btn" onClick={save} disabled={!correction.trim() && !worked.trim() && !hit.trim()}>Enregistrer</button>
      {state.club.length === 0 && <p className="xs mute">Astuce : remplis-le dans le vestiaire, tant que la correction est fraîche.</p>}
    </div>
  )
}

export default function Journal() {
  const { state, update } = useStore()
  const t = today()
  const logs = allClub(state)
  const prio = currentPriority(logs, t)
  const del = (id: string) => { if (confirm('Supprimer cette entrée ?')) update(s => ({ ...s, club: s.club.filter(c => c.id !== id) })) }
  return (
    <div className="wrap">
      <h1>Journal</h1>
      <div className="card small ink2">
        <b style={{ color: 'var(--ink)' }}>Le plus simple :</b> après le cours, raconte-le à Claude dans la conversation, même avec tes mots à toi. Il retrouve le nom des exercices, remplit le journal et met à jour ta priorité.
      </div>
      <div className="grid2">
        <a href="#/journal/new" className="btn sm ghost" style={{ width: '100%' }}>{Icon.plus}Cours</a>
        <a href="#/journal/new/sparring" className="btn sm ghost" style={{ width: '100%' }}>{Icon.plus}Sparring</a>
      </div>
      {prio && <div className="card warn small"><b>Priorité actuelle :</b> {prio.text}</div>}
      {logs.length === 0 && <p className="mute">Rien encore.</p>}
      {logs.map(c => (
        <div key={c.id} className="card col" style={{ gap: 6 }}>
          <div className="row between">
            <span className="small mute">{fmtLong(c.date)} · {c.kind}{c.by === 'claude' ? ' · noté avec Claude' : ''}</span>
            {c.by !== 'claude' && <button className="xs mute" onClick={() => del(c.id)} style={{ minHeight: 32 }}>Supprimer</button>}
          </div>
          {c.title && <div className="num" style={{ fontSize: 22 }}>{c.title}</div>}
          {c.contenu && <ul className="clean small ink2" style={{ marginTop: 0 }}>{c.contenu.map(x => <li key={x}>{x}</li>)}</ul>}
          {c.difficultes && c.difficultes.length > 0 && <div className="small"><span style={{ color: 'var(--amber)', fontWeight: 600 }}>Difficile :</span> {c.difficultes.join(' ; ')}</div>}
          {c.correction && <div className="small"><span style={{ fontWeight: 600 }}>Coach :</span> « {c.correction} »</div>}
          {c.geste && GESTES[c.geste] && <a href={`#/geste/${c.geste}`} className="chip" style={{ alignSelf: 'flex-start', textDecoration: 'none' }}>{GESTES[c.geste].n} ›</a>}
          {c.worked && <div className="small"><span style={{ color: 'var(--greentxt)', fontWeight: 600 }}>A marché :</span> {c.worked}</div>}
          {c.hit && <div className="small"><span style={{ color: 'var(--redtxt)', fontWeight: 600 }}>Pris :</span> {c.hit}</div>}
        </div>
      ))}
      <TabBar cur="journal" />
    </div>
  )
}
