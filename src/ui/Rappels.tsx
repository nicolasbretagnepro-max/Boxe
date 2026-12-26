import { useEffect, useState } from 'react'
import type { Rappel } from '../logic/state'
import { natif } from '../natif'
import { useStore } from '../store'
import { Jours } from './Profil'

const QUAND: [Rappel['quand'], string][] = [['pile', "À l'heure"], ['avant', '30 min avant'], ['veille', 'La veille']]

/** Notifications autorisées par le téléphone ? Suit la réponse à la demande, et un changement fait dans ses réglages */
function usePermis(): boolean {
  const [ok, setOk] = useState(() => natif?.notifiable?.() ?? true)
  useEffect(() => {
    const lis = () => setOk(natif?.notifiable?.() ?? true)
    addEventListener('boxe-permis', lis); document.addEventListener('visibilitychange', lis)
    return () => { removeEventListener('boxe-permis', lis); document.removeEventListener('visibilitychange', lis) }
  }, [])
  return ok
}

/** Un rappel est réglé, mais le téléphone bloque les notifications : le dire, et donner le bouton qui règle le problème */
export function Permis() {
  const ok = usePermis()
  if (ok) return null
  return (
    <div className="card hl tight small col" style={{ gap: 8 }} role="status">
      <span><b>Ton téléphone bloque les notifications de l'app.</b> Sans elles, aucun rappel ne s'affiche.</span>
      <button className="btn ghost sm" onClick={() => natif?.autorise?.(true)}>Autoriser les notifications</button>
    </div>
  )
}

export function useRappel() {
  const { state, update } = useStore()
  const set = (p: Partial<Rappel>) => {
    // l'autorisation se demande au moment où elle sert, pas à l'ouverture de l'app
    if (p.mode && p.mode !== 'non' && natif?.notifiable?.() === false) natif.autorise?.(false)
    update(s => ({ ...s, settings: { ...s.settings, rappel: { ...s.settings.rappel, ...p } } }))
  }
  return [state.settings.rappel, set] as const
}

export function Quand() {
  const [r, set] = useRappel()
  return (
    <div className="segm petit" role="group" aria-label="Moment du rappel">
      {QUAND.map(([k, nom]) => <button key={k} aria-pressed={r.quand === k} onClick={() => set({ quand: k })}>{nom}</button>)}
    </div>
  )
}

const MODES: [Rappel['mode'], string, string][] = [
  ['non', 'Aucun rappel', "Le jour noté s'affiche seulement sur l'accueil"],
  ['note', 'La séance que je note', 'Celle choisie dans « Tu reviens quand ? », après une séance'],
  ['jours', 'Mes jours habituels', 'Les mêmes chaque semaine, à la même heure'],
]

/** Réglages : quel rappel, quels jours, à quel moment */
export function ReglageRappels({ club }: { club: boolean }) {
  const [r, set] = useRappel()
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="col" style={{ gap: 8 }} role="group" aria-label="Rappels">
        {MODES.map(([k, t, s]) => (
          <button key={k} className="choix" aria-pressed={r.mode === k} onClick={() => set({ mode: k })}><span className="grow">{t}<small>{s}</small></span></button>
        ))}
      </div>
      {r.mode !== 'non' && <Permis />}
      {r.mode === 'jours' && <>
        <span style={{ fontWeight: 600 }}>Mes jours</span>
        <Jours value={r.jours} onChange={v => set({ jours: v })} />
        <label className="row between field" style={{ flexDirection: 'row' }}><span style={{ fontWeight: 600 }}>Heure de la séance</span>
          <input type="time" value={r.heure} onChange={e => { if (e.target.value) set({ heure: e.target.value }) }} style={{ width: 'auto' }} />
        </label>
      </>}
      {r.mode !== 'non' && <>
        <span style={{ fontWeight: 600 }}>Quand te prévenir</span>
        <Quand />
        <span className="small mute">{r.mode === 'jours' && !r.jours.length ? 'Choisis au moins un jour.' : `${r.quand === 'veille' ? 'La veille à 19 h. ' : ''}Un seul rappel par séance, sans relance. Rien si ta séance est déjà faite${r.mode === 'jours' ? `${club ? ', ni les jours de club' : ''}. Au bout d'un mois sans ouvrir l'app, les rappels s'arrêtent` : ''}.`}</span>
      </>}
    </div>
  )
}
