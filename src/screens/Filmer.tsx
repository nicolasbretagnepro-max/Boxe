import { useEffect, useRef, useState } from 'react'
import { today } from '../logic/dates'
import { uid } from '../logic/state'
import { saveTake } from '../logic/videos'
import { back, useStore } from '../store'
import { audio, beep, hush, say, wake } from '../ui/son'
import { fmt, Icon } from '../ui/common'
import { canRecord, useCamera } from '../ui/useCamera'
import VideoPanel from '../ui/VideoPanel'

const PLACE = 10, ROUND = 60

/** Aperçu de la caméra, en miroir */
function Preview({ stream }: { stream: MediaStream }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => { if (ref.current) ref.current.srcObject = stream }, [stream])
  return <video ref={ref} autoPlay muted playsInline aria-label="Aperçu de la caméra" />
}

/** Se filmer une minute, quand on en a envie : hors des séances, sans note ni critère */
export default function Filmer() {
  const { state } = useStore()
  const { snd, voice } = state.settings
  const jour = today()
  const [vue, setVue] = useState(0)
  const [msg, setMsg] = useState('')
  // compte à rebours : d'abord le temps de se placer, puis le round
  const [fin, setFin] = useState<{ ph: 'place' | 'round'; at: number } | null>(null)
  const [, tick] = useState(0)
  const cam = useCamera(blob => {
    saveTake({ id: uid(), date: jour, seanceId: 0, blob })
      .then(() => { setMsg('Vidéo enregistrée.'); setVue(v => v + 1) })
      .catch(() => setMsg("La vidéo n'a pas pu être enregistrée : vérifie la place libre sur ton téléphone."))
  })
  const camRef = useRef(cam); camRef.current = cam

  const termine = () => { camRef.current.stop(true); setFin(null); wake(false); setTimeout(() => camRef.current.close(), 0) }
  const ferme = () => { hush(); setFin(null); wake(false); cam.close() }
  const lance = () => { audio(); setMsg(''); wake(true); say(voice, 'Place-toi. Ça démarre dans dix secondes.'); setFin({ ph: 'place', at: performance.now() + PLACE * 1000 }) }

  useEffect(() => {
    if (!fin) return
    const id = setInterval(() => {
      if (performance.now() < fin.at) { tick(x => x + 1); return }
      if (fin.ph === 'round') { beep(snd, 520, 0.15, 2); say(voice, 'Terminé.'); termine(); return }
      beep(snd, 880, 0.5); camRef.current.start(); setFin({ ph: 'round', at: performance.now() + ROUND * 1000 })
    }, 200)
    return () => clearInterval(id)
  }, [fin]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { wake(false); hush() }, [])

  if (cam.stream) {
    const reste = fin ? (fin.at - performance.now()) / 1000 : ROUND
    return (
      <div className="sess film">
        <Preview stream={cam.stream} />
        <div className="row between s-top" style={{ position: 'relative' }}>
          <span className={'s-rec' + (cam.recording ? ' on' : '')} role="status">{cam.recording ? 'Enregistrement' : 'Place-toi'}</span>
          <button className="s-round" aria-label="Fermer la caméra" onClick={ferme}>{Icon.close}</button>
        </div>
        <div className="grow s-feet" aria-hidden="true"><i /></div>
        <div className="s-panel">
          <div className="row between" style={{ alignItems: 'flex-end' }}>
            <span className="num s-filmclock" role="timer">{fmt(reste)}</span>
            <b style={{ textAlign: 'right', fontSize: 18, lineHeight: 1.25 }}>{fin?.ph === 'round' ? 'Boxe comme d’habitude' : fin ? 'Ça démarre après' : 'Une minute'}</b>
          </div>
          <div className="num" style={{ fontSize: 34 }}>Shadow libre, sans forcer</div>
          <div className="ink2">Garde les pieds au-dessus du repère</div>
          {fin?.ph === 'round' ? <button className="btn big" onClick={termine}>Arrêter</button> : <button className="btn big" disabled={!!fin} onClick={lance}>{fin ? 'Recule, ça démarre tout seul' : 'Démarrer dans 10 secondes'}</button>}
        </div>
      </div>
    )
  }
  return (
    <div className="wrap full">
      <button className="back" onClick={() => back()}>‹ Retour</button>
      <h1>Me filmer</h1>
      <p className="ink2" style={{ margin: 0 }}>Facultatif, quand tu as deux minutes. Une minute de shadow suffit pour voir ce que tu ne sens pas.</p>
      <ol className="s-keys">
        <li><span>Pose le téléphone contre un mur, à hauteur de hanche</span></li>
        <li><span>Recule jusqu’à voir ton corps en entier</span></li>
        <li><span>Regarde ensuite un seul détail : tes pieds, ou la main qui ne frappe pas</span></li>
      </ol>
      {(cam.error || msg) && <div className="small ink2" role="status">{cam.error || msg}</div>}
      {canRecord() && <button className="btn big" disabled={cam.opening} onClick={() => { audio(); cam.open() }}>{cam.opening ? 'Ouverture…' : 'Ouvrir la caméra'}</button>}
      <h2>Tes vidéos</h2>
      <VideoPanel key={vue} date={jour} seanceId={0} photo={!canRecord() || !!cam.error} />
    </div>
  )
}
