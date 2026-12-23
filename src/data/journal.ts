import type { ClubLog } from '../logic/state'

/**
 * Retours du club racontés à Claude dans la conversation.
 * Claude ajoute une entrée ici à chaque cours ; l'app la fusionne avec les notes saisies sur le téléphone.
 * La correction la plus récente (moins de 14 jours) devient la priorité des séances maison.
 */
export const CLUB_NOTES: ClubLog[] = [
  {
    id: 'club-2026-12-21',
    date: '2026-12-21',
    kind: 'cours',
    by: 'claude',
    title: '1-2, esquive, pivot et crochet au corps',
    contenu: [
      'Échauffement',
      'Touche épaule',
      'Mini-sparrings',
      'Exercice principal : 1-2 dans les gants du partenaire ; il renvoie un 2 (direct droit) ; tu esquives la tête à gauche, pas à gauche et pivot pour te retrouver sur son côté droit, puis crochet droit au corps dans son flanc',
    ],
    difficultes: [
      "Se déplacer juste après l'esquive",
      "Utiliser l'esquive et le pivot pour donner de la puissance au crochet",
    ],
    correction: 'Un peu trop raide.',
    fil: 'Épaules basses, bras relâchés, souffle.',
    geste: 'esq4',
    worked: '',
  },
]
