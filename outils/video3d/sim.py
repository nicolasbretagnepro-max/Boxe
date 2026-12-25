"""Simulation du short : 150 images/s de mouvement réel -> sim_<clip>.pkl (sommets par instant).
MIROIR=(a,b) dans un geste : pause au point bas. Le short se simule en deux fois, de debout vers cette pause (l'aller, puis le retour à l'envers),
et on passe de l'un à l'autre pendant la pause : sinon le tissu remonté sur les cuisses reste froissé une fois debout.
DEBOUT=s dans un geste : le boxeur part de debout et prend sa position de départ en s secondes, avec un sol sous lui. Sans cela, un short calculé directement
sur un corps très plié (assis) commence dans le ventre et les cuisses, puis tombe du mauvais côté.
VENTRE=1 dans un geste : hanches pliées à plus de 80°, le ventre ne pince plus le tissu et un ressort (TENU, 6 par défaut) le garde sur la cuisse."""
import sys,time,os; from scene import *; import importlib
cl=sys.argv[1]; clip=importlib.import_module(cl); FPS=150; WARM=.7; TAIL=.35; SENS=sys.argv[2] if len(sys.argv)>2 else ''; MI=getattr(clip,'MIROIR',None)
if MI and not SENS:
    import subprocess,pickle; P=[subprocess.Popen([sys.executable,'-W','ignore',sys.argv[0],cl,s]) for s in('aller','retour')]; assert not any([p.wait() for p in P]),'simulation'
    A,R=[pickle.load(open(f'sim_{cl}_{s}.pkl','rb')) for s in('aller','retour')]; n=int((clip.END+TAIL)*FPS)+1; e=int(clip.END*FPS); out=[]
    for i in range(n):
        t=min(i,e)/FPS; u=np.clip((t-MI[0])/(MI[1]-MI[0]),0,1); u=u*u*(3-2*u); a=A['v'][min(i,len(A['v'])-1)]; b=R['v'][min(max(e-i,0),len(R['v'])-1)]; out.append(a if u==0 else b if u==1 else a*(1-u)+b*u)
    pickle.dump(dict(fps=FPS,v=np.array(out,np.float32),f=A['f']),open(f'sim_{cl}.pkl','wb')); [os.remove(f'sim_{cl}_{s}.pkl') for s in('aller','retour')]; print('sim aller et retour',len(out)); sys.exit()
FIN=clip.END if not SENS else MI[1]+.05 if SENS=='aller' else clip.END-MI[0]+.05
n=int((WARM+FIN+(0 if SENS else TAIL))*FPS)+(1 if SENS else 0); ts=[min(max(i/FPS-WARM,0),clip.END) for i in range(n)]
if SENS=='retour': ts=[clip.END-t for t in ts]
if getattr(clip,'CYCLE',0) and not SENS: ts=[(i/FPS-WARM)%clip.CYCLE for i in range(n)]   # geste répété : le tissu arrive déjà en mouvement
LEV=getattr(clip,'DEBOUT',0) if not SENS else 0
if LEV:
    from motion import solve; from gym import DEB; P0=dict(clip.pose(0)[0]); L_=int(LEV*FPS); ts=[-2+i/L_ for i in range(L_)]+ts; n+=L_
    def leve(t):
        u=t+2; u=u*u*(3-2*u); return solve({k:(v if k not in DEB and k not in('px','py') else (np.asarray(DEB.get(k,0.),float)*(1-u)+np.asarray(v,float)*u if np.ndim(v) else DEB.get(k,0.)*(1-u)+v*u)) for k,v in P0.items()})
poses={}
for t in ts:
    k=round(t,5)
    if k not in poses: poses[k]=leve(t) if LEV and t<0 else clip.pose(t)[1]
def pc2(path,frames):
    import struct
    a=np.asarray(frames,np.float32)
    with open(path,'wb') as f: f.write(b'POINTCACHE2\0'+struct.pack('<iiffi',1,a.shape[1],1.,1.,a.shape[0])); a.tofile(f)
sc=reset(); sc.render.fps=FPS; sc.frame_start=1; sc.frame_end=n; sc.gravity=(0,0,-9.81)
bp=C['parts']['body']; sh=C['parts']['shorts']
bodyV={k:skin(o,'body') for k,o in poses.items()}; shV={k:skin(o,'shorts') for k,o in poses.items()}
PLI={}
if getattr(clip,'VENTRE',0):   # hanches très pliées : le ventre du collisionneur se creuse avec la flexion (0 à 80°, tout à 120°), sinon il pince le tissu contre la cuisse et le fait passer à travers
    r=bp['v']; lis=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1)); w_=lis((r[:,2]-.90)/.07)*lis((.02-r[:,1])/.06)*(np.abs(r[:,0])<.24); C['parts']['creux']=dict(bp,v=r+np.c_[0*w_,w_*.11,0*w_])
    for k,o in poses.items():
        H_=(o['hipL']+o['hipR'])/2; T_=(o['SL']+o['SR'])/2-H_; K_=o['knL']-o['hipL']; f_=180-np.degrees(np.arccos(np.clip(T_@K_/np.linalg.norm(T_)/np.linalg.norm(K_),-1,1))); p_=float(lis((f_-80)/40)); PLI[k]=p_
        if p_>0: bodyV[k]=bodyV[k]*(1-p_)+skin(o,'creux')*p_
# collisionneur : bassin et cuisses seulement
zr=bp['v'][:,2]; keep=(zr>.45)&(zr<1.25)&(np.abs(bp['v'][:,0])<.36); m=-np.ones(len(zr),int); m[keep]=np.arange(keep.sum())
bf=[[m[i] for i in f] for f in bp['f'] if all(keep[i] for i in f)]
NOM=cl+('_'+SENS if SENS else ''); D0=round(ts[0],5); pc2(f'/tmp/b_{NOM}.pc2',[bodyV[round(t,5)][keep] for t in ts]); pc2(f'/tmp/s_{NOM}.pc2',[shV[round(t,5)] for t in ts])
B=mesh('corps',bodyV[D0][keep],bf); S=mesh('short',shV[D0],sh['f'])
def cache(o,p):
    c=o.modifiers.new('c','MESH_CACHE'); c.cache_format='PC2'; c.filepath=p; c.frame_start=1; c.play_mode='SCENE'; c.interpolation='NONE'; c.forward_axis='POS_Y'; c.up_axis='POS_Z'
cache(B,f'/tmp/b_{NOM}.pc2'); cache(S,f'/tmp/s_{NOM}.pc2')
co=B.modifiers.new('col','COLLISION'); B.collision.thickness_outer=.006; B.collision.cloth_friction=4
if LEV:   # le sol
    F_=mesh('sol',np.array([[-2,-2,-.003],[2,-2,-.003],[2,2,-.003],[-2,2,-.003]],float),[[0,1,2,3]]); F_.modifiers.new('col','COLLISION'); F_.collision.thickness_outer=.003; F_.collision.cloth_friction=8
g=S.vertex_groups.new(name='pin'); h=sh['h']
for i,x in enumerate(h): g.add([i],float(np.clip(1-(x-.10)/.10,0,1)),'REPLACE')
S.modifiers.new('sub','SUBSURF').levels=1
c=S.modifiers.new('cl','CLOTH'); q=c.settings; q.quality=7; q.mass=.22; q.vertex_group_mass='pin'; q.tension_stiffness=12;q.compression_stiffness=12;q.shear_stiffness=4;q.bending_stiffness=.12; q.air_damping=1.5; q.tension_damping=8;q.compression_damping=8;q.shear_damping=8
c.collision_settings.collision_quality=3; c.collision_settings.distance_min=.006; c.collision_settings.use_self_collision=False
if PLI:   # au plus fort du pli, le tissu est tenu près de la cuisse (ressort nul le reste du temps), sinon il lâche et reste en boule ensuite
    for i,x in enumerate(h):
        if x>=.10: g.add([i],max(float(np.clip(1-(x-.10)/.10,0,1)),.5),'REPLACE')
    for i,t in enumerate(ts): q.pin_stiffness=float(getattr(clip,'TENU',6.))*PLI[round(t,5)]; q.keyframe_insert('pin_stiffness',frame=i+1)
c.point_cache.frame_start=1; c.point_cache.frame_end=n
t0=time.time(); out=[]
for f in range(1,n+1):
    sc.frame_set(f); e=S.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); a=np.empty(len(e.vertices)*3,np.float32); e.vertices.foreach_get('co',a); out.append(a.reshape(-1,3))
    if f==1: faces=[tuple(p.vertices) for p in e.polygons]
out=np.array(out)[int(WARM*FPS)+(L_ if LEV else 0):]
# hauteur et côté par sommet (pour la ceinture et les bandes), subdivisés comme le maillage

import pickle; pickle.dump(dict(fps=FPS,v=out.astype(np.float32),f=faces),open(f'sim_{NOM}.pkl','wb'))
print('sim',round(time.time()-t0,1),'s',out.shape,'mouvement max par image',np.abs(np.diff(out,axis=0)).max())
