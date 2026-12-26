# paires de gestes qui se ressemblent trop : distance moyenne entre squelettes, chaque geste ramene a 40 instants, calage libre (DTW)
import sys,importlib,numpy as np; sys.path.insert(0,'.')
from multiprocessing import Pool
G=[l.split()[0] for l in open('/home/user/Boxe/outils/video3d/gestes.txt') if l.strip() and l[0]!='#']; G=list(dict.fromkeys(G))
KEY=['headC','EL','WL','ER','WR','hipL','hipR','kneeL','kneeR','ballL','ballR','SL','SR']
def lit(g):
    try:
        c=importlib.import_module(g); T=getattr(c,'CYCLE',0) or c.END; O=[c.pose(float(t))[1] for t in np.linspace(0,T,40)]
        def plat(o):
            r={}
            for k,v in o.items():
                if isinstance(v,dict): r.update(plat(v))
                else:
                    try: a=np.asarray(v,float)
                    except Exception: continue
                    if a.shape==(3,): r[k]=a
            return r
        P=[plat(o) for o in O]; ks=[k for k in KEY if k in P[0]] if len([k for k in KEY if k in P[0]])>=8 else sorted(P[0])
        return g,np.array([[o[k] for k in ks] for o in P]),ks
    except Exception as e: return g,None,str(e)
def d(a,b):
    C=np.linalg.norm(a[:,None]-b[None],axis=-1).max(-1); n,m=C.shape; D=np.full((n+1,m+1),9e9); D[0,0]=0
    for i in range(n):
        for j in range(max(0,i-9),min(m,i+10)): D[i+1,j+1]=C[i,j]+min(D[i,j],D[i,j+1],D[i+1,j])
    return D[n,m]/n
if __name__=='__main__':
    with Pool(4) as p: R=p.map(lit,G,chunksize=4)
    ok=[(g,a) for g,a,k in R if a is not None]; print('non lus',[(g,k[:40]) for g,a,k in R if a is None]); print({tuple(k) for g,a,k in R if a is not None})
    n=ok[0][1].shape; ok=[x for x in ok if x[1].shape==n]; out=[]
    for i in range(len(ok)):
        for j in range(i): out.append((d(ok[i][1],ok[j][1]),ok[j][0],ok[i][0]))
    out.sort(); print(len(ok),'gestes'); 
    for x in out[:60]: print(f"{100*x[0]:5.1f} cm  {x[1]:12s} {x[2]}")
