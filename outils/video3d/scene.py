import bpy,sys,os,math,numpy as np
sys.path.insert(0,'.')
from motion import *
import mathutils
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene
def mesh(name,v,f,mat=None,uv=None,smooth=True,sub=0):
    m=bpy.data.meshes.new(name); m.from_pydata([tuple(x) for x in v],[],[tuple(int(i) for i in q) for q in f]); 
    if uv is not None:
        l=m.uv_layers.new(name='UV'); l.data.foreach_set('uv',np.array([c for q in uv for c in q],float).ravel())
    m.polygons.foreach_set('use_smooth',[smooth]*len(m.polygons)); m.update()
    o=bpy.data.objects.new(name,m); bpy.context.scene.collection.objects.link(o)
    if mat: m.materials.append(mat)
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=0 if bpy.context.scene.render.engine=='BLENDER_WORKBENCH' else sub; s.render_levels=sub
    return o
def setv(o,v): o.data.vertices.foreach_set('co',np.asarray(v,np.float32).ravel()); o.data.update()
class Fighter:
    PARTS=['body','eyeL','eyeR','boots','sole','shorts']
    def __init__(s,mats,sub=1):
        s.o={}
        for p in s.PARTS:
            q=C['parts'][p]; s.o[p]=mesh(p,q['v'],q['f'],mats.get(p) or mats.get('eye'),q['uv'],sub=sub if p in('body','shorts','boots') else 0)
        t=s.o['shorts'].modifiers.new('t','SOLIDIFY'); t.thickness=.004; t.offset=0
        s.g={}
        for S in 'LR':
            for n,(v,f) in C['gl'].items():
                v=v.copy(); f=np.asarray(f)
                if S=='L': v[:,0]*=-1; f=f[:,::-1]
                s.g[S,n]=mesh(f'{n}{S}',v,f,mats.get(n+S) or mats.get(n))
    def set(s,o,skinfix=None):
        for p in s.PARTS: setv(s.o[p],skin(o,p))
        for (S,n),ob in s.g.items():
            c,Gf=o['G'+S]; M=np.eye(4); M[:3,:3]=Gf; M[:3,3]=c+Gf[:,2]*.045; ob.matrix_world=mathutils.Matrix(M.tolist())
def cam(sc,pos,look,lens=60,name='cam'):
    c=bpy.data.cameras.new(name); c.lens=lens; c.sensor_fit='VERTICAL'; c.sensor_height=36; o=bpy.data.objects.new(name,c); sc.collection.objects.link(o); aim(o,pos,look); return o
def aim(o,pos,look):
    o.location=pos; d=mathutils.Vector(look)-mathutils.Vector(pos); o.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
def flat(name,col):
    m=bpy.data.materials.new(name); m.diffuse_color=(*col,1); return m
