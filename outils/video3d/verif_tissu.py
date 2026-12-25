"""Contrôle du short simulé : froissement (plis serrés) image par image, et retour à la forme de départ. verif_tissu.py <geste...>"""
import sys,pickle,importlib,numpy as np
def froisse(v,f):
    """part des arêtes où le tissu se replie de plus de 75 degrés, pour chaque image de v"""
    q=np.array([x[:4] if len(x)>3 else (*x,x[2]) for x in f]); E={}
    for i,x in enumerate(f):
        for a,b in zip(x,x[1:]+x[:1]): E.setdefault((min(a,b),max(a,b)),[]).append(i)
    p=np.array([x for x in E.values() if len(x)==2]); out=[]
    for u in v: n=np.cross(u[q[:,2]]-u[q[:,0]],u[q[:,3]]-u[q[:,1]]); n/=np.linalg.norm(n,axis=1)[:,None]+1e-9; out.append(float(((n[p[:,0]]*n[p[:,1]]).sum(1)<.26).mean()*1000))
    return np.array(out)
if __name__=='__main__':
    for c in sys.argv[1:]:
        d=pickle.load(open(f'sim_{c}.pkl','rb')); clip=importlib.import_module(c); pas=6; v=d['v'][::pas]; r=froisse(v,[tuple(x) for x in d['f']]); T=np.arange(len(v))*pas/d['fps']; n=int(clip.END*d['fps'])
        k=r.argmax(); e=np.linalg.norm(d['v'][min(n,len(d['v'])-1)]-d['v'][0],axis=1)*100
        print(f"{c:14s} plis serrés (pour mille) : départ {r[0]:.1f}, au pire {r[k]:.1f} à {T[k]:.2f} s, fin {r[min(n//pas,len(r)-1)]:.1f} | short à la fin contre le départ : {np.percentile(e,95):.1f} cm (95 %), {e.max():.1f} max")
