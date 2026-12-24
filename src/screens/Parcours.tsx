import { GESTES } from '../data/gestes'
import { NOTIONS } from '../data/notions'
import { BONUS, LEVELS, SEANCES } from '../data/seances'
import { isDue, nextSeance, passee } from '../logic/coach'
import { today } from '../logic/dates'
import { ETAPES, gesteLevel, notionOf, PAS_COMMENCE } from '../logic/pratique'
import { debutant } from '../logic/state'
import { useStore } from '../store'
import { Icon, TabBar } from '../ui/common'
import { Picture } from './Biblio'

export default function Parcours() {
  const { state } = useStore()
  const t = today()
  const l1 = LEVELS[0]
  const next = nextSeance(state)
  const done = l1.gestes.filter(g => gesteLevel(state.gestes, state.sessions, g) === ETAPES.length).length

  return (
    <div className="wrap">
      <div className="row between" style={{ alignItems: 'baseline' }}>
        <h1 className="h-big">Parcours</h1>
        <span className="ink2" style={{ fontWeight: 600 }}>Tenus à froid : {done} sur {l1.gestes.length}</span>
      </div>

      <div className="path">
        {SEANCES.map(s => {
          const st = state.seances[s.id], isNext = s.id === next.id
          const what = [st === 'ok' ? 'critère atteint' : st === 'redo' ? 'à refaire' : st === 'skip' ? 'passée' : '', isNext ? 'prochaine séance' : ''].filter(Boolean).join(', ')
          return (
            <a key={s.id} href={`#/apercu/${state.settings.minutes}/${t}/${s.id}`} aria-label={`${s.name}, ${s.sub}${what ? ` : ${what}` : ''}`}
              className={[passee(state, s.id) ? 'ok' : st === 'redo' ? 'redo' : '', isNext ? 'next' : ''].join(' ')}>
              <span className="num">{st === 'ok' ? Icon.check : st === 'skip' ? Icon.right : s.id}</span>{s.short}
            </a>
          )
        })}
      </div>

      <div className="card">
        <h2 style={{ fontSize: 28 }}>Tes gestes</h2>
        <p className="small ink2" style={{ margin: '6px 0 6px' }}><b>Tient en séance</b> : 4 réussis sur 5. <b>Tient à froid</b> : 4 sur 5 en début de séance, sans démonstration, à 2 dates différentes.</p>
        {l1.gestes.map(g => {
          const v = gesteLevel(state.gestes, state.sessions, g), due = isDue(state.gestes[g], t)
          return (
            <a key={g} href={`#/geste/${g}`} className="grow4">
              <Picture n={notionOf(g)!} cls="mini" />
              <span className="grow"><b>{GESTES[g].n}</b><span className="small" style={{ color: due ? 'var(--amberink)' : 'var(--mute)', display: 'block' }}>{v ? ETAPES[v - 1] : PAS_COMMENCE}{due && ', rappel à faire'}</span></span>
              <span className="lv" role="img" aria-label={`étape ${v} sur ${ETAPES.length}`}>{ETAPES.map((e, j) => <i key={e} className={j < v ? 'on' : ''} />)}</span>
            </a>
          )
        })}
      </div>

      <h2>À la carte</h2>
      <div className="links">
        {BONUS.map(s => {
          const n = state.sessions.filter(x => x.completed && x.seanceId === s.id).length
          return <a key={s.id} href={`#/apercu/${state.settings.minutes}/${t}/${s.id}`}><span className="grow">{s.sub}<span className="small mute" style={{ display: 'block', fontWeight: 400 }}>{n ? `Faite ${n} fois, à refaire quand tu veux` : debutant(state) ? 'Avec des coups que tu verras dans le parcours' : 'Quand tu veux, sans changer ta progression'}</span></span>{Icon.right}</a>
        })}
      </div>

      <h2>Niveaux suivants</h2>
      <div className="col">
        {LEVELS.slice(1).map(l => (
          <details key={l.id}>
            <summary>
              <span className="num mute" style={{ fontSize: 26, width: 18 }}>{l.id}</span>
              <span className="grow"><span style={{ display: 'block' }}>{l.name}</span><span className="small mute" style={{ fontWeight: 400 }}>{l.sub}</span></span>
              <span className="small mute" style={{ fontWeight: 500 }}>Bientôt</span>
            </summary>
            <div className="dbody small ink2">
              <p>Les séances de ce niveau ne sont pas encore prêtes.{l.voir && ' Ses gestes se regardent déjà :'}</p>
              {l.voir?.map(k => NOTIONS.find(n => n.key === k)!).map(n => <a key={n.key} href={`#/geste/${n.key}`} className="grow4"><Picture n={n} cls="mini" /><b className="grow">{n.name}</b>{Icon.right}</a>)}
              {l.upcoming.length > 0 && <>
                <p style={{ marginTop: 10 }}>{l.voir ? 'Et aussi au programme :' : 'Au programme :'}</p>
                <div className="row wrapf" style={{ gap: 6, marginTop: 6 }}>{l.upcoming.map(u => <span key={u} className="chip">{u}</span>)}</div>
              </>}
            </div>
          </details>
        ))}
      </div>
      <TabBar cur="parcours" />
    </div>
  )
}
