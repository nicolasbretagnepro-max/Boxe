import { useState } from 'react'
import { moveHome, planWeek, type DayPlan } from '../logic/coach'
import { addDays, dayNum, dayShort, fmtDate, today, weekStart } from '../logic/dates'
import { useStore } from '../store'
import { Icon, TabBar } from '../ui/common'

const COLOR = { home: 'var(--red)', club: 'var(--amber)', run: 'var(--teal)', rest: 'transparent' }

export default function Planning() {
  const { state, update } = useStore()
  const t = today()
  const [off, setOff] = useState(0)
  const [moving, setMoving] = useState<string | null>(null)
  const ws = addDays(weekStart(t), off * 7)
  const week = planWeek(state, ws)
  const sp = state.sparring.date

  const setOv = (date: string, v: 'home' | 'none' | null) => update(s => {
    const o = { ...s.overrides }
    if (v === null) delete o[date]; else o[date] = v
    return { ...s, overrides: o }
  })
  const moveTo = (to: string) => { if (moving) update(s => ({ ...s, overrides: moveHome(s.overrides, moving, to) })); setMoving(null) }

  const label = (d: DayPlan) => {
    const parts: string[] = []
    if (d.kinds.includes('home')) parts.push(d.doneHome ? 'Maison · faite' : 'Maison')
    if (d.kinds.includes('club')) parts.push('Club')
    if (d.kinds.includes('run')) parts.push('Running')
    if (d.date === sp) parts.push('Sparring')
    return parts.length ? parts.join(' + ') : 'Repos'
  }

  return (
    <div className="wrap">
      <div className="row between" style={{ alignItems: 'flex-end' }}>
        <div>
          <div className="eyebrow">Semaine du {fmtDate(ws)} au {fmtDate(addDays(ws, 6))}</div>
          <h1>Planning</h1>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <button className="btn sm ghost" style={{ padding: '0 14px' }} aria-label="Semaine précédente" onClick={() => setOff(off - 1)}><span style={{ transform: 'scaleX(-1)', display: 'inline-flex' }}>{Icon.chev}</span></button>
          <button className="btn sm ghost" style={{ padding: '0 14px' }} aria-label="Semaine suivante" onClick={() => setOff(off + 1)}>{Icon.chev}</button>
        </div>
      </div>
      {off !== 0 && <button className="link" onClick={() => setOff(0)}>Revenir à cette semaine</button>}

      {moving && (
        <div className="card hl small">
          <b>Déplacer la séance du {dayShort(moving).toLowerCase()} {dayNum(moving)}</b> : choisis le nouveau jour. <button className="link" onClick={() => setMoving(null)}>Annuler</button>
        </div>
      )}

      <div className="daylist">
        {week.map(d => {
          const home = d.kinds.includes('home')
          const main = home ? 'home' : d.kinds.includes('club') ? 'club' : d.kinds.includes('run') ? 'run' : 'rest'
          const isPast = d.date < t
          const cls = 'day' + (home ? ' home' : '') + (d.date === t ? ' today' : '') + (main === 'rest' ? ' rest' : '')
          const content = (
            <>
              <span className="d">{dayShort(d.date)}<br /><b>{dayNum(d.date)}</b></span>
              <span className="stripe" style={{ background: d.doneHome ? 'var(--green)' : COLOR[main] }} />
              <span className="grow">
                <span style={{ display: 'block', fontWeight: home ? 600 : 500, color: main === 'rest' ? 'var(--mute)' : undefined }}>{label(d)}</span>
                {home && !d.doneHome && d.noLegs && <span className="small mute">Club demain : pas de jambes</span>}
              </span>
              {d.doneHome && <span style={{ color: 'var(--greentxt)', fontWeight: 600 }}>✓</span>}
            </>
          )
          if (moving) {
            const can = !home && d.date !== moving && d.date >= t
            return <button key={d.date} className={cls} disabled={!can} style={{ opacity: can ? 1 : 0.4 }} onClick={() => moveTo(d.date)}>{content}</button>
          }
          if (home && !d.doneHome && !isPast) {
            return (
              <div key={d.date} className="col" style={{ gap: 2 }}>
                <a className={cls} href={`#/apercu/${state.settings.minutes}/${d.date}`}>{content}{Icon.chev}</a>
                <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>
                  <button className="xs mute" style={{ minHeight: 32, padding: '0 8px' }} onClick={() => setMoving(d.date)}>Déplacer</button>
                  <button className="xs mute" style={{ minHeight: 32, padding: '0 8px' }} onClick={() => setOv(d.date, d.auto ? 'none' : null)}>Retirer</button>
                </div>
              </div>
            )
          }
          return (
            <div key={d.date} className={cls}>
              {content}
              {!home && !isPast && <button className="chip" style={{ minHeight: 36 }} aria-label={`Ajouter une séance maison le ${dayShort(d.date)} ${dayNum(d.date)}`} onClick={() => setOv(d.date, 'home')}>+ maison</button>}
            </div>
          )
        })}
      </div>

      <div className="card tight small ink2">
        <b style={{ color: 'var(--ink)' }}>Placé automatiquement</b> selon tes jours libres (Réglages) : loin du club, pas les jours de course si possible, jamais deux séances collées. La veille du club, le renfo passe en haut du corps.
      </div>
      <div className="row wrapf xs mute" style={{ gap: 12 }}>
        <span><span style={{ color: 'var(--red)' }}>■</span> maison</span><span><span style={{ color: 'var(--amber)' }}>■</span> club</span><span><span style={{ color: 'var(--teal)' }}>■</span> running</span><span><span style={{ color: 'var(--green)' }}>■</span> fait</span>
      </div>
      <TabBar cur="planning" />
    </div>
  )
}
