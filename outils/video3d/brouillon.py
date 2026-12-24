"""Brouillon animé, rendu rapide : brouillon.py <geste> <vue> ; puis brouillon.sh assemble."""
import sys,os,importlib; from scene import *
clip=importlib.import_module(sys.argv[1]); c=sys.argv[1]
sc=reset(); sc.render.engine='BLENDER_WORKBENCH'; sc.render.resolution_x,sc.render.resolution_y=(480,720)
sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='MATERIAL'; sh.show_cavity=True; sc.display.render_aa='5'
M=dict(body=flat('b',(.55,.56,.6)),eye=flat('e',(.9,.9,.9)),boots=flat('bt',(.08,.08,.1)),sole=flat('so',(.95,.95,.95)),shorts=flat('s',(.1,.12,.2)),gloveL=flat('gl',(.85,.25,.02)),gloveR=flat('gr',(.05,.2,.7)),cuff=flat('c',(.9,.9,.9)),strap=flat('st',(.1,.1,.1)))
F=Fighter(M,sub=0); mesh('sol',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],flat('g',(.3,.31,.33)))
VW=dict(tq=((2.2,-4.9,1.35),(0,-.12,.90),74),prof=((-5.4,-.3,1.15),(0,-.28,.90),70),top=((0,-.35,6),(0,-.34,0),100))
CA={v:cam(sc,p,l,z,v) for v,(p,l,z) in VW.items()}; [os.makedirs(f'/tmp/br_{c}_{v}',exist_ok=True) for v in VW]
n=int(round(clip.END*72))
for i in range(n+1):
    F.set(clip.pose(i/72)[1])
    for v in VW: sc.camera=CA[v]; sc.render.filepath=f'/tmp/br_{c}_{v}/{i:04d}.png'; bpy.ops.render.render(write_still=True)
