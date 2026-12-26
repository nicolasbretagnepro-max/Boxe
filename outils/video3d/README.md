# Atelier 3D (Blender)

Fabrique les nouvelles vidéos de geste : mannequin futuriste, trois vues synchronisées (corps entier, pieds, dessus), 720 × 1280.

## Sur une machine neuve

    bash outils/video3d/installer.sh                  # Blender et le reste, moins d'une minute
    bash outils/video3d/calcul.sh direct garde        # contrôle, tissu, images, montage : 25 à 45 min par geste

`calcul.sh` lit le nom dans l'app et l'instant de l'affiche dans `gestes.txt`, reprend là où il s'est arrêté, et écrit dans `public/videos`. Un seul calcul à la fois par machine.

## Un geste, du calcul à l'app

    python verif3d.py jab        # contrôles : zéro ALERTE avant de continuer. Une esquive : le coup adverse aurait touché sans elle. Son short suit ses hanches (sinon ADVSIM=1)
    ./brouillon.sh jab           # brouillon gris, à montrer
    python sim.py jab            # tissu du short, 1 à 2 min ; à refaire si le geste change
    python cadre.py jab          # cadrage et allumage, avant le calcul long
    python titre_avant.py jab    # le titre tient et aucun poing ne passe devant, 30 s ; « frôle » ou une erreur = titre à raccourcir dans titres.py
    python filmF.py jab          # images finales, environ 8 s chacune, reprise possible
    python final.py jab jab .55 ../../public/videos

`garde.py`, `jab.py`, `direct.py`, `undeux.py` : les gestes. `COUPS` donne pour chaque coup son départ, son impact et sa main. `lookD.py` allume en vert la partie qui travaille, d'après le mouvement calculé. `depl.py` et `pas.py`, `lateral.py`, `pivot.py`, `djab.py`, `jabrec.py` : les déplacements et les jabs en mouvement (`POUSSE` : quel pied pousse, et quand). `coups.py` et `crochet4.py`, `uppercut.py`, `uppercut5.py`, `jabcorps.py`, `corps3.py` : crochets, uppercuts et coups au corps. `combo.py` : les enchaînements, par somme des coups déjà réglés (exemple : `c123.py`).

    SANS_IMAGE=1 python cadre.py jab    # la mesure seule ; calcul.sh la fait avant chaque vidéo et s'arrête si un pied, un gant ou la tête sort du cadre, ou si la vue des pieds inverse la gauche et la droite par rapport à la grande vue
    python cadre.py jab hook     # rien ne sort du cadre, plus une planche des trois vues et de l'allumage : w/cadre_<geste>.png
    bash vue.sh pieds oblique           # seule la caméra d'une vue a changé : ne refait que cette vue, sur les images encore là (quelques minutes)
    GANT=1 bash calcul.sh rouler        # main de garde corrigée : ne refait que les images où le gant bouge si elles sont encore là, sinon tout le geste
    python amplitude.py bras            # l'épaule et le coude restent dans ce qu'un bras réel peut faire
    REFAIRE=buste python filmF.py jab   # recalcule seulement les images où cette zone est allumée, puis relancer final.py

## Installation

Python 3.13 avec `bpy==5.3.1 numpy scipy scikit-image pillow`, plus `ffmpeg`. Lancer les scripts depuis ce dossier.

## Fichiers

- `mains.py` → `mains.pkl.gz`, `mains_ouvertes.pkl.gz` : le même boxeur sans gants, poings nus ou mains à plat. Déjà générés, comme `char.pkl.gz`.
- `char.py` → `char.pkl.gz` : le boxeur (corps MakeHuman/MPFB2, licence CC0), gants, bottes, short. Déjà généré ; pour le refaire, `MPFB2=<dossier mpfb2 du paquet PyPI anny>`.
- `motion.py` : moteur (appuis fixes, équilibre, jambes, buste, bras). `hook.py` : le geste, en courbes de temps. `fit.py` : règle le bras pour que le poing suive l'arc voulu (réécrit `hook.py`).
- `audit.py`, `vit.py`, `controle.py` : mesures (talon, pivot, bassin, buste, coude, vitesse du poing, contacts, pieds qui glissent).
- `mesures.py` → `mesures.json` : ce que montre chaque vidéo (pas en cm, rotation, coups, hauteur, adversaire). À relancer après tout changement d'un geste, 1 min : `python mesures.py` (`gestes.txt` donne la liste). `npm test` compare ces mesures à chaque nom, légende et consigne : le mannequin ne change de place que si le texte parle d'un pas, et deux vidéos ne montrent jamais la même chose.
- `prev.py` : planches rapides, avant tout rendu long.
- `mains_croix.py <geste> <t…>` : pour un geste où les mains nues se touchent, mesure si elles se traversent (1 à 2 mm = contact ; au-delà, reprendre la prise).
- `sim.py hook` → `sim_hook.pkl` : tissu du short (environ 1 min). À relancer dès que `hook.py` ou `char.py` change.
- `lookA.py` (ring réaliste), `lookB.py` (décryptage, retenu), `lookC.py` (planche illustrée), `lookV.py` (déclinaisons du décryptage : V1 boxeur réel, V2 studio clair) ; `film.py` : les montages. `lookW.py` et `stillW.py` : ambiances futuriste (F), rétro (R), naturelle (N) en images fixes, par exemple `python stillW.py R .42,.654 1.5 24`.

## Rendre une vidéo

    python sim.py hook
    OUT=out/ python film.py C 0 2 & OUT=out/ python film.py C 1 2 ; wait
    python assemble.py C C.mp4

Compter 4 à 11 s par image sur 4 cœurs. Le rendu reprend là où il s'est arrêté : vider `out/<lettre>` après tout changement du geste.

## Limites

Les angles viennent d'extraits d'études et de guides d'entraîneurs, pas d'une capture de mouvement. Paume vers le sol, pivot de 45° et poids à 50/50 à l'impact sont des choix à faire valider par un entraîneur. Le poing va à une vitesse de démonstration (environ 4 m/s), plus lente qu'un vrai coup.

## Titres

`titres.py` écrit le nom du mouvement et les chiffres des coups dans l’image, au montage (`final.py`) : changer un titre ne demande aucun nouveau calcul. Police : Barlow Condensed (`titre.ttf`, licence SIL OFL 1.1).

## Reflet au sol

Sous certains angles, la lampe violette se reflète dans le sol et fait une lueur claire au bord de l'image (gestes avec adversaire). `final.py` la retire tout seul : `halo.py` calcule le sol vide avec et sans cette lampe (moins d'une minute, une fois par geste), `sansreflet.py` enlève l'écart aux seuls pixels du sol.

## Un adversaire qui bouge

`adversaire(..., reel=pas_adv((pied, début, fin, recul), …))` lui fait faire un vrai pas dans le temps du geste (recul > 0 : il s'éloigne). Pour deux coups adverses, écrire un petit module (`adv34.py`, `advroul.py`) avec `rejoue`, qui arrête un coup sur un gant puis le ramène par le même chemin. Dans les deux cas, mettre `ADVSIM=1` dans le geste : `filmF.py` simule alors son short sur son mouvement entier.
