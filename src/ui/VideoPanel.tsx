import { useEffect, useMemo, useState, type SyntheticEvent } from 'react'
import { fmtDate } from '../logic/dates'
import { uid } from '../logic/state'
import { comparePair, deleteVideo, listVideos, saveTake, type VideoRec } from '../logic/videos'

/** Une vidéo filmée dans l'app n'indique pas toujours sa durée : on va à la fin une fois pour que la barre de lecture marche */
function fixLength(e: SyntheticEvent<HTMLVideoElement>) {
  const v = e.currentTarget
  if (v.duration !== Infinity) return
  v.addEventListener('durationchange', () => { v.currentTime = 0 }, { once: true })
  v.currentTime = 1e7
}

/** Filmer un round et le comparer à une vidéo plus ancienne */
export default function VideoPanel({ date, seanceId, depart = false }: { date: string; seanceId: number; depart?: boolean }) {
  const [all, setAll] = useState<VideoRec[]>([])
  const [busy, setBusy] = useState(false)
  const reload = () => listVideos().then(setAll)
  useEffect(() => { reload() }, [])

  // référence : la vidéo de départ, sinon la toute première
  const { ref, current } = comparePair(all, date, seanceId)
  // vidéo de départ filmée à l'instant : on peut encore la refaire
  const redo = depart && ref?.depart && ref.date === date ? ref : undefined

  const refUrl = useMemo(() => (ref ? URL.createObjectURL(ref.blob) : ''), [ref])
  const curUrl = useMemo(() => (current ? URL.createObjectURL(current.blob) : ''), [current])
  useEffect(() => () => { if (refUrl) URL.revokeObjectURL(refUrl) }, [refUrl])
  useEffect(() => () => { if (curUrl) URL.revokeObjectURL(curUrl) }, [curUrl])

  const onFile = async (f?: File) => {
    if (!f) return
    setBusy(true)
    try {
      await saveTake({ id: uid(), date, seanceId, blob: f, depart })
    } finally { setBusy(false); reload() }
  }

  return (
    <div className="col">
      <div className="vids">
        <div className="vid">
          {ref ? <video src={refUrl} controls playsInline preload="metadata" onLoadedMetadata={fixLength} /> : <div className="ph">Ta première vidéo servira de point de départ</div>}
          <div className="cap">{ref ? `Départ · ${fmtDate(ref.date)}` : 'Départ'}</div>
        </div>
        <div className="vid" style={current ? { borderColor: 'var(--lime)', borderWidth: 2 } : undefined}>
          {current ? <video src={curUrl} controls playsInline preload="metadata" onLoadedMetadata={fixLength} /> : <div className="ph">Pas encore filmé aujourd'hui</div>}
          <div className="cap row between">
            <span>Aujourd'hui</span>
            {current && <button className="xs mute" onClick={() => deleteVideo(current.id).then(reload)}>Supprimer</button>}
          </div>
        </div>
      </div>
      {/* sans « capture », certains téléphones n'ouvrent que la galerie */}
      <label className="btn ghost filebtn">
        {busy ? 'Enregistrement…' : current || redo ? "Refilmer avec l'appareil photo" : "Ouvrir l'appareil photo"}
        <input type="file" accept="video/*" capture="user" className="sr" onChange={e => onFile(e.target.files?.[0])} />
      </label>
      <label className="btn ghost filebtn">
        Choisir une vidéo déjà filmée
        <input type="file" accept="video/*" className="sr" onChange={e => onFile(e.target.files?.[0])} />
      </label>
      <p className="xs mute" style={{ margin: 0 }}>Les vidéos restent sur ce téléphone, elles ne sont envoyées nulle part.</p>
    </div>
  )
}
