"""Mains nues, poings fermés, pour l'échauffement et la corde : le corps complet du modèle d'origine, doigts repliés -> mains.pkl. python mains.py"""
import numpy as np,pickle
exec(open('char.py').read().split("compact(keep,'body')")[0])
from scipy.spatial.transform import Rotation as Rt
nz=lambda v:v/np.linalg.norm(v)
C_=pickle.load(open('char.pkl','rb')); V2=V.copy()
kids={n:[m for m in names if rb[m]['parent']==n] for n in names}
def bouge(n,R,c):
    """tourne un os et tout ce qui le suit"""
    ids=[n]; 
    for q in ids: ids+=kids[q]
    k=[ix[q] for q in ids]; w=W[:,k].sum(1); m=w>0; V2[m]+=w[m,None]*((V2[m]-c)@(R.T-np.eye(3)))
    for q in k: head[q]=c+R@(head[q]-c); tail[q]=c+R@(tail[q]-c)
import sys; OUV='ouvertes' in sys.argv
for S,sg in(('L',1),('R',-1)):
    if OUV: break
    w=head[ix['wrist.'+S]].copy(); m=lambda f,k:head[ix[f'finger{f}-{k}.{S}']].copy()
    d=nz((m(2,1)+m(3,1)+m(4,1)+m(5,1))/4-w); lat=nz(m(2,1)-m(5,1)); dos=nz(np.cross(lat,d))*sg   # dos de la main
    if dos@np.array([sg*.75,0,.66])<0: dos=-dos
    print(S,'dos',dos.round(2),'direction',d.round(2))
    for f,an in((2,(68,88,38)),(3,(74,92,44)),(4,(78,92,44)),(5,(78,84,36))):
        for k,a in zip((1,2,3),an):
            c=m(f,k); u=nz(tail[ix[f'finger{f}-{k}.{S}']]-c); ax=nz(np.cross(u,-dos)) if k==1 else ax   # plie vers la paume
            if k==1: ax=nz(ax*.55+nz(np.cross(d,-dos))*.45)
            bouge(f'finger{f}-{k}.{S}',Rt.from_rotvec(np.radians(a)*ax).as_matrix(),c)
    for k,(a,v) in enumerate(((42,(-.5,-1,.9)),(34,(-1,-.5,.9)),(46,(-1,.1,.3))),1):   # pouce : passe devant les doigts. v = (côté pouce, dos, doigts)
        c=m(1,k); u=nz(tail[ix[f'finger1-{k}.{S}']]-c); b=nz(v[0]*lat+v[1]*dos+v[2]*d); ax=nz(np.cross(u,b)); bouge(f'finger1-{k}.{S}',Rt.from_rotvec(np.radians(a)*ax).as_matrix(),c)
f=[q for q in body if np.mean([foot[a[0]] for a in q])<.9]
V[:]=V2; W2=W.copy()
for S in 'LR':
    k=[ix[n] for n in names if n.endswith('.'+S) and ('finger' in n or 'metacarpal' in n)]; W[:,ix['wrist.'+S]]+=W[:,k].sum(1); W[:,k]=0
compact(f,'body'); p=parts['body']; pickle.dump(p,open('mains_ouvertes.pkl' if OUV else 'mains.pkl','wb')); print(p['v'].shape,len(p['f']))
