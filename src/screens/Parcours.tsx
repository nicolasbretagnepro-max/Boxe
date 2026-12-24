import { GESTES } from '../data/gestes'
import { ALL_SEANCES, LEVELS, niveauDe } from '../data/seances'
import type { Level } from '../data/types'
import { isDue, levelDone, nextSeance, passee, pratiques } from '../logic/coach'
import { today } from '../logic/dates'
import { gesteLevel, notionOf } from '../logic/pratique'
import { useStore } from '../store'
import Etat from '../ui/Etat'
import { Icon, TabBar } from '../ui/common'
import { Picture } from './Biblio'

/** Progrès : les pratiques du mois et les 6 niveaux, tous ouverts */
export default function Parcours() {
  const { state } = useStore()
  const t = today(), next = nextSeance(state)
  const now = levelDone(state) ? 5 : niveauDe(next.id).id
  const n = pratiques(state, t.slice(0, 7))
  const niv = (g: string) => gesteLevel(state.gestes, state.sessions, g)

  const resume = (l: Level) => {
    if (!l.gestes.length) return l.sub
    const ok = l.gestes.filter(g => niv(g) >= 2).length
    return ok ? `${ok} geste${ok > 1 ? 's' : ''} sur ${l.gestes.length} ${ok > 1 ? 'tiennent' : 'tient'}` : l.sub
  }

  return (
    <div className="wrap">
      <h1 className="h-big">Progrès</h1>
      <a className="li" href="#/carnet">
        <span className="num" style={{ fontSize: 44, width: 48, textAlign: 'center' }}>{n}</span>
        <span className="grow"><b>pratique{n > 1 ? 's' : ''} ce mois-ci</b><span className="ink2">Ouvrir le carnet</span></span>
        {Icon.right}
      </a>
      <p className="ink2" style={{ margin: 0 }}>Tous les niveaux sont ouverts. Le niveau entouré est celui conseillé pour la suite.</p>

      {LEVELS.map(l => (
        <details key={l.id} className={'lvl' + (l.id === now ? ' now' : '')} open={l.id === now}>
          <summary>
            <span className="num">{l.id}</span>
            <span className="grow"><b style={{ display: 'block', fontSize: 18 }}>{l.name}</b><span className="ink2" style={{ fontWeight: 400, fontSize: 15 }}>{resume(l)}{l.id === now && <span className="sr">, niveau conseillé</span>}</span></span>
          </summary>
          <div className="dbody">
            {l.seances.length > 0 && <div className="path">
              {l.seances.map((id, k) => {
                const s = ALL_SEANCES.find(x => x.id === id)!, st = state.seances[id], isNext = id === next.id && !levelDone(state)
                const fait = s.bonus && state.sessions.some(x => x.completed && x.seanceId === id)
                const what = [st === 'ok' ? 'critère atteint' : st === 'redo' ? 'à refaire' : st === 'skip' ? 'passée' : fait ? 'déjà faite' : '', isNext ? 'prochaine séance' : ''].filter(Boolean).join(', ')
                return (
                  <a key={id} href={`#/apercu/${state.settings.minutes}/${t}/${id}`} aria-label={`Séance ${k + 1}, ${s.sub}${what ? ` : ${what}` : ''}`}
                    className={[passee(state, id) || fait ? 'ok' : st === 'redo' ? 'redo' : '', isNext ? 'next' : ''].join(' ')}>
                    <span className="num">{st === 'ok' || (fait && st !== 'redo') ? Icon.check : st === 'skip' ? Icon.right : k + 1}</span>{s.short}
                  </a>
                )
              })}
            </div>}
            {l.gestes.length > 0 && <div>
              {l.gestes.map(g => (
                <a key={g} href={`#/geste/${g}`} className="grow4">
                  <Picture n={notionOf(g)!} cls="mini" />
                  <span className="grow"><b>{GESTES[g].n}</b><Etat g={g} suite={isDue(state.gestes[g], t) ? ', à revoir' : ''} /></span>
                  <span className="mute">{Icon.chev}</span>
                </a>
              ))}
            </div>}
            {!l.gestes.length && <>
              <p className="ink2" style={{ margin: 0 }}>Seul, fais 3 rounds avec une intention par round : mesurer au jab, entrer et sortir, puis répondre. La technique passe au second plan.</p>
              <div className="links">
                <a href="#/libre"><span className="grow">Séance libre avec tes coups</span>{Icon.right}</a>
                {state.settings.club && <a href="#/sparring"><span className="grow">Préparer un sparring</span>{Icon.right}</a>}
              </div>
            </>}
            <div className="small"><b>{l.id < 6 ? 'Prêt pour la suite quand :' : 'Validation :'}</b> <span className="ink2">{l.passage}</span></div>
          </div>
        </details>
      ))}
      <details>
        <summary>Que veulent dire les états ?</summary>
        <div className="dbody ink2"><p><b>À travailler</b> : le geste est vu, il n'est pas encore stable.</p><p><b>Tient en séance</b> : 4 essais réussis sur 5.</p><p><b>Tient à froid</b> : 4 sur 5 en début de séance ou en révision, sans démonstration, à 2 dates différentes.</p></div>
      </details>
      <TabBar cur="parcours" />
    </div>
  )
}
