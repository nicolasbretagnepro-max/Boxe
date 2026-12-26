import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { AppState } from './logic/state'
import { alertes, reporte, type Report } from './logic/rappels'
import { load, save } from './logic/storage'
import { natif } from './natif'
import { regleVib } from './ui/son'

interface Store {
  state: AppState
  update: (fn: (s: AppState) => AppState) => void
  replace: (s: AppState) => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load)
  useEffect(() => { save(state); regleVib(state.settings.vib) }, [state])
  // rappels : reprogrammés à chaque changement et à chaque retour dans l'app
  useEffect(() => {
    if (!natif?.rappels) return
    const programme = () => {
      if (document.visibilityState === 'hidden') return
      const r: Report[] = JSON.parse(natif!.reports?.() || '[]')
      if (r.length) { setState(s => r.reduce(reporte, s)); return }
      natif!.rappels!(JSON.stringify(alertes(state)))
    }
    programme()
    document.addEventListener('visibilitychange', programme)
    return () => document.removeEventListener('visibilitychange', programme)
  }, [state])
  const update = useCallback((fn: (s: AppState) => AppState) => setState(s => fn(s)), [])
  const replace = useCallback((s: AppState) => setState(s), [])
  return <Ctx.Provider value={{ state, update, replace }}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('StoreProvider manquant')
  return s
}

/* ---------- Navigation par ancre (#/route/param) : le bouton retour du téléphone fonctionne ---------- */

export function useRoute(): string[] {
  const read = () => (location.hash.replace(/^#\/?/, '') || 'today').split('/').map(decodeURIComponent)
  const [r, setR] = useState(read)
  useEffect(() => {
    const on = () => { setR(read()); window.scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return r
}

export const go = (path: string) => { location.hash = '#/' + path }
export const back = (fallback = 'today') => {
  if (history.length > 1) history.back()
  else go(fallback)
}
