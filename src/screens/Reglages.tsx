import { useEffect, useState } from 'react'
import { WEEKDAYS, WEEKDAY_LABEL } from '../logic/dates'
import { defaultState, type Settings } from '../logic/state'
import { askPersist, exportFile, importFile } from '../logic/storage'
import { back, useStore } from '../store'
import Rythme from '../ui/Rythme'
import { ChoixCorde, ChoixPompes } from '../ui/Physique'
import { applyUpdate, checkUpdate } from '../ui/Update'

function Days({ label, value, onChange }: { label: string; value: number[]; onChange: (v: number[]) => void }) {
  return (
    <div className="col">
      <span style={{ fontWeight: 600 }}>{label}</span>
      <div className="row wrapf" style={{ gap: 6 }}>
        {WEEKDAYS.map(d => (
          <button key={d} className="pick" style={{ minWidth: 48 }} aria-pressed={value.includes(d)}
            onClick={() => onChange(value.includes(d) ? value.filter(x => x !== d) : [...value, d])}>{WEEKDAY_LABEL[d]}</button>
        ))}
      </div>
    </div>
  )
}

export default function Reglages() {
  const { state, update, replace } = useStore()
  const s = state.settings
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const [msg, setMsg] = useState('')
  useEffect(() => { navigator.storage?.persisted?.().then(setPersisted).catch(() => setPersisted(null)) }, [])
  const set = (p: Partial<Settings>) => update(st => ({ ...st, settings: { ...st.settings, ...p } }))

  const onImport = async (f?: File) => {
    if (!f) return
    try {
      const data = await importFile(f)
      if (confirm('Remplacer toutes les données de l\'app par celles du fichier ?')) { replace(data); setMsg('Sauvegarde restaurée.') }
    } catch { setMsg('Ce fichier n\'est pas une sauvegarde de l\'app.') }
  }

  return (
    <div className="wrap full">
      <button className="back" onClick={() => back()}>‹ Retour</button>
      <h1>Réglages</h1>

      <h2>Ta semaine</h2>
      <Days label="Jour de club habituel" value={s.clubDays} onChange={v => set({ clubDays: v })} />
      <p className="xs mute" style={{ margin: 0 }}>Sert seulement à éviter le renfo des jambes la veille du club.</p>
      <div className="col">
        <span style={{ fontWeight: 600 }}>Objectif de séances maison par semaine</span>
        <div className="grid3">{[1, 2, 3].map(n => <button key={n} className="seg" aria-pressed={s.homePerWeek === n} onClick={() => set({ homePerWeek: n })}>{n}</button>)}</div>
      </div>
      <div className="col">
        <span style={{ fontWeight: 600 }}>Durée par défaut</span>
        <div className="grid3">{([20, 30, 45] as const).map(n => <button key={n} className="seg" aria-pressed={s.minutes === n} onClick={() => set({ minutes: n })}>{n} min</button>)}</div>
      </div>

      <h2>Pendant la séance</h2>
      <div className="grid2">
        <button className="seg" aria-pressed={s.voice} onClick={() => set({ voice: !s.voice })}>Voix {s.voice ? 'activée' : 'coupée'}</button>
        <button className="seg" aria-pressed={s.snd} onClick={() => set({ snd: !s.snd })}>Bips {s.snd ? 'activés' : 'coupés'}</button>
      </div>

      <div className="col">
        <span style={{ fontWeight: 600 }}>Annonces pendant le shadow</span>
        <Rythme />
        <span className="xs mute">L'app annonce ce que fait ton adversaire ou le coup à lancer. Tu réagis.</span>
      </div>

      <h2>Échauffement et renfo</h2>
      <div className="col">
        <span style={{ fontWeight: 600 }}>Corde à sauter</span>
        <ChoixCorde />
      </div>
      <div className="col">
        <span style={{ fontWeight: 600 }}>Tes pompes</span>
        <ChoixPompes />
      </div>

      <h2>Tes données</h2>
      <div className="card small ink2">
        Tout reste sur ce téléphone. {persisted ? 'Le navigateur garde tes données de façon durable.' : 'Installe l\'app sur l\'écran d\'accueil pour que le navigateur ne les efface pas.'}
        {!persisted && <div><button className="link" onClick={async () => setPersisted(await askPersist())}>Demander un stockage durable</button></div>}
      </div>
      <button className="btn ghost" onClick={() => exportFile(state)}>Exporter une sauvegarde</button>
      <label className="btn ghost" style={{ cursor: 'pointer' }}>
        Restaurer une sauvegarde
        <input type="file" accept="application/json,.json" hidden onChange={e => onImport(e.target.files?.[0])} />
      </label>
      <p className="xs mute" style={{ margin: 0 }}>Les vidéos de test ne sont pas dans la sauvegarde : elles restent dans le téléphone.</p>
      {msg && <div className="card tight small">{msg}</div>}
      <button className="btn ghost" style={{ color: 'var(--redtxt)' }} onClick={() => { if (confirm('Tout effacer ? Ta progression, ton journal et tes réglages seront perdus.')) replace(defaultState()) }}>Tout réinitialiser</button>

      <h2>Version</h2>
      <div className="card tight row between small">
        <span className="mute">Version du {__BUILD__}</span>
        <button className="link" style={{ minHeight: 36 }} onClick={async () => { const v = await checkUpdate(); if (v) applyUpdate(); else setMsg('Tu as déjà la dernière version.') }}>Vérifier</button>
      </div>

      <h2>Installer l'app</h2>
      <p className="small ink2" style={{ margin: 0 }}>Dans Chrome sur Android : menu ⋮ › <b>Ajouter à l'écran d'accueil</b> › Installer. L'app s'ouvre alors en plein écran et marche sans réseau.</p>
    </div>
  )
}
