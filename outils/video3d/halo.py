"""Reflet de la lampe violette dans le sol, vue du corps : sol vide avec puis sans cette lampe. halo.py <geste> -> out/F_<geste>/halo.npz (avec, sans). final.py le retire au montage."""
import sys,os,glob; import numpy as np; import filmF as f; from PIL import Image
c=sys.argv[1]; sc=f.reset(); f.cycles(sc,8,720,816); F=f.buildW(sc,c if os.path.exists(f'sim_{c}.pkl') else sorted(glob.glob('sim_*.pkl'))[0][4:-4],f.clip,'F')   # sol vide : n'importe quel short convient
sc.cycles.samples=48
import bpy; co=bpy.data.collections['mannequin']
for q in co.objects: q.hide_render=True
for q in sc.objects:
    if q.name.startswith('empreinte'): q.hide_render=True
v=min((q for q in sc.objects if q.type=='LIGHT'),key=lambda q:(q.location-__import__('mathutils').Vector((3.0,-2.4,1.2))).length); cam=f.cam(sc,*f.V['corps']); sc.camera=cam; sc.render.resolution_x,sc.render.resolution_y=720,816; R=[]
for k in range(2):
    if k: v.light_linking.receiver_collection=co
    g=f'/tmp/bh_{c}.png'; sc.render.filepath=g; bpy.ops.render.render(write_still=True); R.append(np.asarray(Image.open(g).convert('RGB')).copy())
np.savez_compressed(f.D+'halo.npz',avec=R[0],sans=R[1]); d=R[0].astype(int)-R[1]; print(c,'reflet maxi',int(d.max()),'largeur',int((d.max((0,2))>6).sum()),'px')
