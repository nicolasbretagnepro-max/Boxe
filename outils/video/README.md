# Vidéos du mannequin 3D

Fabrique les vidéos de `public/videos/` (Three.js rendu image par image dans Chromium, puis ffmpeg).

- `rig.js` : le mannequin et ses poses ; `clips.js` : les mouvements ; `jab.js`, `esq.js` : le montage de chaque vidéo.
- `npm i`, copier `Roboto.ttf` (police Roboto) ici, puis `python3 render.py jab` → `out/jab.mp4`.
