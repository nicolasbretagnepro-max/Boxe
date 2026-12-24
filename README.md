# Boxe : mes séances

Web app perso (PWA) pour progresser en boxe anglaise : séances guidées à la maison, révisions courtes, retour du club et progression en 6 niveaux. Elle s'installe sur l'écran d'accueil du téléphone et marche sans réseau.

## Ce que fait l'app

- **Aujourd'hui** : une séance conseillée (20, 30 ou 45 min) avec sa raison, la priorité donnée par le coach, le geste à revoir.
- **Pendant l'effort** : la démonstration du geste, le chrono, une consigne de 5 mots au plus et le bouton « Ça fait mal ».
- **Échauffement** : 6 minutes jamais coupées, dont 2 en garde et en pas lents.
- **Séance guidée** : étape par étape, avec chrono, voix, bips, schémas, démos vidéo et note sur 10 après chaque série (8 et plus : tu passes à la suite). L'écran reste allumé, et une séance interrompue reprend à la bonne étape.
- **5 minutes** : quatre exercices courts sur un geste, sans matériel.
- **Réviser** : un geste en 4 minutes (à froid, revoir, réparer, mélanger, choisir la date suivante).
- **Séance libre** : tu coches tes coups, la voix les annonce au hasard.
- **Test vidéo** : tu te filmes, tu compares avec ta première vidéo et tu coches les critères. Les vidéos restent dans le téléphone.
- **Retour du club** : la correction du coach devient la priorité des séances suivantes.
- **Départ** : 5 questions facultatives (niveau, club, matériel, durée, gênes) ; les exercices physiques s'adaptent aux réponses.
- **Progrès** : 6 niveaux, tous ouverts ; chaque geste se note sur 5, puis se vérifie à froid (3, 7, 14, 30, puis 60 jours).
- **Prépa sparring** : un seul objectif et les séances jusqu'au jour J.

Les données sont dans le navigateur du téléphone (localStorage + IndexedDB pour les vidéos). Réglages › Exporter crée une sauvegarde JSON.

## Développer

```bash
npm install
npm run dev      # serveur local
npm test         # tests de la logique (planning, priorité, rappels, durées)
npm run build    # version de production dans dist/
npm run verif    # joue toute l'app dans un navigateur (après build) ; un nom d'essai limite le contrôle : npm run verif -- revision
```

Structure :

- `src/data` : contenu (gestes, séances, niveaux, schémas)
- `src/logic` : logique pure et testée (`coach.ts`), dates, stockage
- `src/screens` : un fichier par écran
- `public/sw.js` : cache hors ligne

## Remplacer une vidéo de geste

1. Dépose `nom.mp4` (H.264, muette, en boucle, moins de 2 Mo) et `nom.jpg` (une image de la vidéo) dans `public/videos`. Garde le nom de l'ancienne pour la remplacer, sinon change la clé du geste dans `src/data/videos.ts`.
2. Vidéo à trois vues dans la même image (9:16 ; corps en haut, pieds en bas à gauche, dessus en bas à droite) : ajoute `vues: true` à son entrée. Le lecteur affiche alors le bouton « Vue ».
3. Contrôle le recadrage sur `#/lab/vues` (change `src` dans `src/anim/Lab.tsx`), puis lance `npm test` et `npm run verif`.

## Mise en ligne

Chaque push sur `main` lance les tests, construit et publie sur GitHub Pages (`.github/workflows/deploy.yml`).
À faire une fois : dans le dépôt, **Settings › Pages › Source : GitHub Actions**.
