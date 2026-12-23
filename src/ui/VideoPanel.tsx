import { useEffect, useMemo, useState } from 'react'
import { fmtDate } from '../logic/dates'
import { uid } from '../logic/state'
import { comparePair, deleteVideo, listVideos, saveVideo, type VideoRec } from '../logic/videos'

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
  const asDepart = depart && (!ref || !!redo)

  const refUrl = useMemo(() => (ref ? URL.createObjectURL(ref.blob) : ''), [ref])
  const curUrl = useMemo(() => (current ? URL.createObjectURL(current.blob) : ''), [current])
  useEffect(() => () => { if (refUrl) URL.revokeObjectURL(refUrl) }, [refUrl])
  useEffect(() => () => { if (curUrl) URL.revokeObjectURL(curUrl) }, [curUrl])

  const onFile = async (f?: File) => {
    if (!f) return
    setBusy(true)
    try {
      await saveVideo({ id: uid(), date, seanceId, blob: f, ...(asDepart ? { depart: true } : {}) })
      if (redo) await deleteVideo(redo.id)
    } finally { setBusy(false); reload() }
  }

  return (
    <div className="col">
      <div className="vids">
        <div className="vid">
          {ref ? <video src={refUrl} controls playsInline preload="metadata" /> : <div className="ph">Ta première vidéo servira de point de départ</div>}
          <div className="cap">{ref ? `Départ · ${fmtDate(ref.date)}` : 'Départ'}</div>
        </div>
        <div className="vid" style={current ? { borderColor: 'var(--red)', borderWidth: 2 } : undefined}>
          {current ? <video src={curUrl} controls playsInline preload="metadata" /> : <div className="ph">Pas encore filmé aujourd'hui</div>}
          <div className="cap row between">
            <span>Aujourd'hui</span>
            {current && <button className="xs mute" onClick={() => deleteVideo(current.id).then(reload)}>Supprimer</button>}
          </div>
        </div>
      </div>
      <label className="btn ghost" style={{ cursor: 'pointer' }}>
        {busy ? 'Enregistrement…' : current || redo ? 'Refilmer' : 'Filmer ou choisir une vidéo'}
        <input type="file" accept="video/*" hidden onChange={e => onFile(e.target.files?.[0])} />
      </label>
      <p className="xs mute" style={{ margin: 0 }}>Les vidéos restent sur ce téléphone, elles ne sont envoyées nulle part.</p>
    </div>
  )
}
