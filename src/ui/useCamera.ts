import { useCallback, useEffect, useRef, useState } from 'react'

export const canRecord = () =>
  typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

const mime = () => ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t))

/**
 * Caméra avant, sans le son : tu te vois à l'écran, et la voix de l'app n'est pas coupée.
 * Débit limité : un round de 3 minutes pèse environ 35 Mo.
 */
export function useCamera(onTake: (b: Blob) => void) {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState('')
  const [opening, setOpening] = useState(false)
  const [recording, setRecording] = useState(false)
  const live = useRef<MediaStream | null>(null)
  const rec = useRef<{ r: MediaRecorder; keep: boolean } | null>(null)
  const alive = useRef(true)
  // change à chaque fermeture : une caméra autorisée trop tard ne reste pas allumée
  const ask = useRef(0)
  const take = useRef(onTake); take.current = onTake

  /** garde = false : la prise est jetée */
  const stop = useCallback((keep: boolean) => {
    const c = rec.current
    rec.current = null
    setRecording(false)
    if (!c || c.r.state === 'inactive') return
    c.keep = keep
    c.r.stop()
  }, [])

  const close = useCallback(() => {
    ask.current++
    setOpening(false)
    stop(false)
    live.current?.getTracks().forEach(t => t.stop())
    live.current = null
    setStream(null)
  }, [stop])

  const open = useCallback(async () => {
    setError('')
    setOpening(true)
    const id = ++ask.current
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } })
      if (!alive.current || id !== ask.current) { s.getTracks().forEach(t => t.stop()); return }
      live.current = s
      setStream(s)
    } catch (e) {
      if (id !== ask.current) return
      setError((e as DOMException).name === 'NotAllowedError'
        ? "L'accès à la caméra est refusé. Autorise-le dans les réglages du téléphone, ou filme avec son appareil photo."
        : "La caméra ne s'ouvre pas dans l'app. Filme avec l'appareil photo du téléphone.")
    } finally { if (alive.current && id === ask.current) setOpening(false) }
  }, [])

  const start = useCallback(() => {
    if (!live.current || rec.current) return
    try {
      const r = new MediaRecorder(live.current, { mimeType: mime(), videoBitsPerSecond: 1_500_000 })
      const c = { r, keep: true }
      const parts: Blob[] = []
      r.ondataavailable = e => { if (e.data.size) parts.push(e.data) }
      // si le téléphone coupe la caméra (appel, app en arrière-plan), on garde ce qui a été filmé
      r.onstop = () => {
        if (rec.current === c) { rec.current = null; setRecording(false) }
        if (!c.keep) return
        if (parts.length) take.current(new Blob(parts, { type: r.mimeType }))
        else if (alive.current) setError("Rien n'a été enregistré. Recommence, ou filme avec l'appareil photo du téléphone.")
      }
      r.start()
      rec.current = c
      setRecording(true)
    } catch {
      setError("L'enregistrement ne démarre pas. Filme avec l'appareil photo du téléphone.")
      close()
    }
  }, [close])

  useEffect(() => {
    alive.current = true
    return () => { alive.current = false; close() }
  }, [close])

  return { stream, error, opening, recording, open, close, start, stop }
}
