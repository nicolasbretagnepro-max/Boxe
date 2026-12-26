#!/bin/bash
# Produit la vidéo définitive de chaque geste : contrôle, tissu, images, montage. calcul.sh <geste> [geste...]
# Reprend là où il s'est arrêté. Résultat : public/videos/<nom>.mp4 et .jpg
cd "$(dirname "$0")"; P=${ATELIER_ENV:-$HOME/atelier3d-env}/bin/python; mkdir -p out journal; R=0
for c in "$@"; do
  read -r nom affiche < <(awk -v c="$c" '$1==c{print $2,$3}' gestes.txt); [ -n "$nom" ] || { echo "ECHEC $c : absent de gestes.txt"; R=1; continue; }
  V=verif3d.py; grep -qE '^([^#"]*; *)?(from (gym|appui) |import gym)' $c.py && V=verif_gym.py
  $P -W ignore $V $c > journal/verif_$c.txt 2>&1; grep -q -- "-> 0 alerte" journal/verif_$c.txt || { echo "ECHEC $c : contrôle du mouvement"; grep -E "ALERTE|Error" journal/verif_$c.txt; R=1; continue; }
  $P -W ignore verif_rupture.py $c > journal/rupture_$c.txt 2>&1; grep -q '^OK' journal/rupture_$c.txt || { echo "ECHEC $c : une articulation saute"; tail -1 journal/rupture_$c.txt; R=1; continue; }
  SANS_IMAGE=1 $P -W ignore cadre.py $c > journal/cadre_$c.txt 2>&1; [ "$(grep -c '^OK' journal/cadre_$c.txt)" -ge 2 ] && ! grep -q '^ALERTE' journal/cadre_$c.txt || { echo "ECHEC $c : un pied, un gant ou la tête sort du cadre"; grep -E "ALERTE|Error" journal/cadre_$c.txt; R=1; continue; }
  # GANT=1 : la main de garde a changé (motion.COUDE_MIN). Images déjà calculées ici : ne refait que celles où le gant bouge ; sinon tout le geste.
  unset REFAIRE; if [ -n "$GANT" ]; then if [ -f sim_$c.pkl ] && ls out/F_$c/0*.png > /dev/null 2>&1; then touch sim_$c.pkl; export REFAIRE=gant; else rm -f sim_$c.pkl; fi; fi
  # geste modifié depuis le dernier calcul : les anciennes images ne servent plus
  [ -n "$REFAIRE" ] || { [ -f sim_$c.pkl ] && [ sim_$c.pkl -nt $c.py ]; } || { [ -d out/F_$c ] && find out/F_$c -name '*.png' -delete; }
  [ sim_adv_$c.pkl -nt $c.py ] || rm -f sim_adv_$c.pkl   # le short de l'adversaire aussi est à refaire quand le geste change
  [ -f sim_$c.pkl ] && [ sim_$c.pkl -nt $c.py ] || $P sim.py $c > journal/sim_$c.txt 2>&1 || { echo "ECHEC $c : tissu"; tail -3 journal/sim_$c.txt; R=1; continue; }
  $P -W ignore verif_tissu.py $c >> journal/sim_$c.txt 2>&1; tail -1 journal/sim_$c.txt   # froissement du short, et retour à sa forme de départ
  ok=; for k in 1 2 3; do $P filmF.py $c >> journal/film_$c.txt 2>&1 && { ok=1; break; }; done
  [ -n "$ok" ] && $P final.py $c $nom $affiche ../../public/videos && echo "FINI $c $(date +%H:%M)" || { echo "ECHEC $c : images"; tail -3 journal/film_$c.txt; R=1; }
done; exit $R
