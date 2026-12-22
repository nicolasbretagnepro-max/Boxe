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
    title: '1-2, esquive du direct, crochet droit au corps',
    contenu: [
      'Échauffement',
      'Touche épaule',
      'Mini-sparrings',
      'Exercice principal : 1-2 dans les gants du partenaire ; il renvoie un 2 (direct droit) ; tu esquives de la tête, puis crochet droit au corps en sortant sur le côté (pivot)',
    ],
    difficultes: [
      "Se déplacer juste après l'esquive",
      "Utiliser l'esquive pour donner de la puissance au crochet",
    ],
    correction: 'Un peu trop raide.',
    geste: 'esq4',
    worked: '',
  },
]
