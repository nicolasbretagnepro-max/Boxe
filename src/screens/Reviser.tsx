import { useEffect, useRef, useState, type ReactNode } from 'react'
import Anim, { hasAnim } from '../anim/Anim'
import { ANNONCES, RYTHMES, tire } from '../data/annonces'
import { GESTES, GRADED } from '../data/gestes'
import { etatGeste, FROID, noterGeste, REUSSI } from '../logic/coach'
import { addDays, finDate, today } from '../logic/dates'
import { annoncesRevision, dejaTravaille, gesteLevel, notionOf, reussis, UNITS } from '../logic/pratique'
import { attendMedecin, uid } from '../logic/state'
import { back, go, useStore } from '../store'
import Demo from '../ui/Demo'
import Douleur, { BoutonMal } from '../ui/Douleur'
import Medecin from '../ui/Medecin'
import { audio, beep, hush, say, wake } from '../ui/son'
import { fmt, Icon } from '../ui/common'

type Phase = 'froid' | 'revoir' | 'casse' | 'reparer' | 'melange' | 'date'
type Panne = 'coup' | 'pas' | 'garde'

/** Où le geste casse, et comment le réparer en une minute */
const PANNES: Record<Panne, { nom: string; aide: string; mot: string; dit: string }> = {
  coup: { nom: 'Le geste lui-même', aide: 'Il manque un détail, ou il va trop vite', mot: 'Au ralenti, stop, contrôle', dit: 'Fais le geste très lentement. Arrête-toi une seconde à la fin et contrôle.' },
  pas: { nom: 'Les pieds', aide: 'Équilibre perdu, pieds croisés ou trop proches', mot: 'Le geste, puis un pas', dit: 'Fais le geste, puis un petit pas. Vérifie l’écart de tes pieds à chaque fois.' },
  garde: { nom: 'Le retour en garde', aide: 'Les mains traînent ou reviennent trop bas', mot: 'Retour en garde, stop', dit: 'Après chaque geste, reviens en garde et arrête-toi une seconde.' },
}
const DUREE = 60

/** Réviser un geste en 4 minutes : à froid, revoir, réparer, mélanger, puis choisir la date suivante */
export default function Reviser({ k }: { k: string }) {
  const { state, update } = useStore()
  const day = today()
  const n = notionOf(k), g = GRADED.includes(k) ? k : n?.geste && GRADED.includes(n.geste) ? n.geste : null
  // un geste jamais travaillé se découvre : rien à vérifier à froid
  const [nouveau] = useState(() => !!g && gesteLevel(state.gestes, state.sessions, g) === 0)
  const [chaud] = useState(() => !!g && dejaTravaille(state, g, day))
  const [ph, setPh] = useState<Phase>(nouveau ? 'revoir' : 'froid')
  const [note, setNote] = useState<number | null>(null)
  const [panne, setPanne] = useState<Panne | null>(null)
  const [mal, setMal] = useState(false)
  const [debut] = useState(Date.now)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [ph])
  useEffect(() => { wake(true); return () => { wake(false); hush() } }, [])

  if (attendMedecin(state)) return <div className="wrap full"><a className="back" href="#/today">‹ Retour</a><Medecin /></div>
  if (!g) return <div className="wrap full"><h1>Geste introuvable</h1><a className="btn" href="#/biblio">Tous les gestes</a></div>

  const nom = n?.name ?? GESTES[g].n
  const suite: Phase[] = nouveau ? ['revoir', 'reparer', 'melange', 'date'] : ['froid', 'revoir', 'casse', 'reparer', 'melange', 'date']
  const barre = suite.filter(x => x !== 'casse')
  const rang = barre.indexOf(ph === 'casse' ? 'reparer' : ph)
  const apres = noterGeste(state.gestes[g], note ?? 0, !chaud, day)
  const tient = note !== null && note >= REUSSI
  const quitter = () => { hush(); back('today') }
  const enregistre = (jours: number | null) => {
    const worked = Math.max(1, Math.min(10, Math.round((Date.now() - debut) / 60000)))
    update(s => ({
      ...s,
      gestes: { ...s.gestes, [g]: note === null ? s.gestes[g] ?? { status: 'learning' } : { ...noterGeste(s.gestes[g], note, !chaud, day), nextReview: addDays(day, jours!) } },
      sessions: [...s.sessions, { id: uid(), date: day, seanceId: 0, mini: g, revision: true, minutes: worked, completed: true, reps: note === null ? {} : { [g]: [note, 5] }, marks: note === null ? undefined : [{ g, pk: 'rappel', n: note * 2, ...(chaud ? {} : { froid: true }) }] }],
    }))
    go('today')
  }

  const anim = n ? <Anim g={n.anim} compact /> : hasAnim(g) ? <Anim g={g} compact /> : null
  const top = <>
    <div className="row between s-top">
      <button className="s-quit" onClick={quitter}>{Icon.close}Quitter</button>
      <span style={{ fontWeight: 600 }}>{nouveau ? 'Découvrir' : 'Révision'}, {rang + 1} sur {barre.length}</span>
    </div>
    <div className="s-segs" aria-hidden="true">{barre.map((x, j) => <i key={x} className={j <= rang ? 'on' : ''} />)}</div>
  </>
  const sheet = mal && <Douleur onSuite={() => { setMal(false); setPh(ph === 'reparer' ? 'melange' : 'date') }} onStop={() => { hush(); go('today') }} onRetour={() => setMal(false)} />
  const effort = (cle: string, titre: string, mot: string, dit: string, annonces: string[] | null, fin: () => void) => (
    <div className="sess effort">
      {top}
      <Minute key={cle} g={g} titre={titre} mot={mot} dit={dit} annonces={annonces} pause={mal} onMal={() => { hush(); setMal(true) }} onFin={fin}>{annonces ? null : <Demo g={n?.geste === g ? n.key : g} lent={panne === 'coup' || nouveau}>{anim}</Demo>}</Minute>
      {sheet}
    </div>
  )

  if (ph === 'froid') return (
    <div className="sess">
      {top}
      <div className="s-mid" style={{ gap: 14 }}>
        <div className="ink2" style={{ fontWeight: 600 }}>{chaud ? 'Encore 5 essais' : 'À froid, sans démonstration'}</div>
        <h1 className="rev-geste">{nom}</h1>
        <p className="ink2" style={{ margin: 0 }}>Fais <b style={{ color: 'var(--ink)' }}>5 essais</b>, sans forcer. C'est réussi si : {UNITS[g][1]}</p>
      </div>
      <div className="col" style={{ gap: 10 }}>
        <b style={{ textAlign: 'center' }}>Combien de réussis sur 5 ?</b>
        <div className="nt" role="group" aria-label="Essais réussis sur 5">
          {[0, 1, 2, 3, 4, 5].map(x => <button key={x} className="num" aria-label={`${x} sur 5`} onClick={() => { audio(); setNote(x); setPh('revoir') }}>{x}</button>)}
        </div>
        {chaud && <div className="small ink2" style={{ textAlign: 'center' }}>Tu l'as déjà travaillé aujourd'hui : cette note ne compte pas comme un essai à froid.</div>}
      </div>
    </div>
  )
  if (ph === 'revoir') return (
    <div className="sess">
      {top}
      <div className="s-demo"><Demo g={n?.geste === g ? n.key : g}>{anim}</Demo></div>
      <div className="col" style={{ gap: 6 }}>
        <div className="ink2" style={{ fontWeight: 600 }}>{note === null ? 'Regarde le geste' : `${note} sur 5. ${tient ? 'Il tient. Regarde et compare' : 'Regarde et compare'}`}</div>
        <h1 style={{ fontSize: 44, lineHeight: 1 }}>{nom}</h1>
      </div>
      <ol className="s-keys">{(n?.keys ?? GESTES[g].how).slice(0, 3).map(x => <li key={x}><span>{x}</span></li>)}</ol>
      <div className="grow" />
      <div className="s-go"><button className="btn big" onClick={() => { audio(); if (nouveau) { setPanne('coup'); setPh('reparer') } else setPh('casse') }}>{nouveau ? 'Essayer au ralenti' : 'J’ai comparé'}</button></div>
    </div>
  )
  if (ph === 'casse') return (
    <div className="sess">
      {top}
      <div className="s-mid" style={{ gap: 14 }}>
        <h1 className="s-q">Où est-ce que ça casse ?</h1>
        <p className="ink2" style={{ margin: 0 }}>On répare un seul point, pendant 1 minute.</p>
        <div className="col" style={{ gap: 10 }}>
          {(Object.keys(PANNES) as Panne[]).map(x => <button key={x} className="choix" onClick={() => { audio(); setPanne(x); setPh('reparer') }}><span className="grow">{PANNES[x].nom}<small>{PANNES[x].aide}</small></span>{Icon.right}</button>)}
        </div>
      </div>
      <button className="btn ghost big" onClick={() => { audio(); setPh('melange') }}>Nulle part, je continue</button>
    </div>
  )
  if (ph === 'reparer') {
    const p = PANNES[panne ?? 'coup']
    return effort('reparer', nouveau ? 'Au ralenti' : `Réparer : ${p.nom.toLowerCase()}`, p.mot, p.dit, null, () => setPh('melange'))
  }
  if (ph === 'melange') return effort('melange', 'Mélanger', 'Réagis à la voix', 'Réagis à mes annonces, puis reviens en garde.', annoncesRevision(state, g), () => setPh('date'))

  // la date suivante
  const calcule = apres.nextReview ? Math.max(1, Math.round((Date.parse(apres.nextReview) - Date.parse(day)) / 864e5)) : 3
  const dates = tient ? [...new Set([3, 7, 14, calcule])].sort((a, b) => a - b).slice(-3) : [1, 3, 7]
  return (
    <div className="sess">
      {top}
      <div className="s-mid" style={{ gap: 14 }}>
        <h1 style={{ fontSize: 48, lineHeight: 1 }}>{note === null ? 'Geste découvert' : 'On le revoit quand ?'}</h1>
        <p className="ink2" style={{ margin: 0, fontSize: 17 }}>
          {note === null ? 'Il apparaît maintenant dans tes gestes à travailler. Rien d’autre à faire.'
            : <><b style={{ color: 'var(--ink)' }}>{note} {note > 1 ? reussis(g) : 'réussi'} sur 5. </b>{!tient ? 'Le revoir vite est le plus efficace.' : chaud ? 'Déjà travaillé aujourd’hui : on vérifiera à froid un autre jour.' : etatGeste(apres) === 3 ? 'Il tient à froid.' : `Réussi à froid ${apres.froid?.length ?? 0} fois sur ${FROID}. Encore une fois, un autre jour, et il tient à froid.`}</>}
        </p>
        {note === null ? null : <div className="col" style={{ gap: 10, width: '100%' }}>
          {dates.map(j => <button key={j} className="choix" onClick={() => enregistre(j)}><span className="grow">{j === 1 ? 'Demain' : `Dans ${j} jours`}<small>{finDate(addDays(day, j))}{j === calcule || (!dates.includes(calcule) && j === dates[0]) ? ', conseillé' : ''}</small></span>{Icon.right}</button>)}
        </div>}
      </div>
      {note === null ? <button className="btn big" onClick={() => enregistre(null)}>Enregistrer et terminer</button> : <p className="small mute" style={{ margin: 0, textAlign: 'center' }}>Choisir une date enregistre ta révision. Tu peux le revoir plus tôt si tu veux.</p>}
    </div>
  )
}

/** Une minute de travail : chrono, consigne courte, voix */
function Minute({ g, titre, mot, dit, annonces, pause, onMal, onFin, children }: { g: string; titre: string; mot: string; dit: string; annonces: string[] | null; pause: boolean; onMal: () => void; onFin: () => void; children: ReactNode }) {
  const { state } = useStore()
  const { voice, snd, calls } = state.settings
  const T = useRef({ left: DUREE, call: null as string | null, at: DUREE - 6, lb: -1 })
  const [, tick] = useState(0)
  const [stop, setStop] = useState(false)
  const arret = stop || pause
  const fin = useRef(onFin); fin.current = onFin
  useEffect(() => { beep(snd, 880, 0.5); say(voice, dit) /* une seule fois, au départ */ }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (arret) { hush(); return }
    const t = T.current, fini = performance.now() + t.left * 1000
    // voix coupée dans les réglages du shadow : ici, les annonces sont l'exercice
    const gap = RYTHMES[calls === 'non' ? 'lent' : calls].s
    const id = setInterval(() => {
      t.left = (fini - performance.now()) / 1000
      if (annonces?.length && t.left <= t.at && t.left > 4) {
        t.call = tire(annonces, t.call)
        const a = ANNONCES[t.call]
        if (voice) say(true, a.dit ?? a.mot); else beep(snd, 740, 0.12)
        t.at = t.left - gap * (0.8 + Math.random() * 0.4)
      }
      const s = Math.ceil(t.left)
      if (s <= 3 && s > 0 && s !== t.lb) { t.lb = s; beep(snd, 1000, 0.08) }
      if (t.left <= 0) { clearInterval(id); beep(snd, 520, 0.15, 2); fin.current() } else tick(x => x + 1)
    }, 200)
    return () => clearInterval(id)
  }, [arret]) // eslint-disable-line react-hooks/exhaustive-deps
  const t = T.current, call = t.call ? ANNONCES[t.call] : null
  return <>
    {children}
    <div className={children ? 's-geste' : 's-mid s-geste'}>
      <h1 className="s-titre">{titre}</h1>
      <div className="num s-time" role="timer">{fmt(t.left)}</div>
      {call ? <><div className="num s-call">{call.mot}</div><div className="ink2">{call.aide}</div></> : <div className="num s-mot">{mot}</div>}
      {annonces && <div className="s-sous">{GESTES[g].n}, mélangé à d'autres gestes</div>}
    </div>
    <div className="s-ctl">
      <BoutonMal onClick={onMal} />
      <button className="s-pause" aria-label={stop ? 'Reprendre' : 'Mettre en pause'} onClick={() => { audio(); setStop(!stop) }}>{stop ? Icon.play : Icon.pause}</button>
      <button className="s-side" aria-label="Passer à la suite" onClick={() => { audio(); hush(); onFin() }}>{Icon.right}</button>
    </div>
  </>
}
