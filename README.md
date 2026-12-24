# Boxe : mes séances

Web app perso (PWA) pour progresser en boxe anglaise : séances guidées à la maison, retour du club, planning et parcours de progression. Elle s'installe sur l'écran d'accueil du téléphone et marche sans réseau.

## Ce que fait l'app

- **Aujourd'hui** : la séance du jour (20, 30 ou 45 min), la priorité de la semaine donnée par le coach, les pratiques du mois.
- **Séance guidée** : étape par étape, avec chrono, voix, bips, schémas, démos vidéo et note sur 10 après chaque série (8 et plus : tu passes à la suite). L'écran reste allumé, et une séance interrompue reprend à la bonne étape.
- **5 minutes** : quatre exercices courts sur un geste, sans matériel.
- **Test vidéo** : tu te filmes, tu compares avec ta première vidéo et tu coches les critères. Les vidéos restent dans le téléphone.
- **Retour du club** : la correction du coach devient la priorité des séances suivantes.
- **Départ** : 5 questions facultatives (niveau, club, matériel, durée, gênes) ; les exercices physiques s'adaptent aux réponses.
- **Parcours** : 5 niveaux ; chaque geste se note sur 5, puis se vérifie à froid (3, 7, 14, 30, puis 60 jours).
- **Prépa sparring** : un seul objectif et les séances jusqu'au jour J.

Les données sont dans le navigateur du téléphone (localStorage + IndexedDB pour les vidéos). Réglages › Exporter crée une sauvegarde JSON.

## Développer

```bash
npm install
npm run dev      # serveur local
npm test         # tests de la logique (planning, priorité, rappels, durées)
npm run build    # version de production dans dist/
```

Structure :

- `src/data` : contenu (gestes, séances, niveaux, schémas)
- `src/logic` : logique pure et testée (`coach.ts`), dates, stockage
- `src/screens` : un fichier par écran
- `public/sw.js` : cache hors ligne

## Mise en ligne

Chaque push sur `main` lance les tests, construit et publie sur GitHub Pages (`.github/workflows/deploy.yml`).
À faire une fois : dans le dépôt, **Settings › Pages › Source : GitHub Actions**.
