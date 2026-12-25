import { useState } from 'react'
import { GESTES, GRADED } from '../data/gestes'
import { donnerAvis, etatGeste, levelDone, nextSeance, pratiques, suiteDe } from '../logic/coach'
import { finDate, fmtLong, today } from '../logic/dates'
import { sessionFor } from '../logic/plan'
import { notionOf } from '../logic/pratique'
import { bas } from '../logic/rdv'
import { uid, type AppState, type Avis, type Draft, type GesteProgress } from '../logic/state'
import { go, useStore } from '../store'
import Choix3 from '../ui/Choix3'
import { Icon } from '../ui/common'
import { vibre } from '../ui/son'

/** Ce que change ta réponse pour le geste, en une phrase */
const suiteGeste = (p: GesteProgress): string =>
  etatGeste(p) === 3 ? `Geste acquis. On le revoit le ${finDate(p.nextReview!)}` : etatGeste(p) === 2 ? `${p.froid?.length ? 'Une première fois acquis. On le confirme' : 'On le revoit'} le ${finDate(p.nextReview!)}` : 'Il te sera proposé en révision dès demain.'

/** Fin de séance : une seule question, facultative, sur le geste du jour */
export default function Fin() {
  const { state, update } = useStore()
  const pos = state.pos
  const [avis, setAvis] = useState<Avis | undefined>()
  if (!pos) {
    return <div className="wrap full"><h1>Pas de séance en cours</h1><a className="btn" href="#/today">Retour à l'accueil</a></div>
  }
  if (pos.arret) return <FinArret pos={pos} />
  if (pos.mini) return <FinMini pos={pos} />
  const { seance: q, steps } = sessionFor(state, pos.date, pos.minutes, pos.seanceId)
  const minutes = Math.max(1, Math.round(pos.worked / 60))
  // une séance reprise plus tard compte le jour où elle est finie
  const day = today(), g = q.focus[0], titre = q.intention ?? GESTES[g].n
  const mois = pratiques(state, day.slice(0, 7)) + 1

  const apres = (s: AppState): AppState => {
    const gestes = { ...s.gestes }
    // travaillé, sans avis donné : le geste apparaît dans tes gestes, rien n'est validé à ta place
    for (const x of q.focus) if (!gestes[x]) gestes[x] = { status: 'learning' }
    // une intention n'est pas un geste : la réponse décide seulement si on refait la séance
    if (avis && !q.intention) gestes[g] = donnerAvis(s.gestes[g], avis, day)
    const etape = steps.find(x => x.tag === 'priorite' && x.et)?.g
    return {
      ...s, gestes, pos: undefined,
      seances: { ...s.seances, [q.id]: suiteDe(s, q.id, avis) },
      sessions: [...s.sessions, { id: uid(), date: day, seanceId: q.id, minutes, completed: true, reps: {}, ...(avis ? { avis } : {}), ...(etape ? { etape } : {}) }],
    }
  }
  const futur = apres(state), suivante = nextSeance(futur)
  const annonce = levelDone(futur) ? '' : suivante.id === q.id ? 'La prochaine fois, on te conseille de refaire cette séance.' : `La prochaine fois : ${bas(suivante.sub)}.`

  return (
    <div className="wrap full">
      <button className="s-quit" onClick={() => go('play')}>{Icon.left}Retour à la séance</button>
      <div className="bravo">
        <svg viewBox="0 0 64 64" aria-hidden="true"><circle className="rond" cx="32" cy="32" r="27" transform="rotate(-90 32 32)" /><path className="coche" d="M20 33l9 9 16-19" /></svg>
        <div>
          <h1>Séance terminée</h1>
          <div className="eyebrow" style={{ marginTop: 4 }}>{fmtLong(pos.date)}, {bas(q.name)}</div>
        </div>
      </div>
      <div className="chiffres">
        <div><span className="num">{minutes}</span>min de travail</div>
        <div><span className="num">{mois}</span>pratique{mois > 1 ? 's' : ''} ce mois-ci</div>
      </div>

      <section className="col" style={{ gap: 12 }}>
        <div>
          <h2 style={{ margin: 0 }}>{titre} : tu en es où ?</h2>
          <p className="ink2" style={{ margin: '4px 0 0' }}>Acquis, c’est quand {q.goal}</p>
        </div>
        <Choix3 nom={titre} avis={avis} onChange={setAvis} />
        <div className="small ink2" role="status">{avis ? `${q.intention ? 'C’est noté.' : suiteGeste(futur.gestes[g])} ${annonce}` : `Facultatif. ${annonce}`}</div>
      </section>

      <button className="btn big" onClick={() => { vibre(); update(apres); go('today') }}>Enregistrer et terminer</button>
      <button className="btn ghost" onClick={() => go('today')}>Finir plus tard</button>
      <div className="links"><a href="#/filmer"><span className="grow">Me filmer une minute<span className="small mute" style={{ display: 'block', fontWeight: 400 }}>Facultatif, si tu as un peu de temps</span></span>{Icon.right}</a></div>
    </div>
  )
}

/** Séance arrêtée à cause d'une douleur : on enregistre ce qui est fait, sans demander un essai de plus */
function FinArret({ pos }: { pos: Draft }) {
  const { update } = useStore()
  const minutes = Math.max(1, Math.round(pos.worked / 60)), day = today()
  const finish = (vers: 'today' | 'reglages') => {
    update((s): AppState => ({
      ...s, pos: pos.after,
      sessions: [...s.sessions, { id: uid(), date: day, seanceId: pos.seanceId, ...(pos.mini ? { mini: pos.mini } : {}), minutes, completed: true, arret: true, reps: {} }],
    }))
    go(vers)
  }
  return (
    <div className="sess">
      <button className="s-quit" onClick={() => { update(s => (s.pos ? { ...s, pos: { ...s.pos, arret: undefined } } : s)); go('play') }}>{Icon.left}Retour à la séance</button>
      <div className="s-mid" style={{ gap: 14 }}>
        <h1 style={{ fontSize: 52, lineHeight: 1 }}>Séance arrêtée</h1>
        <p className="ink2" style={{ margin: 0, fontSize: 18 }}>Tu as bien fait. Repose la zone, et ne reprends que quand la douleur est passée. Si elle dure plus de quelques jours, montre-la à un médecin ou à un kiné.</p>
        <div className="card alerte"><b>Douleur à la poitrine ou malaise ?</b><br />Appelle le 15 ou le 112.</div>
      </div>
      <button className="btn big" onClick={() => finish('today')}>Enregistrer et terminer</button>
      <button className="btn ghost big" onClick={() => finish('reglages')}>Signaler une gêne pour adapter les exercices</button>
    </div>
  )
}

/** Fin des 5 minutes : la même question, facultative */
function FinMini({ pos }: { pos: Draft }) {
  const { update, state } = useStore()
  const [avis, setAvis] = useState<Avis | undefined>()
  const n = notionOf(pos.mini!)
  const g = n?.geste && GRADED.includes(n.geste) ? n.geste : null
  const day = today()
  const finish = () => {
    update((s): AppState => {
      const gestes = { ...s.gestes }
      if (g && avis) gestes[g] = donnerAvis(gestes[g], avis, day)
      else if (g && !gestes[g]) gestes[g] = { status: 'learning' }
      return {
        ...s, gestes, pos: pos.after,
        sessions: [...s.sessions, { id: uid(), date: day, seanceId: 0, mini: pos.mini, minutes: Math.max(1, Math.round(pos.worked / 60)), completed: true, reps: {}, ...(avis ? { avis } : {}) }],
      }
    })
    go('today')
  }
  return (
    <div className="sess">
      <button className="s-quit" onClick={() => go('play')}>{Icon.left}Retour</button>
      <div className="s-mid" style={{ gap: 14 }}>
        <h1 style={{ fontSize: g ? 44 : 60, lineHeight: 1 }}>{pos.libre ? 'Séance libre' : g ? `${GESTES[g].n} : tu en es où ?` : n?.name}</h1>
        <p className="ink2" style={{ fontSize: 17, margin: 0 }}>{pos.libre ? `${pos.libre.rounds} round${pos.libre.rounds > 1 ? 's' : ''} à l’annonce. C’est noté dans ton carnet.` : g ? 'Tes 5 minutes sont faites. Question facultative.' : 'Tes 5 minutes sont faites. C’est noté dans ton carnet.'}</p>
        {g && <Choix3 nom={GESTES[g].n} avis={avis} onChange={setAvis} />}
        {g && avis && <div className="small ink2" role="status">{suiteGeste(donnerAvis(state.gestes[g], avis, day))}</div>}
        {pos.after && <p className="ink2" style={{ margin: 0 }}>Ta séance en cours t'attend sur l'accueil.</p>}
      </div>
      <button className="btn big" onClick={finish}>Enregistrer et terminer</button>
    </div>
  )
}
