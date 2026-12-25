# Boxe : mes séances

Web app perso (PWA) pour progresser en boxe anglaise : séances guidées à la maison, révisions courtes, retour du club et progression en 6 niveaux. Elle s'installe sur l'écran d'accueil du téléphone et marche sans réseau.

## Ce que fait l'app

- **Aujourd'hui** : une séance conseillée (20, 30 ou 45 min) avec sa raison, la priorité donnée par le coach, le geste à revoir.
- **Pendant l'effort** : la démonstration du geste, le chrono, une consigne de 5 mots au plus et le bouton « Ça fait mal ».
- **Échauffement** : au moins 5 minutes, dont 2 rounds légers en mouvement qui préparent le geste du jour.
- **Séance guidée** : échauffement, geste du jour (6 rounds d'une minute, une situation différente à chaque fois), shadow à thème, physique, retour au calme. Chrono, voix, cloche, démos et annonces : rien à compter ni à noter pendant l'effort. L'écran reste allumé, et une séance interrompue reprend à la bonne étape.
- **Fin de séance** : une seule question, facultative, sur le geste du jour (« À revoir », « Ça vient », « Acquis »).
- **5 minutes** : quatre exercices courts sur un geste, sans matériel.
- **Réviser** : un geste en 4 minutes (de mémoire, revoir, réparer, mélanger, choisir la date suivante).
- **Séance libre** : tu coches tes coups, la voix les annonce au hasard.
- **Me filmer** : en option, hors des séances ; une minute de shadow à comparer avec ta première vidéo. Les vidéos restent dans le téléphone.
- **Retour du club** : la correction du coach devient la priorité des séances suivantes.
- **Départ** : 5 questions facultatives (niveau, club, matériel, durée, gênes) ; les exercices physiques s'adaptent aux réponses.
- **Progrès** : 24 séances en 6 niveaux, tous ouverts ; le niveau 6 ne travaille plus un geste mais une situation (il avance, il est plus grand, le rythme, les cordes) ; un geste dit « Acquis » à 2 dates différentes est acquis, puis revient en révision (3, 7, 14, 30, puis 60 jours).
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

## App Android (APK)

`android/` contient une petite app qui ouvre le site dans Chrome (Trusted Web Activity). Elle se met à jour toute seule avec le site : on ne la refabrique que pour changer son nom, son icône ou son adresse.

```bash
export ANDROID_HOME=…            # SDK Android, plateforme 36
export BOXE_CLE=…/boxe.jks BOXE_CLE_MDP=…
cd android
gradle :app:testReleaseUnitTest  # ouvre l'app sur Android 7, 11, 14 et 16 simulés : à passer avant tout envoi
gradle :app:assembleRelease      # app/build/outputs/apk/release/app-release.apk
```

- L'icône se refait avec `python icone.py` dans `outils/video3d` : site et app Android d'un coup.
- La clé de signature n'est jamais dans le dépôt. Sans elle, impossible de mettre à jour une APK déjà installée : il faut la désinstaller. Pour une nouvelle version, augmente `versionCode`.
- Pour masquer la barre d'adresse, `android/assetlinks.json` doit être servi à `https://nicolasbretagnepro-max.github.io/.well-known/assetlinks.json`, donc depuis un dépôt `nicolasbretagnepro-max.github.io` (avec un fichier `.nojekyll`).

### App autonome (`android/autonome`)

Deuxième app, « Boxe 2 » (`app.boxe.autonome`) : écrans, vidéos et polices sont dans l'APK, sans adresse web et sans permission Internet. Elle vit à côté de la première et garde ses propres données.

```bash
npm run build:android            # contenu de l'APK, dans dist-android
npm run verif:android            # joue tout ce contenu avec un faux pont Android
cd android && gradle :autonome:testReleaseUnitTest :autonome:assembleRelease
```

- `src/natif.ts` est le pont : voix, écran allumé, sauvegarde, bouton Retour. Sur le site, `natif` est absent et rien ne change.
- Rappels : `src/logic/rappels.ts` calcule la liste (un mois), `Rappels.java` la garde, règle une alarme inexacte sur le prochain et l'affiche ; `Reveil.java` reçoit l'alarme, les boutons de la notification et le redémarrage du téléphone.
- `Voix.java` demande à la musique d'une autre app de baisser pendant une phrase.
- Une nouvelle séance, une vidéo ou une note de club n'arrive dans cette app qu'avec une nouvelle APK : augmente `versionCode`, reconstruis, installe par-dessus.
- Ne change jamais `Contenu.HOTE` ni `applicationId` : les données y sont attachées.

## Mise en ligne

Chaque push sur `main` lance les tests, construit et publie sur GitHub Pages (`.github/workflows/deploy.yml`).
À faire une fois : dans le dépôt, **Settings › Pages › Source : GitHub Actions**.
