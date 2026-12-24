"""Contrôle d'un exercice (échauffement, corde, renfo) : python verif_gym.py <geste>"""
import sys,importlib; from motion import *; from scipy.spatial import cKDTree
c=sys.argv[1]; m=importlib.import_module(c); T=getattr(m,'CYCLE',0) or m.END; dt=T/round(T/.0125); ts=np.arange(0,T+dt/2,dt); R=[m.pose(t) for t in ts]; O=[o for _,o in R]; bad=0
def r(nom,val,ok):
    global bad; bad+=not ok; print(f"{'OK    ' if ok else 'ALERTE'} {nom} : {val}")
sol=[skin(o,'sole') for o in O]; r('semelle sous le sol (cm)',round(-100*min(s[:,2].min() for s in sol),2),min(s[:,2].min() for s in sol)>-.006)
if not getattr(m,'SOL',0):
    r('jambe trop tendue (cm, négatif = pliée)',round(max(max(o['overL'],o['overR']) for o in O)*100,1),max(max(o['overL'],o['overR']) for o in O)<-.0005)
for i,S in enumerate('LR'):
    b=np.array([o['ball'+S] for o in O]); z=np.array([s[720*i:720*(i+1),2].min() for s in sol]); v=np.linalg.norm(np.gradient(b[:,:2],dt,axis=0),axis=1); p=(z<.004)&(b[:,2]<.0015); p=p&np.roll(p,1)&np.roll(p,-1); r(f'pied {S} : glisse pendant l’appui (cm/s)',round(float((v*p).max()*100),1),(v*p).max()<.12)
if getattr(m,'CYCLE',0) or getattr(m,'BOUCLE',True): r('le geste se referme (cm)',round(100*max(np.linalg.norm(O[0][n]-O[-1][n]) for n in('fistL','fistR','head','ballL','ballR')),2),max(np.linalg.norm(O[0][n]-O[-1][n]) for n in('fistL','fistR','head','ballL','ballR'))<.012)
for n,mx in(('head',45),('fistL',130),('fistR',130)):
    X=np.array([o[n] for o in O]); a=np.linalg.norm(np.gradient(np.gradient(X,dt,axis=0),dt,axis=0),axis=1)[2:-2]; r(f'à-coup {n} (m/s²)',round(float(a.max())),a.max()<mx)
B=C['parts']['body']; W=B['w']; ar=lambda S:sum(W[:,ix[n]] for n in names if n.endswith('.'+S) and n.startswith(('wrist','lowerarm','upperarm','finger','metacarpal'))); tr=np.where((ar('L')+ar('R'))<.02)[0]
dw=[max(np.linalg.norm(o['W'+s]-P[s.lower()+'ww']) for s in 'LR' if s.lower()+'ww' in P) for P,o in R if 'lww' in P or 'rww' in P] if not hasattr(m,'bascule') else []
if dw: r('main qui n’atteint pas son appui (cm)',round(max(dw)*100,1),max(dw)<.012)
if hasattr(m,'TENDUS'):   # TENDUS=[(instant, 'L', 'R' ou 'LR')] : bras d'appui tendus à ces instants
    q=[(round(float(m.pose(t)[1]['elb'+S])),t,S) for t,c_ in m.TENDUS for S in c_]; r('bras d’appui tendu (degrés, instant, côté), le plus plié',min(q),min(q)[0]>=160)
mi=9
for o in O[::3]:
    v=skin(o,'body'); tz=v[tr]; k=cKDTree(tz)
    for S in 'LR': q=o['W'+S]+(o['fist'+S]-o['W'+S])*.6; mi=min(mi,k.query(q)[0])
r('centre du poing au corps, mini (cm)',round(mi*100,1),mi>.035 or getattr(m,'CONTACT',0))
if hasattr(m,'objet') and 'corde' in m.objet(O[0],0):
    pi,tete,br=9,9,9
    for t,o,s in zip(ts,O,sol):
        q=m.objet(o,t)['corde']; v=skin(o,'body'); mil=q[8:-8]; k=cKDTree(np.concatenate([s,skin(o,'boots')])); pi=min(pi,k.query(mil)[0].min()); tete=min(tete,cKDTree(v).query(mil)[0].min())
    r('corde aux pieds, mini (cm)',round(pi*100,1),pi>.004); r('corde au corps, mini (cm)',round(tete*100,1),tete>.03)
A=[o['com'] for o in O]; print('       centre de gravité : hauteur',round(min(a[2] for a in A)*100),'à',round(max(a[2] for a in A)*100),'cm'); print(c,'->',bad,'alerte(s)')
