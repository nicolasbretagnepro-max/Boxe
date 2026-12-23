import { ESQ_ME, ESQ_OPP, ESQ_FEET as F } from './clips.js'
import { title, chip, caption, label, black, fade, tmap } from './video.js'
import { V } from './rig.js'

const header = (c, a = 1) => title(c, a, [['ESQUIVE · PIVOT', '#fff', 54], ['CROCHET AU CORPS', '#e02533', 54]])
const WIDE = [-3.5, 2.5, -3.9], WT = [0.12, 1.05, 0.5]
const TOP = [0.15, 6.6, -1.4], TT = [0.15, 0, 0.3]
const a0 = Math.atan2(F.RF1[0] - F.L1[0], F.RF1[1] - F.L1[1]), r0 = Math.hypot(F.RF1[0] - F.L1[0], F.RF1[1] - F.L1[1])

export default {
  name: 'esq', me: ESQ_ME, opp: ESQ_OPP, oppAt: [0, 0, 1.0],
  shots: [
    { dur: 3.2, anim: () => 0, cam: [[0, [-4.6, 2.6, -5.0], [-0.45, 1.65, 0.4]], [3.2, [-4.1, 2.6, -4.6], [-0.4, 1.65, 0.4]]],
      overlay: (c, u) => {
        title(c, fade(u, 0.3, 9, 0.4), [['ESQUIVE', '#fff', 104], ['PIVOT', '#fff', 104], ['CROCHET', '#e02533', 104], ['AU CORPS', '#e02533', 104]], null, 'Ton exercice du cours du 21 décembre')
        black(c, 1 - fade(u, 0, 9, 0.5))
      } },
    { dur: 2.4, anim: u => u - 0.25, cam: [[0, WIDE, WT], [2.4, [-3.0, 2.5, -4.2], WT]],
      overlay: c => { header(c); chip(c, 1, 'VITESSE RÉELLE', '#fff') } },
    { dur: 6.5, bob: false, anim: tmap([[0, 0], [0.7, 0.13], [3.3, 0.36], [5.2, 0.42], [6.5, 0.44]]),
      cam: [[0, [-0.8, 4.0, -3.9], [0.06, 1.2, 0.65], 25], [6.5, [-0.4, 4.0, -4.0], [0.06, 1.2, 0.65], 25]],
      trails: [{ joint: 'RG', opp: true, from: 0.13, to: 0.36, color: 0x4f86ff, r: 0.011 }, { joint: 'H', from: 0.17, to: 0.36 }],
      overlay: (c, u, { J, O }) => {
        header(c); chip(c, 1, 'RALENTI')
        caption(c, fade(u, 0.2, 7), '1', 'Son direct arrive : ta tête sort à gauche', "Genoux fléchis, tu passes à l'extérieur de son bras. Les yeux restent sur lui.")
        label(c, fade(u, 3.0, 6.3), J('H'), 'Tête hors\nde la ligne', -320, -40)
        label(c, fade(u, 3.0, 6.3), O('RG'), 'Son direct (2)', 70, -230)
      } },
    { dur: 7, bob: false, anim: tmap([[0, 0.42], [2.7, 0.7], [3.3, 0.72], [5.7, 0.92], [7, 0.94]]),
      ghost: 0.42, cam: [[0, TOP, TT, 19]],
      helpers: (S, a) => {
        S.footprint(F.LF0, 0xffffff, 0.22); S.footprint(F.RF0, 0xffffff, 0.22)
        if (a > 0.44) { S.floorArrow([F.LF0[0], F.LF0[1]], [F.LF1[0], F.LF1[1]]) }
        if (a > 0.54) { S.floorArrow([F.RF0[0], F.RF0[1]], [F.RF1[0], F.RF1[1]]) }
        if (a > 0.72) S.floorArc(F.L1, r0, a0, a0 + F.TH * Math.min(1, (a - 0.72) / 0.2))
        if (a > 0.91) { S.footprint(F.LF2, 0xffd23a, 0.5); S.footprint(F.RF2, 0xffd23a, 0.5) }
      },
      overlay: (c, u, { a }) => {
        header(c); chip(c, 1, 'VUE DE DESSUS')
        caption(c, fade(u, 0.2, 3.25), '2', 'Un pas à gauche', 'Le pied gauche part en premier, le droit suit. Garde les pieds écartés.')
        caption(c, fade(u, 3.25, 7.5), '2', 'Pivot sur le pied avant', 'Tu tournes sur la plante du pied gauche, le pied droit balaie vers la gauche : te voilà sur son côté droit.')
        label(c, fade(u, 3.4, 6.8), V(F.L1[0], 0, F.L1[1]), 'Pivot', -190, 40)
        label(c, fade(u, 0.3, 2.6), V(F.LF0[0], 0, F.LF0[1] - 0.08), 'Position\nde départ', -330, 90)
      } },
    { dur: 6.8, bob: false, anim: tmap([[0, 0.92], [0.8, 0.95], [2.8, 1.08], [4.8, 1.15], [6.3, 1.45], [6.8, 1.5]]),
      cam: [[0, [-5.3, 2.3, -1.1], [0.05, 0.85, 0.5], 29], [6.8, [-5.1, 2.3, -2.0], [0.05, 0.85, 0.5], 29]],
      trails: [{ joint: 'RG', from: 0.95, to: 1.08, until: 1.3 }],
      overlay: (c, u, { J }) => {
        header(c); chip(c, 1, 'RALENTI')
        caption(c, fade(u, 0.2, 7.5), '3', 'Crochet du droit au flanc', 'Genoux pliés pour frapper à hauteur du corps. Le pied et la hanche arrière tournent avec le coup.')
        const la = fade(u, 2.9, 5.0)
        label(c, la, J('RE'), 'Coude plié', -240, -200)
        label(c, la, J('RA'), 'Talon arrière\ndécollé', -300, -150)
      } },
    { dur: 4.8, anim: u => u * 1.0 - 0.3, cam: [[0, [-3.0, 2.5, -4.2], [0.12, 1.25, 0.5]], [4.8, [-3.9, 2.4, -3.0], [0.12, 1.25, 0.5]]],
      overlay: (c, u) => {
        header(c); chip(c, 1, 'VITESSE RÉELLE', '#fff')
        caption(c, fade(u, 0.3, 9), null, 'Ton coach : « un peu trop raide »', "Reste souple : genoux fléchis, épaules relâchées, et enchaîne sans t'arrêter.")
        black(c, 1 - fade(u, -1, 4.8, 0.5))
      } },
  ],
}
