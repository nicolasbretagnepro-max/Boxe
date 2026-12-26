import { useEffect, useState } from 'react'
import { defaultState, type Settings } from '../logic/state'
import { askPersist, avantConversion, exportFile, importFile, telecharge } from '../logic/storage'
import { natif, rappelsPossibles } from '../natif'
import { back, go, useStore } from '../store'
import Rythme from '../ui/Rythme'
import { ChoixCorde, ChoixPompes } from '../ui/Physique'
import { avecGenes, bascule, GENES, Jours } from '../ui/Profil'
import { ReglageRappels } from '../ui/Rappels'
import { regleVib, touche, vibre } from '../ui/son'
import { applyUpdate, checkUpdate } from '../ui/Update'
import { Icon } from '../ui/common'

export default function Reglages() {
  const { state, update, replace } = useStore()
  const s = state.settings
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const [msg, setMsg] = useState('')
  useEffect(() => { navigator.storage?.persisted?.().then(setPersisted).catch(() => setPersisted(null)) }, [])
  const set = (p: Partial<Settings>) => update(st => ({ ...st, settings: { ...st.settings, ...p } }))

  const oui = (nom: string, v: boolean, change: (v: boolean) => void, a: string, b: string) => (
    <div className="segm" role="group" aria-label={nom}>
      <button aria-pressed={v} onClick={() => change(true)}>{a}</button>
      <button aria-pressed={!v} onClick={() => change(false)}>{b}</button>
    </div>
  )
  const avant = avantConversion()

  const onImport = async (f?: File) => {
    if (!f) return
    try {
      const data = await importFile(f)
      if (confirm('Remplacer toutes les données de l\'app par celles du fichier ?')) { replace(data); setMsg('Sauvegarde restaurée.') }
    } catch { setMsg('Ce fichier n\'est pas une sauvegarde de l\'app.') }
  }

  return (
    <div className="wrap full">
      <button className="back" onClick={() => back()}>{Icon.left}Retour</button>
      <h1>Réglages</h1>

      <h2>Ton profil</h2>
      <a className="btn ghost" href="#/depart">Refaire les 5 questions</a>
      <div className="col">
        <span style={{ fontWeight: 600 }}>Cours en club</span>
        {oui('Cours en club', s.club, v => set({ club: v }), 'Oui', 'Non')}
        {s.club && <>
          <span style={{ fontWeight: 600 }}>Tes jours de club <span className="mute" style={{ fontWeight: 400 }}>(facultatif)</span></span>
          <Jours value={s.clubDays} onChange={v => set({ clubDays: v })} />
          <span className="xs mute">Sert seulement à éviter le renfo des jambes la veille du club.</span>
        </>}
      </div>
      <div className="col">
        <span style={{ fontWeight: 600 }}>Durée par défaut</span>
        <div className="grid3">{([20, 30, 45] as const).map(n => <button key={n} className="seg" aria-pressed={s.minutes === n} onClick={() => set({ minutes: n })}>{n} min</button>)}</div>
      </div>

      <h2>Pendant la séance</h2>
      <div className="grid2">
        <button className="seg" aria-pressed={s.voice} onClick={() => set({ voice: !s.voice })}>Voix {s.voice ? 'activée' : 'coupée'}</button>
        <button className="seg" aria-pressed={s.snd} onClick={() => set({ snd: !s.snd })}>Sons {s.snd ? 'activés' : 'coupés'}</button>
      </div>

      <div className="col">
        <span style={{ fontWeight: 600 }}>Vibrations</span>
        <div className="segm petit" role="group" aria-label="Vibrations">
          {([['tout', 'Partout'], ['seance', 'En séance'], ['non', 'Aucune']] as const).map(([k, nom]) => <button key={k} aria-pressed={s.vib === k} onClick={() => { set({ vib: k }); regleVib(k); if (k === 'tout') touche(); if (k === 'seance') vibre() }}>{nom}</button>)}
        </div>
        <span className="xs mute">{{ tout: 'Légère quand tu touches un bouton, nette à chaque début, changement de mouvement et fin.', seance: "Nette à chaque début, changement de mouvement et fin : tu le sens sans regarder l'écran.", non: "L'app ne vibre jamais." }[s.vib]}</span>
      </div>

      <div className="col">
        <span style={{ fontWeight: 600 }}>Annonces pendant le shadow</span>
        <Rythme />
        <span className="xs mute">L'app annonce ce que fait ton adversaire ou le coup à lancer. Tu réagis.</span>
      </div>

      {rappelsPossibles && <>
        <h2>Rappels</h2>
        <ReglageRappels club={s.club} />
      </>}

      <h2>Échauffement et renfo</h2>
      <div className="col">
        <span style={{ fontWeight: 600 }}>Corde à sauter</span>
        <ChoixCorde />
      </div>
      <div className="col">
        <span style={{ fontWeight: 600 }}>Haltères</span>
        {oui('Haltères', s.halteres, v => set({ halteres: v }), 'Avec haltères', 'Sans haltères')}
      </div>
      <div className="col">
        <span style={{ fontWeight: 600 }}>Intensité</span>
        {oui('Intensité', s.doux, v => set({ doux: v }), 'Légère', 'Normale')}
        <span className="xs mute">Légère : pas de burpees, planches courtes, un seul tour de renfo. Passe à « Normale » quand tu finis tes séances sans être épuisé.</span>
      </div>
      <div className="col">
        <span style={{ fontWeight: 600 }}>Gênes physiques</span>
        <div className="row wrapf" style={{ gap: 8 }}>
          {GENES.map(([g, nom]) => <button key={g} className="pick" aria-pressed={s.genes.includes(g)} onClick={() => set(avecGenes(bascule(s.genes, g), s))}>{nom}</button>)}
        </div>
        <span className="xs mute">Les exercices à risque sont remplacés. Une douleur qui dure se montre à un médecin ou à un kiné.</span>
      </div>
      <div className="col">
        <span style={{ fontWeight: 600 }}>Tes pompes</span>
        <ChoixPompes />
      </div>

      <h2>Carnet de Nico</h2>
      <div className="col">
        <span style={{ fontWeight: 600 }}>C'est mon carnet</span>
        {oui("C'est mon carnet", s.carnet, v => set({ carnet: v, ...(v ? { club: true } : {}) }), 'Oui', 'Non')}
        <span className="xs mute">Réservé à Nico : affiche les cours qu'il raconte à Claude et suit les corrections de son coach. Si ce n'est pas toi, laisse « Non ».</span>
      </div>

      <h2>Tes données</h2>
      <div className="card small ink2">
        {natif ? "Tout reste dans l'app, sur ce téléphone. La désinstaller efface tout : exporte une sauvegarde avant." : <>Tout reste sur ce téléphone. {persisted ? 'Le navigateur garde tes données de façon durable.' : 'Installe l\'app sur l\'écran d\'accueil pour que le navigateur ne les efface pas.'}</>}
        {!natif && !persisted && <div><button className="link" onClick={async () => setPersisted(await askPersist())}>Demander un stockage durable</button></div>}
      </div>
      <button className="btn ghost" onClick={() => exportFile(state)}>Exporter une sauvegarde</button>
      {avant && <button className="btn ghost" onClick={() => telecharge(avant, 'boxe-avant-mise-a-jour')}>Exporter les données d'avant la mise à jour</button>}
      <label className="btn ghost" style={{ cursor: 'pointer' }}>
        Restaurer une sauvegarde
        <input type="file" accept="application/json,.json" hidden onChange={e => onImport(e.target.files?.[0])} />
      </label>
      <p className="xs mute" style={{ margin: 0 }}>{natif ? "Tes vidéos filmées ne sont pas dans la sauvegarde : désinstaller l'app les efface." : 'Les vidéos de test ne sont pas dans la sauvegarde : elles restent dans le téléphone.'}</p>
      {msg && <div className="card tight small">{msg}</div>}
      <button className="btn ghost" style={{ color: 'var(--rose)' }} onClick={() => { if (confirm('Tout effacer ? Ta progression, ton journal et tes réglages seront perdus.')) { const d = defaultState(); replace({ ...d, settings: { ...d.settings, carnet: s.carnet } }); go('today') } }}>Tout réinitialiser</button>

      <h2>Version</h2>
      <div className="card tight row between small">
        <span className="mute">{natif ? `App ${natif.version()}, contenu du` : 'Version du'} {__BUILD__}</span>
        {!natif && <button className="link" style={{ minHeight: 36 }} onClick={async () => { const v = await checkUpdate(); if (v) applyUpdate(); else setMsg('Tu as déjà la dernière version.') }}>Vérifier</button>}
      </div>
      {natif && <p className="small ink2" style={{ margin: 0 }}>Cette app n'a pas accès à Internet. Pour la mettre à jour, installe le nouveau fichier APK par-dessus : tes données restent.</p>}

      {!natif && <><h2>Installer l'app</h2>
      <p className="small ink2" style={{ margin: 0 }}>Dans Chrome sur Android : menu ⋮ › <b>Ajouter à l'écran d'accueil</b> › Installer. L'app s'ouvre alors en plein écran et marche sans réseau.</p></>}
    </div>
  )
}
