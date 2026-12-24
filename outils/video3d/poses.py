# planche de poses rapides : python poses.py <geste> t1 t2 ... -> /tmp/poses_<geste>.png (profil)
import sys,os,importlib,subprocess; g=sys.argv[1]; ts=[float(x) for x in sys.argv[2:]]
from scene import *
clip=importlib.import_module(g); sc=reset(); sc.render.engine='BLENDER_WORKBENCH'; sc.render.resolution_x,sc.render.resolution_y=(360,480)
sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='MATERIAL'; sh.show_cavity=True; sc.display.render_aa='5'
src=open('brouillon.py').read().split('\n'); exec([l for l in src if l.startswith('M=dict')][0]); F=Fighter(M,sub=0)
mesh('sol',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],flat('g',(.3,.31,.33)))
P=[clip.pose(t)[1] for t in ts]; y=[(o['head'][1]+o['anL'][1])/2 for o in P]; c=sum(y)/len(y)
sc.camera=cam(sc,(-6.0,c-.6,1.0),(0,c,.92),72,'p'); f=[]
for i,o in enumerate(P): F.set(o); sc.render.filepath=f'/tmp/po_{g}_{i}.png'; bpy.ops.render.render(write_still=True); f.append(sc.render.filepath)
subprocess.run(['ffmpeg','-v','error','-y']+sum([['-i',x] for x in f],[])+['-filter_complex',f'hstack={len(f)}','-frames:v','1',f'/tmp/poses_{g}.png']); [os.remove(x) for x in f]
