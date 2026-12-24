"""Simulation du short : 180 images/s de mouvement réel -> sim_<clip>.npz (sommets par instant)"""
import sys,time; from scene import *; import importlib
cl=sys.argv[1]; clip=importlib.import_module(cl); FPS=150; WARM=.7; TAIL=.35
n=int((WARM+clip.END+TAIL)*FPS); ts=[min(max(i/FPS-WARM,0),clip.END) for i in range(n)]
if getattr(clip,'CYCLE',0): ts=[(i/FPS-WARM)%clip.CYCLE for i in range(n)]   # geste répété : le tissu arrive déjà en mouvement
poses={}
for t in ts:
    k=round(t,5)
    if k not in poses: poses[k]=clip.pose(t)[1]
def pc2(path,frames):
    import struct
    a=np.asarray(frames,np.float32)
    with open(path,'wb') as f: f.write(b'POINTCACHE2\0'+struct.pack('<iiffi',1,a.shape[1],1.,1.,a.shape[0])); a.tofile(f)
sc=reset(); sc.render.fps=FPS; sc.frame_start=1; sc.frame_end=n; sc.gravity=(0,0,-9.81)
bp=C['parts']['body']; sh=C['parts']['shorts']
bodyV={k:skin(o,'body') for k,o in poses.items()}; shV={k:skin(o,'shorts') for k,o in poses.items()}
# collisionneur : bassin et cuisses seulement
zr=bp['v'][:,2]; keep=(zr>.45)&(zr<1.25)&(np.abs(bp['v'][:,0])<.36); m=-np.ones(len(zr),int); m[keep]=np.arange(keep.sum())
bf=[[m[i] for i in f] for f in bp['f'] if all(keep[i] for i in f)]
pc2(f'/tmp/b_{cl}.pc2',[bodyV[round(t,5)][keep] for t in ts]); pc2(f'/tmp/s_{cl}.pc2',[shV[round(t,5)] for t in ts])
B=mesh('corps',bodyV[0.0][keep],bf); S=mesh('short',shV[0.0],sh['f'])
def cache(o,p):
    c=o.modifiers.new('c','MESH_CACHE'); c.cache_format='PC2'; c.filepath=p; c.frame_start=1; c.play_mode='SCENE'; c.interpolation='NONE'; c.forward_axis='POS_Y'; c.up_axis='POS_Z'
cache(B,f'/tmp/b_{cl}.pc2'); cache(S,f'/tmp/s_{cl}.pc2')
co=B.modifiers.new('col','COLLISION'); B.collision.thickness_outer=.006; B.collision.cloth_friction=4
g=S.vertex_groups.new(name='pin'); h=sh['h']
for i,x in enumerate(h): g.add([i],float(np.clip(1-(x-.10)/.10,0,1)),'REPLACE')
S.modifiers.new('sub','SUBSURF').levels=1
c=S.modifiers.new('cl','CLOTH'); q=c.settings; q.quality=7; q.mass=.22; q.vertex_group_mass='pin'; q.tension_stiffness=12;q.compression_stiffness=12;q.shear_stiffness=4;q.bending_stiffness=.12; q.air_damping=1.5; q.tension_damping=8;q.compression_damping=8;q.shear_damping=8
c.collision_settings.collision_quality=3; c.collision_settings.distance_min=.006; c.collision_settings.use_self_collision=False
c.point_cache.frame_start=1; c.point_cache.frame_end=n
t0=time.time(); out=[]
for f in range(1,n+1):
    sc.frame_set(f); e=S.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); a=np.empty(len(e.vertices)*3,np.float32); e.vertices.foreach_get('co',a); out.append(a.reshape(-1,3))
    if f==1: faces=[tuple(p.vertices) for p in e.polygons]
out=np.array(out)[int(WARM*FPS):]
# hauteur et côté par sommet (pour la ceinture et les bandes), subdivisés comme le maillage
E0=shV[0.0]; 
import pickle; pickle.dump(dict(fps=FPS,v=out.astype(np.float32),f=faces),open(f'sim_{cl}.pkl','wb'))
print('sim',round(time.time()-t0,1),'s',out.shape,'mouvement max par image',np.abs(np.diff(out,axis=0)).max())
