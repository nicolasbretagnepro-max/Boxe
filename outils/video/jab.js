import { JAB, repeat } from './clips.js'
import { GUARD } from './rig.js'
import { title, chip, caption, label, black, fade, tmap } from './video.js'

const header = (c, a = 1) => title(c, a, [['LE JAB', '#fff', 64]], '1')
const C34 = [-3.4, 1.45, 5.0], T = [0.1, 1.0, 0.3]
const JAB3 = repeat(JAB, [0.25, 1.1, 1.95])

export default {
  name: 'jab',
  me: JAB,
  shots: [
    { dur: 3, anim: () => 0, cam: [[0, [-3.8, 1.45, 5.6], [-0.55, 0.95, 0.6]], [3, C34, [-0.5, 0.95, 0.6]]],
      overlay: (c, u) => {
        title(c, fade(u, 0.3, 9, 0.4), [['LE', '#fff', 110], ['JAB', '#e02533', 190]], '1', 'Le coup du bras avant')
        black(c, 1 - fade(u, 0, 9, 0.5))
      } },
    { dur: 3.3, me: JAB3, anim: u => u, cam: [[0, C34, T], [3.3, [-2.6, 1.45, 5.5], T]],
      overlay: c => { header(c); chip(c, 1, 'VITESSE RÉELLE', '#fff') } },
    { dur: 9, bob: false, anim: tmap([[0, 0], [0.5, 0.1], [2.3, 0.27], [5.6, 0.3], [7.7, 0.58], [9, 0.6]]),
      cam: [[0, [-5.6, 1.35, 1.1], [0.0, 1.08, 0.38]], [9, [-5.5, 1.35, 1.7], [0.0, 1.08, 0.38]]],
      trails: [{ joint: 'LG', from: 0.1, to: 0.27, until: 0.4 }],
      overlay: (c, u, { J }) => {
        header(c); chip(c, 1, 'RALENTI')
        caption(c, fade(u, 0.2, 2.35), '1', 'Le poing part droit, sans armer', 'Il part de la garde et file vers le menton : la main ne recule pas avant de partir.')
        caption(c, fade(u, 2.35, 5.65), '2', 'Bras tendu, poing tourné', "Paume vers le sol à l'impact. L'épaule remonte et cache le menton.")
        caption(c, fade(u, 5.65, 9.5), '3', 'Retour en garde, même chemin', "Aussi vite qu'à l'aller : bras tendu = menton découvert.")
        const la = fade(u, 2.5, 5.5)
        label(c, la, J('LG'), 'Poing tourné', -80, -150)
        label(c, la, J('RG'), 'Main droite\ncollée à la joue', -330, -190)
      } },
    { dur: 6, bob: false, anim: tmap([[0, 0], [0.6, 0.1], [2.2, 0.27], [3.9, 0.3], [5.3, 0.58], [6, 0.6]]),
      cam: [[0, [2.6, 1.5, 5.6], [0.05, 1.1, 0.4], 28], [6, [3.0, 1.5, 5.3], [0.05, 1.1, 0.4], 28]],
      overlay: (c, u, { J }) => {
        header(c); chip(c, 1, 'CÔTÉ ADVERSAIRE')
        caption(c, fade(u, 0.2, 6.5), null, "Le jab part dans l'axe", "Le coude reste bas et ne s'écarte pas. L'épaule protège le menton.")
        const la = fade(u, 2.2, 4.4)
        label(c, la, J('LS'), 'Épaule\nau menton', 60, -200)
        label(c, la, J('LE'), 'Coude bas,\ndans l’axe', 90, 60)
      } },
    { dur: 3.8, me: JAB3, anim: u => u, cam: [[0, [-2.6, 1.45, 5.5], T], [3.8, [-3.6, 1.45, 4.8], T]],
      overlay: (c, u) => {
        header(c); chip(c, 1, 'VITESSE RÉELLE', '#fff')
        caption(c, fade(u, 0.3, 9), null, 'Souffle à chaque jab, puis reviens en garde.')
        black(c, 1 - fade(u, -1, 3.8, 0.5))
      } },
  ],
}
