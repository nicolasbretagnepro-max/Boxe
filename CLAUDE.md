# Boxe : consignes pour Claude

App perso d'entraînement de boxe anglaise de Nico (React + Vite, PWA sur GitHub Pages). Réponds en français, tutoiement.

## Retour du club raconté dans la conversation

Quand Nico raconte un cours ou un sparring, ajoute une entrée en tête de `CLUB_NOTES` dans `src/data/journal.ts` :

- `id` : `club-AAAA-MM-JJ` (ou `sparring-AAAA-MM-JJ`), `by: 'claude'`
- `title` : l'exercice principal, avec les bons termes de boxe (1 = jab, 2 = direct, 3 = crochet avant, 4 = crochet arrière…)
- `contenu`, `difficultes` : ce qu'il a dit, reformulé clairement
- `correction` : les mots du coach, sans les inventer ni les embellir
- `fil` : si la correction touche toute la façon de boxer (raideur, respiration, regard), une consigne courte à garder pendant toute la séance. Elle s'affiche sans guillemets : ce ne sont pas les mots du coach
- `geste` : une clé de `GESTES` (`src/data/gestes.ts`) ; si le geste n'existe pas, crée-le avec un `drill` faisable seul (haltères et corde à sauter, pas de sac, pas de partenaire). Un enchaînement long se découpe en `paliers`, une étape à réussir par séance

Ces notes ne s'affichent que si « C'est mon carnet » est activé dans les réglages (`settings.carnet`) : activé d'office sur le téléphone de Nico, jamais chez les autres. `CLUB_DEPLACE` suit la même règle.

La correction la plus récente (moins de 14 jours) devient la priorité des séances maison.
Si un point est ambigu (côté de l'esquive, main utilisée), demande avant d'écrire.

## Règles de l'app à garder

- Un geste se valide par une note de 0 à 5 : 4 sur 5 en séance = « Tient en séance » ; 4 sur 5 à froid, à 2 dates différentes = « Tient à froid ». 2 gestes à noter au plus en fin de séance. Sans réponse, rien ne change.
- Rien n'est verrouillé, rien ne culpabilise : pas de série ni d'objectif à tenir, seulement les pratiques du mois.
- Un exercice physique ajouté dans `src/data/physique.ts` a sa règle (gênes, matériel, intensité) dans `REGLES`.
- Un champ ajouté à l'état a une valeur par défaut, et les anciennes données passent par `convertir` (`src/logic/storage.ts`).

## Avant de publier

Nico veut que chaque publication soit vérifiée avant : pas de bug découvert sur le site en ligne. Chaque push sur `main` est publié automatiquement, donc toujours, dans cet ordre :

1. `npm test`, puis `npm run build`
2. `npm run verif` : joue toutes les séances dans un navigateur, depuis l'accueil, comme un utilisateur. Zéro problème accepté ; corriger l'app, pas la règle.
3. Une nouvelle fonction ou un bug corrigé s'ajoute à `outils/verif/parcours.cjs`.
4. Regarder des captures des écrans modifiés, en jouant depuis le début, et relire les libellés comme quelqu'un qui découvre l'app : chaque écran dit quoi faire, pourquoi, et comment en sortir.
5. Après la publication, vérifier que le site sert la nouvelle version.
