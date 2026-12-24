#!/bin/bash
# Installe l'atelier 3D sur une machine neuve : environ 2 min. Relançable sans risque.
set -e; cd "$(dirname "$0")"; V=${ATELIER_ENV:-$HOME/atelier3d-env}
PY=$(command -v python3.13 || true); if [ -z "$PY" ]; then uv python install 3.13; PY=$(uv python find 3.13); fi
[ -x "$V/bin/python" ] || "$PY" -m venv "$V"
"$V/bin/python" -c 'import bpy,numpy,scipy,skimage,PIL' 2>/dev/null || "$V/bin/python" -m pip install -q bpy==5.3.1 numpy==2.5.5 scipy==1.18.1 scikit-image==0.26.0 pillow==13.0.0
command -v ffmpeg >/dev/null || { apt-get update -qq && apt-get install -y -qq ffmpeg; }
[ -f char.pkl ] || gunzip -k char.pkl.gz
[ -f mains.pkl ] || "$V/bin/python" -W ignore mains.py            # poings nus, pour la corde et l'échauffement
[ -f mains_ouvertes.pkl ] || "$V/bin/python" -W ignore mains.py ouvertes   # mains à plat, pour les pompes
"$V/bin/python" -c 'import bpy;print("Blender",bpy.app.version_string,"prêt")'
