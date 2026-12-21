import { GESTES, LEXIQUE, PALIERS } from '../data/gestes'
import { LEVELS, SEANCES } from '../data/seances'
import { levelProgress, nextSeance } from '../logic/coach'
import { today } from '../logic/dates'
import { useStore } from '../store'
import { Icon, TabBar } from '../ui/common'

export default function Parcours() {
  const { state } = useStore()
  const t = today()
  const l1 = LEVELS[0]
  const n = levelProgress(state, l1.gestes)
  const next = nextSeance(state)

  const chip = (g: string) => {
    const p = state.gestes[g]
    const due = p?.status === 'acquired' && p.nextReview && p.nextReview <= t
    const [cls, sym] = due ? ['chip amber', '↻ '] : p?.status === 'acquired' ? ['chip green', '✓ '] : p?.status === 'learning' ? ['chip redsoft', '● '] : ['chip', '']
    return <a key={g} href={`#/geste/${g}`} className={cls} style={{ textDecoration: 'none' }}>{sym}{GESTES[g].n.replace(/^(Le|La) /, '').replace(/^./, c => c.toUpperCase())}</a>
  }

  return (
    <div className="wrap">
      <div>
        <div className="eyebrow">De débutant à bon niveau</div>
        <h1>Parcours</h1>
      </div>

      <div className="card hl col" style={{ gap: 10 }}>
        <div className="row" style={{ alignItems: 'baseline' }}>
          <span className="num" style={{ fontSize: 26, color: 'var(--redink)' }}>1</span>
          <span className="num" style={{ fontSize: 26 }}>{l1.name}</span>
          <span className="small mute" style={{ marginLeft: 'auto' }}>{n} / {l1.gestes.length} acquis</span>
        </div>
        <div className="row wrapf" style={{ gap: 6 }}>{l1.gestes.map(chip)}</div>
        <div className="xs mute">✓ acquis · ↻ rappel dû · ● en cours · gris : à venir. Touche un geste pour sa fiche.</div>
      </div>

      <h2 style={{ marginTop: 6 }}>Séances du niveau 1</h2>
      <div className="col" style={{ gap: 6 }}>
        {SEANCES.map(s => {
          const st = state.seances[s.id]
          const isNext = s.id === next.id && st !== 'ok'
          return (
            <a key={s.id} href={`#/apercu/${state.settings.minutes}/${t}/${s.id}`} className={'day' + (isNext ? ' today' : ' home')}>
              <span className="num" style={{ fontSize: 22, width: 26, color: st === 'ok' ? 'var(--green)' : 'var(--mute)' }}>{st === 'ok' ? '✓' : st === 'redo' ? '↻' : s.id}</span>
              <span className="grow">
                <span style={{ display: 'block', fontWeight: 600 }}>{s.sub}</span>
                <span className="small mute">{st === 'ok' ? 'Critère atteint · refaire quand tu veux' : st === 'redo' ? 'À refaire' : isNext ? 'Prochaine séance' : s.name}</span>
              </span>
              {Icon.chev}
            </a>
          )
        })}
      </div>

      <h2 style={{ marginTop: 6 }}>Niveaux suivants</h2>
      <div className="col" style={{ gap: 8 }}>
        {LEVELS.slice(1).map(l => (
          <details key={l.id} className="lvl" style={{ display: 'block', padding: 0 }}>
            <summary>
              <span className="n">{l.id}</span>
              <span className="grow"><span style={{ display: 'block' }}>{l.name}</span><span className="small mute" style={{ fontWeight: 400 }}>{l.sub}</span></span>
              <span className="mute">{Icon.lock}</span>
            </summary>
            <div className="dbody small ink2">
              <p>Débloqué après le test de sortie du niveau {l.id - 1}. Au programme :</p>
              <div className="row wrapf" style={{ gap: 6, marginTop: 6 }}>{l.upcoming.map(u => <span key={u} className="chip">{u}</span>)}</div>
            </div>
          </details>
        ))}
      </div>

      <h2 style={{ marginTop: 6 }}>Bibliothèque</h2>
      <div className="libgrid">
        {Object.entries(GESTES).map(([k, G]) => (
          <a key={k} href={`#/geste/${k}`} className="gcard"><h3>{G.n}</h3><p>{G.brief}</p></a>
        ))}
      </div>
      <details>
        <summary>Lexique : les mots du coach</summary>
        <div className="dbody"><dl className="glos">{LEXIQUE.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div>
      </details>
      <details>
        <summary>Les 6 paliers pour apprendre un geste</summary>
        <div className="dbody">{['comprendre', 'ralentir', 'repeter', 'bouger', 'varier', 'situation'].map(k => <p key={k}><b>{PALIERS[k][0]}.</b> {PALIERS[k][1]}</p>)}</div>
      </details>
      <TabBar cur="parcours" />
    </div>
  )
}
