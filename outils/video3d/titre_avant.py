"""Titre avant calcul : titre_avant.py <geste>. Dessine le corps en blanc sur noir (1 image sur 2) et pose le titre comme final.py : une ligne « frôle » = titre à changer."""
import sys,os
c=sys.argv[1]; sys.path.insert(0,'.'); from filmF import *; from PIL import ImageDraw
sc=reset(); sc.render.engine='BLENDER_WORKBENCH'; sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='MATERIAL'; sh.show_cavity=True
M=dict(body=flat('b',(.55,.56,.6)),eye=flat('e',(.9,.9,.9)),boots=flat('bt',(.08,.08,.1)),sole=flat('so',(.95,.95,.95)),shorts=flat('s',(.1,.12,.2)),gloveL=flat('gl',(.85,.25,.02)),gloveR=flat('gr',(.05,.2,.7)),cuff=flat('c',(.9,.9,.9)),strap=flat('st',(.1,.1,.1)))
F=Fighter(M,sub=0); 0 and mesh('sol',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],flat('g',(.3,.31,.33)))
c1=cam(sc,(0,-5,1),(0,0,1),80)
for m in bpy.data.materials: m.diffuse_color=(1,1,1,1)
if ADV:
    N=dict(body=flat('b2',(.26,.20,.36)),eye=flat('e2',(.9,.9,.9)),boots=flat('bt2',(.05,.05,.08)),sole=flat('so2',(.5,.5,.6)),shorts=flat('s2',(.05,.05,.10)),gloveL=flat('gl2',(.9,.1,.5)),gloveR=flat('gr2',(.9,.1,.5)),cuff=flat('c2',(.5,.5,.6)),strap=flat('st2',(.1,.1,.1))); F2=Fighter(N,sub=0)
OB=None
for m in bpy.data.materials: m.diffuse_color=(1,1,1,1)
sh.light='FLAT'; sh.show_cavity=False; sc.render.film_transparent=True; sc.camera=c1
sc.render.resolution_x,sc.render.resolution_y=360,408; sc.render.use_border=True; sc.render.use_crop_to_border=True; sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=0,1,1-150/408,1
from titres import Titre
IM=[]; f=f'/tmp/ta_{c}{os.getpid()}.png'
for t in np.arange(0,END+.001,1/12):
    F.set(clip.pose(t)[1]); OB and OB(clip.pose(t)[1],t); ADV and F2.set(ADV(t)); p,l,z=V['corps'] or orbite(t); aim(c1,p,l); c1.data.lens=z
    sc.render.filepath=f; bpy.ops.render.render(write_still=True); a=Image.open(f).convert('RGBA').split()[3]; IM.append(a.resize((720,2*a.size[1])).crop((0,0,720,300)).convert('RGB'))
os.remove(f); T=Titre(c,IM); print(c,'une ligne' if T.duo else 'petit' if T.il==35 else 'grand','gene',round(T.gene[0],4),'|',' / '.join(T.lignes),T.ch)
G=Image.fromarray(np.max([np.asarray(i) for i in IM],0)); T.pose(G,0).save(f'w/ta_{c}.png')
