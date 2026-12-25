"""Ruptures de trajectoire : une articulation qui change de place d'un coup, invisible à vitesse réelle mais visible au ralenti.
On repère les pas anormaux puis on resserre l'intervalle : un vrai mouvement rétrécit avec lui, une rupture non. Usage : verif_rupture.py <geste…>"""
import sys,importlib,numpy as np; sys.path.insert(0,'.')
SEUIL=.010
def pts(o): return np.array(list(o['pos'].values())+[o['ball'+s] for s in 'LR']+[o['fist'+s] for s in 'LR']),list(o['pos'])+['plante gauche','plante droite','poing gauche','poing droit']
if __name__=='__main__':
    for g in sys.argv[1:]:
        try: c=importlib.import_module(g); T=getattr(c,'CYCLE',0) or c.END; f=lambda t:pts(c.pose(float(t))[1]); n=int(round(T*160)); ts=np.linspace(0,T,n+1); P=[f(t)[0] for t in ts]; noms=f(0)[1]
        except Exception as e: print('ERREUR',g,type(e).__name__,e); continue
        d=np.array([np.linalg.norm(b-a,axis=1) for a,b in zip(P,P[1:])]); R=[]
        for i in range(n):
            v=np.maximum(d[max(i-1,0)],d[min(i+1,n-1)]); j=int(np.argmax(d[i]-1.35*v))
            if d[i][j]<SEUIL or d[i][j]<1.35*v[j]: continue
            a,b=ts[i],ts[i+1]; A,B=P[i],P[i+1]
            while b-a>5e-5:
                m=(a+b)/2; M=f(m)[0]
                if np.linalg.norm(M[j]-A[j])>np.linalg.norm(B[j]-M[j]): b,B=m,M
                else: a,A=m,M
            s=np.linalg.norm(B-A,axis=1); k=int(s.argmax())
            if s[k]>SEUIL: R.append((round(float(a),3),round(float(s[k]*100),1),noms[k]))
        print(f"{'ALERTE' if R else 'OK    '} {g:16s}",' ; '.join(f'{x[2]} saute de {x[1]} cm à {x[0]} s' for x in R[:6]),flush=True)
