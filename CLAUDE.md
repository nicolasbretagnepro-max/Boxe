# Boxe : consignes pour Claude

App perso d'entraînement de boxe anglaise de Nico (React + Vite, PWA sur GitHub Pages). Réponds en français, tutoiement.

## Retour du club raconté dans la conversation

Quand Nico raconte un cours ou un sparring, ajoute une entrée en tête de `CLUB_NOTES` dans `src/data/journal.ts` :

- `id` : `club-AAAA-MM-JJ` (ou `sparring-AAAA-MM-JJ`), `by: 'claude'`
- `title` : l'exercice principal, avec les bons termes de boxe (1 = jab, 2 = direct, 3 = crochet avant, 4 = crochet arrière…)
- `contenu`, `difficultes` : ce qu'il a dit, reformulé clairement
- `correction` : les mots du coach, sans les inventer ni les embellir
- `fil` : si la correction touche toute la façon de boxer (raideur, respiration, regard), une consigne courte à garder pendant toute la séance. Elle s'affiche sans guillemets : ce ne sont pas les mots du coach
- `geste` : une clé de `GESTES` (`src/data/gestes.ts`) ; si le geste n'existe pas, crée-le avec un `drill` faisable seul (haltères et corde à sauter, pas de sac, pas de partenaire). Un enchaînement long se découpe en `paliers`, une étape par séance où il est travaillé, sauf réponse « À revoir »

Ces notes ne s'affichent que si « C'est mon carnet » est activé dans les réglages (`settings.carnet`) : activé d'office sur le téléphone de Nico, jamais chez les autres. `CLUB_DEPLACE` suit la même règle.

La correction la plus récente (moins de 14 jours) devient la priorité des séances maison.
Si un point est ambigu (côté de l'esquive, main utilisée), demande avant d'écrire.

## Règles de l'app à garder

- Une séance se joue sans rien noter, compter ni filmer. À la fin, une seule question facultative sur le geste du jour : « À revoir », « Ça vient » ou « Acquis ». « Acquis » à 2 dates différentes = geste acquis. Sans réponse, rien n'est validé à sa place.
- Pas d'exercice de garde fixe : la garde se travaille en bougeant. Une séance (`src/data/seances.ts`) = 2 rounds légers, 6 situations d'une minute sur un seul geste nouveau, 4 rounds de shadow dont le dernier libre et sans annonce. Au niveau 6, pas de geste nouveau : une `intention` face à un adversaire précis ; la question de fin porte sur elle et ne change l'état d'aucun geste. Un round = un mot de 5 mots au plus et une consigne de 80 caractères au plus.
- Une séance se refait une fois, trois au plus, puis la suivante est proposée ; « Passer à la séance suivante » reste toujours possible.
- Se filmer est une option (`#/filmer`), jamais une étape.
- Rien n'est verrouillé, rien ne culpabilise : pas de série ni d'objectif à tenir, seulement les pratiques du mois.
- Un mouvement d'échauffement, de renfo ou d'étirement dure de 25 à 45 secondes, a son propre chrono et ne se compte pas ; « change de … à la moitié » dans sa consigne fait parler la voix au bon moment. Pas deux fois le même mouvement dans le cardio sans corde.
- La fiche de séance (`#/apercu`) dit ce qu'on va faire, en images, dans « Au programme ». Pas de graphique ni de note d'effort.
- Rappels (`src/logic/rappels.ts`, app Android seulement) : coupés au départ, un seul par séance, jamais de relance, rien si la séance est faite, rien les jours de club pour les jours habituels. Aucun texte qui presse ou qui compte les absences. Le site, sans serveur, n'en propose pas et le dit.
- Une vibration a un sens : légère au toucher d'un bouton d'action, nette au départ, au changement de mouvement et à la fin. Elle passe par `vibre()` ou `touche()` (`src/ui/son.ts`), qui suivent le réglage.
- Un exercice physique ajouté dans `src/data/physique.ts` a sa règle (gênes, matériel, intensité) dans `REGLES`.
- Un champ ajouté à l'état a une valeur par défaut, et les anciennes données passent par `convertir` (`src/logic/storage.ts`).

## Avant de publier

Nico veut que chaque publication soit vérifiée avant : pas de bug découvert sur le site en ligne. Chaque push sur `main` est publié automatiquement, donc toujours, dans cet ordre :

1. `npm test`, puis `npm run build`
2. `npm run verif` : joue toutes les séances dans un navigateur, depuis l'accueil, comme un utilisateur. Zéro problème accepté ; corriger l'app, pas la règle.
3. Une nouvelle fonction ou un bug corrigé s'ajoute à `outils/verif/parcours.cjs`.
4. Regarder des captures des écrans modifiés, en jouant depuis le début, et relire les libellés comme quelqu'un qui découvre l'app : chaque écran dit quoi faire, pourquoi, et comment en sortir.
5. Après la publication, vérifier que le site sert la nouvelle version.
