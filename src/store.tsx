import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { AppState } from './logic/state'
import { load, save } from './logic/storage'

interface Store {
  state: AppState
  update: (fn: (s: AppState) => AppState) => void
  replace: (s: AppState) => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load)
  useEffect(() => save(state), [state])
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
