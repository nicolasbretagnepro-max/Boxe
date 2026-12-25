"""Le short suit-il les cuisses ? Distance de chaque point du tissu simulé à sa place sur un short collé au corps, et part du tissu passée dans la jambe.
Usage : verif_short.py <geste…>. Un short tombé, retourné ou traversé par la cuisse dépasse 20 cm."""
import sys,pickle,importlib,numpy as np; sys.path.insert(0,'.')
from scene import *; from scipy.spatial import cKDTree
for g in sys.argv[1:]:
    try: S=pickle.load(open(f'sim_{g}.pkl','rb')); c=importlib.import_module(g)
    except Exception as e: print(f'{g:14s} illisible',type(e).__name__); continue
    V=S['v']; E=c.END if not getattr(c,'CYCLE',0) else c.CYCLE; n=len(C['parts']['shorts']['v']); pire=(0,0); dedans=(0,0); bp=C['parts']['body']; F=[f for f in bp['f']]
    tri=np.array([q for f in F for q in ([f[0],f[1],f[2]],[f[0],f[2],f[3]])[:len(f)-2]])
    for t in np.arange(0,E+1e-6,.08):
        i=min(int(round(t*S['fps'])),len(V)-1); o=c.pose(t)[1]; s=skin(o,'shorts'); a=V[i][:n]; d=np.linalg.norm(a-s,axis=1); q=float(np.quantile(d,.97)); pire=max(pire,(q,t))
        b=skin(o,'body'); N=np.cross(b[tri[:,1]]-b[tri[:,0]],b[tri[:,2]]-b[tri[:,0]]); vn=np.zeros_like(b); [np.add.at(vn,tri[:,k],N) for k in range(3)]; vn/=np.linalg.norm(vn,axis=1)[:,None]+1e-12
        D,j=cKDTree(b).query(a); p=((a-b[j])*vn[j]).sum(1); dedans=max(dedans,(float(((p<-.012)&(D<.10)).mean()),t))
    print(f"{'ALERTE' if pire[0]>.20 or dedans[0]>.06 else 'OK    '} {g:14s} écart du tissu {pire[0]*100:5.1f} cm à {pire[1]:.2f} s ; dans la jambe {dedans[0]*100:4.1f} % à {dedans[1]:.2f} s",flush=True)
