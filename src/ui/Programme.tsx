import { useEffect, useState } from 'react'
import { GESTES } from '../data/gestes'
import { SHADOW, exoDe, videosOf, type Video } from '../data/videos'
import type { Step } from '../data/types'
import { totalSeconds } from '../logic/coach'
import { bas } from '../logic/rdv'
import { Icon, stepDur } from './common'
import Demo from './Demo'

/** Un mouvement ou un round : ses vidéos, son nom, sa consigne */
interface Vignette { nom: string; txt: string; v: Video[] }

const vignettes = (p: Step): Vignette[] => (p.rounds
  ? p.rounds.map(x => ({ nom: x.mot, txt: x.txt, v: [videosOf(x.demo), p.pk === 'situation' ? [SHADOW] : videosOf(p.g)].find(l => l.length) ?? [] }))
  : p.list.map(x => { const [nom, ...txt] = x.split(' : '); return { nom, txt: txt.join(' : ').replace(/^./, c => c.toUpperCase()), v: [exoDe(x) ?? []].flat() } }))

/** « Le direct, 6 rounds », « Corde et mobilité » */
function resume(l: Step[]): string {
  const [p] = l
  if (l.length > 1) return `${l[0].t} et ${bas(l[1].t)}`
  if (p.rounds) return `${p.t.replace(`${p.b} : `, '').replace(/^./, c => c.toUpperCase())}, ${p.n}\u00a0rounds`
  if (p.pk === 'renfo') return `${p.list.length} exercices, ${p.n > 1 ? `${p.n}\u00a0tours` : 'une seule fois'}`
  return p.pk === 'calme' ? 'Souffle et étirements' : p.t
}
const minutes = (l: Step[]) => `${Math.max(1, Math.round(totalSeconds(l) / 60))}\u00a0min`

/** Les étapes de la séance, bloc par bloc : l'image, le nom, la durée. Un bloc s'ouvre et montre ses mouvements ; chacun se touche pour voir la vidéo. */
export default function Programme({ steps }: { steps: Step[] }) {
  const [vu, setVu] = useState<Vignette | null>(null)
  useEffect(() => {
    if (!vu) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setVu(null) }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [vu])
  const blocs: Step[][] = []
  for (const p of steps) if (blocs.at(-1)?.[0].b === p.b) blocs.at(-1)!.push(p); else blocs.push([p])
  const jour = blocs.findIndex(l => l[0].b.endsWith('du jour'))

  return (
    <section className="prog" aria-label="Au programme">
      <h2>Au programme</h2>
      {blocs.map((l, k) => {
        const img = l.flatMap(vignettes).find(x => x.v.length)?.v[0]
        return (
          <details key={l[0].b + k} open={k === jour}>
            <summary>
              {img && <img src={`./videos/${img.src}.jpg`} alt="" />}
              <span className="grow"><b>{l[0].b}</b><span>{resume(l)}</span>{l.some(p => p.tag === 'priorite') && <span className="chip amber">{['Coach', l[0].et].filter(Boolean).join(', ')}</span>}</span>
              <span className="num">{minutes(l)}</span>
            </summary>
            {l.map(p => (
              <div key={p.t} className="prog-etape">
                <div>
                  {l.length > 1 && <b>{p.t}</b>}
                  <span className="ink2">{p.cue}</span>
                  <span className="mute">{stepDur(p)}</span>
                </div>
                {vignettes(p).some(x => x.v.length) ? (
                  <ul className="vigs">
                    {vignettes(p).map(x => (
                      <li key={x.nom + x.txt}>
                        {x.v.length ? <button onClick={() => setVu(x)} aria-label={`Voir le mouvement : ${x.nom}`}><img src={`./videos/${x.v[0].src}.jpg`} alt="" loading="lazy" /><i aria-hidden="true">{Icon.play}</i></button> : null}
                        <b>{x.nom}</b>{x.txt && <span>{x.txt}</span>}
                      </li>
                    ))}
                  </ul>
                ) : <ul className="clean">{p.list.map(x => <li key={x}>{x}</li>)}</ul>}
                {p.g && GESTES[p.g] && p.pk !== 'echauf' && p.pk !== 'renfo' && <a className="link" href={`#/geste/${p.g}`}>Fiche : {bas(GESTES[p.g].n)}{Icon.chev}</a>}
              </div>
            ))}
          </details>
        )
      })}
      {vu && <Demo liste={vu.v} defile onClose={() => setVu(null)} titre={vu.txt ? `${vu.nom} : ${bas(vu.txt)}` : vu.nom} />}
    </section>
  )
}
