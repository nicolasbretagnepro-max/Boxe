import type { Settings } from '../logic/state'
import { natif } from '../natif'

/** Sons, voix, vibrations et écran allumé pendant l'effort */
let ac: AudioContext | null = null
export const audio = () => {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ac = ac || new AC()
    ac.resume()
  } catch { /* pas de son */ }
}
/** Un son pur qui s'éteint tout seul : attaque douce, pour ne pas claquer */
function onde(f: number, quand: number, duree: number, volume: number) {
  const o = ac!.createOscillator(), g = ac!.createGain(), t = ac!.currentTime + quand
  o.frequency.value = f
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + duree)
  o.connect(g); g.connect(ac!.destination); o.start(t); o.stop(t + duree + 0.02)
}
const joue = (on: boolean, fait: () => void) => { if (on && ac) try { fait() } catch { /* pas de son */ } }

/** Les fréquences d'une cloche de ring : le métal sonne faux exprès, l'aigu s'éteint avant le grave */
const CLOCHE: [number, number, number][] = [[1, 1.5, 0.3], [1.51, 1.1, 0.16], [2.02, 0.9, 0.18], [2.74, 0.6, 0.12], [4.1, 0.3, 0.08]]
/** La cloche : un coup lance le round, deux le terminent, trois finissent la séance */
export const cloche = (on: boolean, coups = 1) => joue(on, () => { for (let k = 0; k < coups; k++) for (const [r, d, v] of CLOCHE) onde(780 * r, k * 0.28, d, v) })
/** Trois, deux, un */
export const tic = (on: boolean) => joue(on, () => onde(1050, 0, 0.09, 0.3))
/** Deux notes qui montent : on change de mouvement ou de côté */
export const change = (on: boolean) => joue(on, () => { onde(660, 0, 0.16, 0.3); onde(990, 0.12, 0.26, 0.3) })
/** Une note : la suite se prépare */
export const note = (on: boolean) => joue(on, () => onde(660, 0, 0.25, 0.25))

let vib: Settings['vib'] = 'tout'
export const regleVib = (v: Settings['vib']) => { vib = v }
/** Vibration nette, réservée aux moments qui comptent : départ et fin d'un round, changement de mouvement, séance enregistrée */
export function vibre() {
  if (vib === 'non') return
  if (natif) { natif.vibre?.(); return }
  try { navigator.vibrate?.(35) } catch { /* pas de vibration */ }
}

/** Vibration légère, quand un bouton important est touché */
export function touche() {
  if (vib !== 'tout') return
  if (natif) { natif.touche?.(); return }
  try { navigator.vibrate?.(12) } catch { /* pas de vibration */ }
}
/** Un seul écouteur pour tous les boutons d'action. Au clic, pas à l'appui : faire défiler l'écran ne vibre pas. */
export const BOUTONS = '.btn, .s-pause, .s-side, .s-round, .hero-min, .choix, .mini5'
if (typeof document !== 'undefined') document.addEventListener('click', e => { if ((e.target as Element | null)?.closest?.(BOUTONS)) touche() }, true)

export function say(on: boolean, t: string) {
  if (!on) return
  if (natif) { natif.dis(t.replace(/\u00a0/g, ' ')); return }
  try {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(t.replace(/\u00a0/g, ' '))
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
