import { useState } from 'react'
import { ALL_SEANCES } from '../data/seances'
import { allClub, weekCount, weekStreak } from '../logic/coach'
import { addDays, fmtLong, iso, parse, today, weekStart } from '../logic/dates'
import { useStore } from '../store'
import { Icon, TabBar } from '../ui/common'

const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']

/** Suivi : ce que tu as vraiment fait, jour par jour. Rien n'est prévu à ta place. */
export default function Suivi() {
  const { state } = useStore()
  const t = today()
  const now = parse(t)
  const [ym, setYm] = useState<[number, number]>([now.getFullYear(), now.getMonth()])
  const first = iso(new Date(ym[0], ym[1], 1))
  const start = weekStart(first)
  const club = allClub(state)
  const homeDates = new Set(state.sessions.filter(s => s.completed).map(s => s.date))
  const clubDates = new Set(club.map(c => c.date))
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i)).filter((d, i) => i < 35 || parse(d).getMonth() === ym[1])
  const inMonth = (d: string) => parse(d).getMonth() === ym[1] && parse(d).getFullYear() === ym[0]
  const monthHome = state.sessions.filter(s => s.completed && inMonth(s.date)).length
  const monthClub = club.filter(c => inMonth(c.date)).length
  const per = state.settings.homePerWeek
  const week = weekCount(state, t)
  const streak = weekStreak(state, t)
  const shift = (n: number) => setYm(([y, m]) => { const d = new Date(y, m + n, 1); return [d.getFullYear(), d.getMonth()] })

  const recent = [
    ...state.sessions.filter(s => s.completed).map(s => ({ date: s.date, kind: 'home' as const, label: ALL_SEANCES.find(q => q.id === s.seanceId)?.sub ?? 'Séance', ok: s.criterionMet })),
    ...club.map(c => ({ date: c.date, kind: 'club' as const, label: c.title ?? (c.kind === 'sparring' ? 'Sparring' : 'Cours'), ok: undefined })),
  ].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8)

  return (
    <div className="wrap">
      <div>
        <div className="eyebrow">Ce que tu as fait</div>
        <h1>Suivi</h1>
      </div>

      <div className="grid3">
        <div className="card tight"><div className="num" style={{ fontSize: 30 }}>{week}<span className="mute" style={{ fontSize: 20 }}> / {per}</span></div><div className="xs mute">séances maison cette semaine</div></div>
        <div className="card tight"><div className="num" style={{ fontSize: 30, color: streak ? 'var(--green)' : undefined }}>{streak}</div><div className="xs mute">semaine{streak > 1 ? 's' : ''} complète{streak > 1 ? 's' : ''} d'affilée</div></div>
        <div className="card tight"><div className="num" style={{ fontSize: 30 }}>{state.sessions.filter(s => s.completed).length}</div><div className="xs mute">séances maison au total</div></div>
      </div>

      <div className="card">
        <div className="row between">
          <button className="btn sm ghost" style={{ padding: '0 14px' }} aria-label="Mois précédent" onClick={() => shift(-1)}><span style={{ transform: 'scaleX(-1)', display: 'inline-flex' }}>{Icon.chev}</span></button>
          <b>{MOIS[ym[1]]} {ym[0]}</b>
          <button className="btn sm ghost" style={{ padding: '0 14px' }} aria-label="Mois suivant" onClick={() => shift(1)}>{Icon.chev}</button>
        </div>
        <div className="cal" role="grid" aria-label={`Calendrier de ${MOIS[ym[1]]}`}>
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i} className="xs mute" style={{ textAlign: 'center' }}>{d}</span>)}
          {days.map(d => {
            const h = homeDates.has(d), c = clubDates.has(d)
            const desc = [h && 'séance maison', c && 'club'].filter(Boolean).join(' et ')
            return (
              <span key={d} className={'calday' + (inMonth(d) ? '' : ' out') + (d === t ? ' today' : '') + (h ? ' home' : '')} aria-label={`${fmtLong(d)}${desc ? ' : ' + desc : ''}`}>
                {parse(d).getDate()}
                {c && <i className="clubdot" />}
              </span>
            )
          })}
        </div>
        <div className="row wrapf xs mute" style={{ gap: 14, marginTop: 10 }}>
          <span className="row" style={{ gap: 6 }}><span className="calday home" style={{ width: 18, height: 18, fontSize: 0 }} />séance maison</span>
          <span className="row" style={{ gap: 6 }}><i className="clubdot" style={{ position: 'static' }} />club</span>
        </div>
        <div className="small ink2" style={{ marginTop: 8 }}>Ce mois-ci : <b>{monthHome}</b> séance{monthHome > 1 ? 's' : ''} maison, <b>{monthClub}</b> au club.</div>
      </div>

      {recent.length > 0 && (
        <div className="col" style={{ gap: 6 }}>
          <b>Dernières séances</b>
          {recent.map((r, i) => (
            <div key={i} className="day home" style={{ minHeight: 50 }}>
              <span className="stripe" style={{ background: r.kind === 'home' ? 'var(--red)' : 'var(--amber)' }} />
              <span className="grow">
                <span style={{ display: 'block', fontWeight: 600 }}>{r.label}</span>
                <span className="small mute">{fmtLong(r.date)} · {r.kind === 'home' ? 'maison' : 'club'}{r.ok === true ? ' · critère atteint' : r.ok === false ? ' · à refaire' : ''}</span>
              </span>
            </div>
          ))}
        </div>
      )}
      {recent.length === 0 && <p className="mute">Rien encore : ta première séance apparaîtra ici.</p>}
      <TabBar cur="suivi" />
    </div>
  )
}
