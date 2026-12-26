import { useEffect, useState } from 'react'
import { natif } from '../natif'

/** Vérifie si une version plus récente est en ligne (au lancement et à chaque retour dans l'app). */
export async function checkUpdate(): Promise<string | null> {
  try {
    const r = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' })
    if (!r.ok) return null
    const { v } = await r.json()
    return v && v !== __BUILD__ ? v : null
  } catch {
    return null
  }
}

export async function applyUpdate() {
  try {
    const reg = await navigator.serviceWorker?.getRegistration()
    await reg?.update()
  } catch { /* pas de service worker */ }
  location.reload()
}

export default function UpdateBanner() {
  const [next, setNext] = useState<string | null>(null)
  useEffect(() => {
    if (!import.meta.env.PROD || natif) return
    const run = () => { if (document.visibilityState === 'visible') checkUpdate().then(setNext) }
    run()
    document.addEventListener('visibilitychange', run)
    return () => document.removeEventListener('visibilitychange', run)
  }, [])
  if (!next) return null
  return (
    <div className="update" role="status">
      <span className="grow"><b>Nouvelle version disponible</b></span>
      <button className="btn sm white" onClick={applyUpdate}>Mettre à jour</button>
    </div>
  )
}
