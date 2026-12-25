import { useState, type ReactNode } from 'react'
import { today } from '../logic/dates'
import { sessionFor } from '../logic/plan'
import { notionOf } from '../logic/pratique'
import { natif } from '../natif'
import { importFile } from '../logic/storage'
import { attendMedecin, type Niveau, type Settings } from '../logic/state'
import { go, useStore } from '../store'
import { Icon } from '../ui/common'
import { DUREES } from '../ui/Duree'
import { avecGenes, bascule, GENES, Jours } from '../ui/Profil'
import { Picture } from './Biblio'

const NIVEAUX: [Niveau, string, string][] = [
  ['jamais', 'Jamais', 'On part des pas et du jab, avec un physique léger'],
  ['mois', 'Quelques mois', 'On reprend tes bases'],
  ['an', '1 an ou plus', 'Tu passes les séances que tu maîtrises déjà'],
  ['reprise', 'Je reprends après une pause', 'On reprend tes bases, avec un physique léger'],
]
const QUESTIONS: [string, string][] = [
  ['Tu as déjà boxé ?', 'Pour régler ton point de départ.'],
  ['Tu prends des cours en club ?', 'Pour noter les conseils de ton coach et alléger la veille des cours.'],
  ["Qu'as-tu à la maison ?", 'Pour ne te proposer que des exercices faisables.'],
  ['Combien de temps par séance ?', 'Tu pourras changer avant chaque séance.'],
  ['As-tu une gêne physique ?', 'Pour remplacer les exercices à risque.'],
]
const FIN = QUESTIONS.length

/** Première ouverture : 5 questions, toutes facultatives. Modifiable ensuite dans les réglages. */
export default function Depart() {
  const { state, update, replace } = useStore()
  const [msg, setMsg] = useState('')
  const premier = !state.settings.depart
  const [k, setK] = useState(0)
  /** réponses choisies pendant ce passage : une question passée garde le réglage d'avant */
  const [r, setR] = useState<Partial<Settings>>({})
  const s = { ...state.settings, ...r }
  const repond = (p: Partial<Settings>) => setR(x => ({ ...x, ...p }))
  const suite = () => { setK(k + 1); window.scrollTo(0, 0) }
  const choisit = (p: Partial<Settings>) => { repond(p); suite() }
  /** à une question à choix multiples, « rien » n'est marqué que s'il a été choisi */
  const dit = (c: keyof Settings) => !premier || r[c] !== undefined

  // les réponses comptent dès le résumé : la séance affichée est la vraie
  const futur = { ...state, settings: { ...s, ...(r.niveau && { doux: r.niveau === 'jamais' || r.niveau === 'reprise' }), ...(premier && r.niveau && { pompes: ['jamais', 'reprise'].includes(r.niveau) ? 0 : 1 }) } }
  const enregistre = (vers: 'today' | 'play') => {
    update(x => ({
      ...x, settings: { ...x.settings, ...futur.settings, depart: true },
      ...(vers === 'play' ? { pos: { seanceId: plan.seance.id, step: 0, minutes: plan.minutes, date: today(), worked: 0 } } : {}),
    }))
    go(vers)
  }
  const plan = sessionFor(futur, today())
  const restaure = async (f?: File) => {
    if (!f) return
    try { replace(await importFile(f)); go('today') } catch { setMsg("Ce fichier n'est pas une sauvegarde de l'app.") }
  }

  // cœur ou malaise : l'accueil affiche l'avis médical à la place de la séance
  const passe = () => (k === FIN - 1 && attendMedecin(futur) ? enregistre('today') : suite())

  const choix = (nom: string, on: boolean, clic: () => void, aide?: string) => (
    <button key={nom} className="choix" aria-pressed={on} onClick={clic}><span className="grow">{nom}{aide && <small>{aide}</small>}</span>{on && Icon.check}</button>
  )

  if (k === FIN) {
    const f = futur.settings, pic = plan.seance.focus.map(notionOf).find(Boolean)
    const mat = [f.corde && 'ta corde', f.halteres && 'tes haltères'].filter(Boolean)
    const gene = GENES.filter(([g]) => f.genes.includes(g)).map(([g, n]) => (g === 'coeur' ? 'cœur' : n.toLowerCase()))
    const points = [
      f.doux ? 'Le physique reste léger au début.' : 'Le physique est au niveau normal.',
      f.club && (f.clubDays.length ? 'La veille de tes cours, tes jambes se reposent.' : 'Tu pourras noter les conseils de ton coach.'),
      mat.length ? `Avec ${mat.join(' et ')}.` : 'Sans corde ni haltères.',
      gene.length > 0 && `Exercices adaptés : ${gene.join(', ')}.`,
      (f.niveau === 'an' || f.niveau === 'mois') && 'Une séance que tu maîtrises déjà ? Ouvre-la, puis touche « passer ».',
    ].filter((x): x is string => !!x)
    return (
      <div className="wrap full">
        <button className="back" onClick={() => setK(FIN - 1)}>{Icon.left}Retour</button>
        <h1>{premier ? 'Ta première séance est prête' : 'Ta prochaine séance est prête'}</h1>
        <section className="hero">
          {pic && <Picture n={pic} cls="" anime />}
          <div className="hero-txt">
            <div><b>{plan.seance.name}, {f.minutes} min</b><h2>{plan.seance.sub}</h2></div>
            {premier ? <button className="btn big" onClick={() => enregistre('play')}>{Icon.play}Commencer</button> : <button className="btn big" onClick={() => enregistre('today')}>Enregistrer</button>}
          </div>
        </section>
        <ul className="etapes">{points.map(x => <li key={x} className="on"><i aria-hidden="true">✓</i><span>{x}</span></li>)}</ul>
        {premier && <button className="btn ghost" onClick={() => enregistre('today')}>Voir l'accueil d'abord</button>}
        <p className="small mute" style={{ margin: 0 }}>Les démonstrations montrent un droitier : pied gauche devant. Tes réponses se changent dans les réglages.</p>
      </div>
    )
  }

  const corps: ReactNode[] = [
    NIVEAUX.map(([v, nom, aide]) => choix(nom, s.niveau === v, () => choisit({ niveau: v }), aide)),
    <>
      {choix('Oui', dit('club') && s.club, () => repond({ club: true }))}
      {s.club && <div className="col"><b>Quels jours ? <span className="mute" style={{ fontWeight: 400 }}>Facultatif</span></b><Jours value={s.clubDays} onChange={v => repond({ clubDays: v })} /></div>}
      {choix('Non', dit('club') && !s.club, () => choisit({ club: false }), "L'app n'affichera rien sur le club")}
    </>,
    <>
      {choix('Corde à sauter', s.corde, () => repond({ corde: !s.corde, halteres: s.halteres }))}
      {choix('Haltères', s.halteres, () => repond({ halteres: !s.halteres, corde: s.corde }))}
      {choix('Rien du tout', dit('corde') && !s.corde && !s.halteres, () => choisit({ corde: false, halteres: false }))}
    </>,
    DUREES.map(([n, aide]) => choix(`${n} min`, dit('minutes') && s.minutes === n, () => choisit({ minutes: n }), aide)),
    <>
      {GENES.map(([g, nom]) => choix(nom, s.genes.includes(g), () => repond(avecGenes(bascule(s.genes, g), s))))}
      {choix('Rien de tout ça', dit('genes') && !s.genes.length, () => choisit(avecGenes([], s)))}
    </>,
  ]
  const continuer = (k === 1 && s.club) || (k === 2 && (s.corde || s.halteres)) || (k === 4 && s.genes.length > 0)

  return (
    <div className="wrap full" key={k}>
      <div className="row between">
        {k > 0 ? <button className="back" onClick={() => setK(k - 1)}>{Icon.left}Retour</button> : premier ? <b>Question 1 sur {FIN}</b> : <a className="back" href="#/reglages">{Icon.left}Retour</a>}
        {k > 0 && <b>Question {k + 1} sur {FIN}</b>}
        <button className="link" style={{ minHeight: 44 }} onClick={passe}>Passer</button>
      </div>
      <div className="s-segs" style={{ marginTop: -8 }} aria-hidden="true">{QUESTIONS.map((x, j) => <i key={x[0]} className={j <= k ? 'on' : ''} />)}</div>
      <div><h1>{QUESTIONS[k][0]}</h1><p className="ink2" style={{ margin: '6px 0 0' }}>{QUESTIONS[k][1]}</p></div>
      <div className="col" style={{ gap: 10 }}>{corps[k]}</div>
      {continuer && <button className="btn big" onClick={passe}>Continuer</button>}
      {k === 0 && premier && <button className="btn ghost" onClick={() => setK(FIN)}>Passer toutes les questions</button>}
      {/* app Android autonome : elle part de zéro, la progression du site s'y reprend avec une sauvegarde */}
      {k === 0 && premier && natif && <label className="btn ghost filebtn">
        Reprendre ma progression
        <input type="file" accept="application/json,.json" className="sr" onChange={e => { restaure(e.target.files?.[0]); e.target.value = '' }} />
      </label>}
      {k === 0 && premier && natif && <p className="xs mute" style={{ margin: 0 }} role="status">{msg || "Avec le fichier de sauvegarde exporté depuis l'ancienne app : Réglages › Exporter une sauvegarde."}</p>}
    </div>
  )
}
