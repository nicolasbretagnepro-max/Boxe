import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { natif } from './natif'
import './styles.css'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

// Mode hors ligne : le service worker garde l'app en cache
if (!natif && 'serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}
