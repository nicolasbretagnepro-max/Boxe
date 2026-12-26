#!/bin/bash
# Refait une seule vue (pieds, corps ou dessus) sur les images déjà calculées ici, puis remonte la vidéo. vue.sh <vue> <geste> [geste...]
# À n'utiliser que si le mouvement n'a pas changé : seulement la caméra.
cd "$(dirname "$0")"; P=${ATELIER_ENV:-$HOME/atelier3d-env}/bin/python; mkdir -p journal; v=$1; shift; R=0
for c in "$@"; do
  read -r nom affiche < <(awk -v c="$c" '$1==c{print $2,$3}' gestes.txt); [ -n "$nom" ] || { echo "ECHEC $c : absent de gestes.txt"; R=1; continue; }
  n=$($P -c "import json,glob;print(len({f'out/F_$c/{i:04d}.png' for i in json.load(open('out/F_$c/plan.json'))['plan']}-set(glob.glob('out/F_$c/*.png'))))" 2>/dev/null); [ "$n" = 0 ] || { echo "ECHEC $c : images absentes ici ($n), lancer calcul.sh"; R=1; continue; }
  SANS_IMAGE=1 $P -W ignore cadre.py $c > journal/cadre_$c.txt 2>&1; grep -q "^OK *$c $v " journal/cadre_$c.txt || { echo "ECHEC $c : cadrage de la vue $v"; grep -E "ALERTE|Error" journal/cadre_$c.txt; R=1; continue; }
  rm -f out/F_$c/*.png.$v; ok=; for k in 1 2 3; do VUE=$v $P filmF.py $c >> journal/film_$c.txt 2>&1 && { ok=1; break; }; done
  [ -n "$ok" ] && $P final.py $c $nom $affiche ../../public/videos && echo "FINI $c (vue $v) $(date +%H:%M)" || { echo "ECHEC $c : images"; tail -3 journal/film_$c.txt; R=1; }
done; exit $R
