import sys,os; from scene import *; import importlib
clip=importlib.import_module(sys.argv[1]); times=[float(x) for x in sys.argv[2].split(',')]; views=sys.argv[3].split(','); out=sys.argv[4]
sc=reset(); sc.render.engine='BLENDER_WORKBENCH'; sc.render.resolution_x=int(os.environ.get('RX',300)); sc.render.resolution_y=int(os.environ.get('RY',480))
sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='MATERIAL'; sh.show_cavity=True; sh.show_shadows=False
M=dict(body=flat('b',(.62,.42,.32)),eye=flat('e',(.9,.9,.9)),boots=flat('bt',(.08,.08,.1)),sole=flat('so',(.95,.95,.95)),shorts=flat('s',(.1,.12,.2)),gloveL=flat('gl',(.75,.05,.05)),gloveR=flat('gr',(.05,.2,.7)),cuff=flat('c',(.9,.9,.9)),strap=flat('st',(.1,.1,.1)))
F=Fighter(M,sub=0)
g=flat('g',(.3,.31,.33)); mesh('sol',[(-3,-3,0),(3,-3,0),(3,3,0),(-3,3,0)],[(0,1,2,3)],g)
VW=dict(face=((.75,-5,1.25),(0,0,.93),82),front=((0,-5,1.2),(0,0,.93),82),prof=((5,-.4,1.2),(0,-.1,.93),82),profR=((-5,-.4,1.2),(0,-.1,.93),82),tq=((3.3,-3.8,1.5),(0,-.05,.93),82),dos=((1.6,4.7,1.5),(0,0,.93),82),top=((0,-.12,6),(0,-.11,0),120),pieds=((1.6,-2.2,.7),(0,0,.16),95),tete=((1.2,-2.2,1.6),(0,-.1,1.5),75))
sc.camera=cam(sc,*VW['face'][:2]); i=0
from PIL import Image
W,H=sc.render.resolution_x,sc.render.resolution_y; sheet=Image.new('RGB',(W*len(times),H*len(views)))
for c,t in enumerate(times):
    F.set(clip.pose(t)[1])
    for rr,v in enumerate(views):
        p,l,z=VW[v]; aim(sc.camera,p,l); sc.camera.data.lens=z
        sc.render.filepath=f'/tmp/prev_{os.getpid()}.png'; bpy.ops.render.render(write_still=True); sheet.paste(Image.open(sc.render.filepath).convert('RGB'),(c*W,rr*H))
sheet.save(out)
