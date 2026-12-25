"""Les deux mains ouvertes se traversent-elles ? python w/mains_croix.py <geste> <t...> : profondeur de pénétration la plus grande et écart le plus petit, en mm."""
import bpy,sys,importlib,numpy as np
from mathutils.bvhtree import BVHTree; from mathutils import Vector
m=importlib.import_module(sys.argv[1]); import motion as M
def mains(o):
    v=M.skin(o,'body'); return v
B=M.C["parts"]["body"]
def prep(o):
    global F,I
    v=M.skin(o,'body'); X={S:(v-o['G'+S][0]) for S in 'LR'}
    f=[tuple(q) for q in B['f']]; I={}
    for S in 'LR':
        z=X[S]@o['G'+S][1]; I[S]=np.where(B['w'][:,M.ix['wrist.'+S]]>.6)[0]
    return v,f
def mesure(o):
    v,f=prep(o); r={}
    for S,T in(('L','R'),('R','L')):
        s=set(I[S].tolist()); fs=[q for q in f if all(i in s for i in q)]; idx={i:k for k,i in enumerate(I[S])}; b=BVHTree.FromPolygons([Vector(v[i]) for i in I[S]],[[idx[i] for i in q] for q in fs])
        d=[]
        for i in I[T]:
            c,n,_,h=b.find_nearest(Vector(v[i])); d.append((-1 if (Vector(v[i])-c).dot(n)<0 else 1)*h)
        d=np.array(d)*1000; r[T]=(d.min(),(d<-1).sum())
    return r
if __name__=='__main__':
    for t in map(float,sys.argv[2:]):
        o=m.pose(t)[1]; r=mesure(o); print(t,' '.join(f"points de la main {k} : {a:6.1f} mm, {n} dedans" for k,(a,n) in r.items()))
