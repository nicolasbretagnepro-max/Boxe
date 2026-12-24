import { useEffect, useRef, useState, type TouchEvent } from 'react'
import Anim, { hasAnim } from '../anim/Anim'
import { GESTES, GRADED } from '../data/gestes'
import { NOTIONS } from '../data/notions'
import { ALL_SEANCES } from '../data/seances'
import { allClub, FROID, repsHistory } from '../logic/coach'
import { finDate, fmtDate, today } from '../logic/dates'
import { attendMedecin } from '../logic/state'
import { ETAPES, gesteLevel, miniDraft, notionOf } from '../logic/pratique'
import { back, go, useStore } from '../store'
import { Icon, Schema } from '../ui/common'
import Demo from '../ui/Demo'
import { inCat, Picture, place } from './Biblio'

type View = 'rep' | 'err' | 'niv'

/** La fiche d'un geste : une seule page, que l'on vienne de la bibliothèque, du parcours ou d'une séance */
export default function Fiche({ k, from }: { k: string; from: 'biblio' | 'geste' }) {
  const { state, update } = useStore()
  const [view, setView] = useState<View>('rep')
  const strip = useRef<HTMLDivElement>(null)
  const touch = useRef<[number, number] | null>(null)

  const n = notionOf(k)
  const gk = n ? n.geste : k
  const G = gk ? GESTES[gk] : undefined
  // depuis la bibliothèque, on reste dans la catégorie choisie
  const cat = from === 'biblio' ? inCat(place.cat) : NOTIONS
  const list = n && cat.includes(n) ? cat : NOTIONS
  const i = n ? list.indexOf(n) : -1

  useEffect(() => {
    const box = strip.current, el = box?.querySelector<HTMLElement>('[aria-current]')
    if (box && el) box.scrollLeft = el.offsetLeft - (box.clientWidth - el.clientWidth) / 2
  }, [n?.key])

  if (!n && !G) return <div className="wrap full"><h1>Geste introuvable</h1><a className="btn" href="#/biblio">Tous les gestes</a></div>

  // les fiches se remplacent : « retour » ramène toujours là d'où tu viens
  const show = (d: number) => location.replace(`#/${from}/${list[(d + list.length) % list.length].key}`)
  const onStart = (e: TouchEvent) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY] }
  const onEnd = (e: TouchEvent) => {
    if (!touch.current || i < 0) return
    const dx = e.changedTouches[0].clientX - touch.current[0], dy = e.changedTouches[0].clientY - touch.current[1]
    touch.current = null
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) show(i + (dx < 0 ? 1 : -1))
  }
  const practice = () => {
    update(s => ({ ...s, pos: miniDraft(s, n!.key, today()) }))
    go('play')
  }

  const graded = !!gk && GRADED.includes(gk)
  const v = (view === 'err' && !G) || (view === 'niv' && !graded) ? 'rep' : view
  const views: [View, string][] = [['rep', 'Repères'], ...(G ? [['err', 'Erreurs'] as [View, string]] : []), ...(graded ? [['niv', 'Mon niveau'] as [View, string]] : [])]
  const level = graded ? gesteLevel(state.gestes, state.sessions, gk!) : 0
  const p = gk ? state.gestes[gk] : undefined
  const hist = gk ? repsHistory(state, gk, 6) : []
  const notes = gk ? allClub(state).filter(c => c.geste === gk && c.correction).slice(0, 3) : []
  const used = gk ? ALL_SEANCES.filter(s => s.steps.some(st => st.g === gk)).map(s => (s.bonus ? s.sub : s.name)) : []
  const anim = n ? <Anim g={n.anim} /> : hasAnim(k) ? <Anim g={k} /> : G?.sch ? <Schema k={G.sch} /> : null

  return (
    <div className="wrap full fiche">
      <button className="s-quit" onClick={() => (from === 'geste' ? back('parcours') : place.open ? back('biblio') : go('biblio'))}>{Icon.left}{from === 'geste' ? 'Retour' : 'Réviser'}</button>
      <div className="fiche-stage" onTouchStart={onStart} onTouchEnd={onEnd}>
        <Demo g={gk ?? k} note>{anim}</Demo>
        {i >= 0 && <>
          <button className="s-round prev" aria-label="Geste précédent" onClick={() => show(i - 1)}>{Icon.left}</button>
          <button className="s-round next" aria-label="Geste suivant" onClick={() => show(i + 1)}>{Icon.right}</button>
        </>}
      </div>
      {i >= 0 && (
        <div className="strip" ref={strip} role="group" aria-label="Aller à un geste">
          {list.map((x, j) => <button key={x.key} aria-label={x.name} aria-current={j === i ? 'true' : undefined} onClick={() => show(j)}><Picture n={x} cls="mini" /></button>)}
        </div>
      )}
      <div className="row between" style={{ alignItems: 'baseline' }}>
        <h1>{n?.name ?? G!.n}</h1>
        {/* les numéros longs (« rouler-3-2 ») répètent le nom et ne tiennent pas à côté */}
        {n?.num && n.num.length <= 7 && !n.num.includes('corps') && <span className="num" style={{ fontSize: 34, color: 'var(--violet)', whiteSpace: 'nowrap' }}>{n.num}</span>}
      </div>
      {views.length > 1 && (
        <div className="segm" role="group" aria-label="Contenu de la fiche">
          {views.map(([key, l]) => <button key={key} aria-pressed={v === key} onClick={() => setView(key)}>{l}</button>)}
        </div>
      )}

      {v === 'rep' && <>
        <p className="ink2" style={{ margin: 0 }}>{n?.brief ?? G!.brief}</p>
        <ol className="s-keys">{(n?.keys ?? G!.how).map(x => <li key={x}><span>{x}</span></li>)}</ol>
        {n && <p className="ink2" style={{ margin: 0 }}><b style={{ color: 'var(--ink)' }}>Quand :</b> {n.when}</p>}
        {G && (
          <details>
            <summary>Le geste en détail</summary>
            <div className="dbody ink2">
              {n && <ol className="clean">{G.how.map(h => <li key={h}>{h}</li>)}</ol>}
              <p><b>Pourquoi.</b> {G.why}</p>
              <p><b>Le réutiliser.</b> {G.reuse}</p>
              {used.length > 0 && <p className="mute">Travaillé dans : {used.join(', ')}</p>}
            </div>
          </details>
        )}
      </>}

      {v === 'err' && G && <>
        <ol className="s-keys err">{G.bad.map(x => <li key={x}><span>{x}</span></li>)}</ol>
        <p style={{ margin: 0 }}><b style={{ color: 'var(--lime)' }}>C'est bon si :</b> <span className="ink2">{G.ok}</span></p>
      </>}

      {v === 'niv' && <>
        <ul className="etapes">
          {ETAPES.map((e, j) => <li key={e} className={j < level ? 'on' : ''}><i aria-hidden="true">{j < level ? '✓' : ''}</i><span>{e}<span className="sr">{j < level ? ', fait' : ', à venir'}</span></span></li>)}
        </ul>
        <p className="small ink2" style={{ margin: 0 }}>En séance : 4 réussis sur 5. À froid : 4 sur 5 en début de séance, sans démonstration, à {FROID} dates différentes.</p>
        <p className="ink2" style={{ margin: 0 }}>
          {hist.length > 0 ? `Dernière note : ${Math.round(hist[hist.length - 1].pct / 10)} sur 10 en moyenne, le ${finDate(hist[hist.length - 1].date)}` : 'Pas encore de note sur ce geste.'}
          {level === 2 && p?.froid?.length ? ` Réussi à froid ${p.froid.length} fois sur ${FROID}.` : ''}
          {p?.nextReview ? ` Prochain rappel le ${finDate(p.nextReview)}` : ''}
        </p>
        {notes.map(c => <p key={c.id} className="ink2" style={{ margin: 0 }}><b style={{ color: 'var(--ink)' }}>Ton coach, le {fmtDate(c.date)} :</b> « {c.correction} »</p>)}
      </>}

      {n && !attendMedecin(state) && <>
        {graded && <a className="btn ghost big" href={`#/reviser/${gk}`}>{level ? 'Le réviser, 4 min' : 'Le découvrir, 4 min'}</a>}
        <div className="grow" />
        <div className="s-go"><button className="btn big" onClick={practice}>{Icon.play}M'entraîner 5 min</button></div>
      </>}
    </div>
  )
}
