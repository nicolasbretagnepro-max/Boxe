import { natif } from '../natif'

/** Sons, voix et écran allumé pendant l'effort */
let ac: AudioContext | null = null
export const audio = () => {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ac = ac || new AC()
    ac.resume()
  } catch { /* pas de son */ }
}
export function beep(on: boolean, f: number, d: number, n = 1) {
  if (!on || !ac) return
  try {
    for (let k = 0; k < n; k++) {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + k * (d + 0.08)
      o.frequency.value = f; o.type = 'square'
      g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + d)
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d)
    }
  } catch { /* ignore */ }
}
export function say(on: boolean, t: string) {
  if (!on) return
  if (natif) { natif.dis(t); return }
  try {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(t)
    u.lang = 'fr-FR'; u.rate = 1.05
    speechSynthesis.speak(u)
  } catch { /* ignore */ }
}
export const hush = () => { if (natif) { natif.tais(); return } try { speechSynthesis.cancel() } catch { /* pas de voix */ } }
let lock: WakeLockSentinel | null = null
export async function wake(on: boolean) {
  if (natif) { natif.ecranAllume(on); return }
  try {
    if (on && !lock) {
      const l = await navigator.wakeLock.request('screen')
      lock = l
      // le navigateur relâche le verrou dès qu'on quitte l'app : il faudra le redemander au retour
      l.addEventListener('release', () => { if (lock === l) lock = null })
    }
    if (!on && lock) { await lock.release(); lock = null }
  } catch { /* pas de verrou d'écran */ }
}
