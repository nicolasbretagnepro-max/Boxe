"""Futuriste pour n'importe quel geste : chaque côté du corps peut s'allumer, coup par coup."""
from lookW import *
CAN=['piedL','piedR','cuisseL','cuisseR','centre','buste','epauleL','epauleR','brasL','brasR']
def canal(n):
    S=n[-1] if n.endswith(('.L','.R')) else ''
    if n.startswith(('foot','toe','lowerleg')): return 'pied'+S
    if n.startswith('upperleg'): return 'cuisse'+S
    if n.startswith(('pelvis','root','spine05','spine04')): return 'centre'
    if n.startswith(('spine03','spine02','spine01')): return 'buste'
    if n.startswith(('clavicle','shoulder01')): return 'epaule'+S
    if n.startswith(('upperarm','lowerarm','wrist')): return 'bras'+S
def poids(part):
    q=C['parts'][part]; g=np.zeros((len(q['v']),len(CAN)))
    for i,n in enumerate(names):
        c=canal(n)
        if c: g[:,CAN.index(c)]+=q['w'][:,i]
    return g
def activation2(clip,ts):
    tt=np.arange(0,clip.END+.001,.01); P=[clip.raw(t) for t in tt]; O=[clip.pose(t)[1] for t in tt]; A=np.zeros((len(tt),len(CAN)))
    der=lambda k:np.abs(np.gradient([p.get(k,0) for p in P],.01))
    for t0,imp,S in clip.COUPS:
        F=np.array([o['fist'+S] for o in O]); v=np.linalg.norm(np.gradient(F,.01,axis=0),axis=1); g=1/(1+np.exp(-(tt-t0-.02)/.02))/(1+np.exp((tt-imp-.05)/.02))
        i0,i1=int(round(t0*100)),int(round(imp*100))+1
        def fen(x,a,b):   # allumé entre a et b de la course réellement parcourue par cette zone
            q=np.cumsum(x[i0:i1]); q=q/max(q[-1],1e-9); u,w=tt[i0+np.searchsorted(q,a)],tt[min(i0+np.searchsorted(q,b),i1)]
            r=lambda z:1/(1+np.exp(-z/.010)); return r(tt-u)*r(w-tt)
        pied=fen(der('rfh')/.6+der('rfa')/150,.10,.55); bas=fen(der('pel'),.25,.72); bu=fen(der('tho'),.38,.88); ext=np.clip(np.gradient([o['elb'+S] for o in O],.01),0,None); br=fen(ext,.12,2.)   # le bras : quand le coude se déplie, pas quand le corps l'emporte
        j=tt>imp+.035; br[(tt>=imp-.02)&~j]=1; br[j]=np.exp(-((tt[j]-imp-.035)/.05)**2)
        L=[('piedR',pied),('cuisseR',np.maximum(pied,bas*.9)),('centre',bas),('buste',bu),('epaule'+S,np.maximum(bu,br)),('bras'+S,br)]
        for c,x in L: k=CAN.index(c); A[:,k]=np.maximum(A[:,k],x)
    return np.stack([np.interp(ts,tt,A[:,k]) for k in range(len(CAN))],1)
def installe(F,gm2):
    F.gw={p:poids(p) for p in('body','boots','sole')}; from scipy.spatial import cKDTree
    rest=subdiv_rest(C['parts']['shorts']['v'],C['parts']['shorts']['f'],0,0); _,i=cKDTree(C['parts']['shorts']['v']).query(rest,k=3); F.gw['short']=poids('shorts')[i].mean(1); F.g2=gm2
def allumer(F,a):
    for p,g in F.gw.items():
        ob=F.sh if p=='short' else F.o[p]; x=np.clip(g@a,0,1); ob.data.color_attributes['act'].data.foreach_set('color',np.c_[x,x,x,x*0+1].astype(np.float32).ravel())
    for m,c in((F.cm,'brasL'),(F.g2,'brasR')):
        x=float(np.clip((a[CAN.index(c)]-.22)/.48,0,1)); x=x*x*(3-2*x); n=m.node_tree.nodes['Principled BSDF']; n.inputs['Emission Color'].default_value=(*F.gl,1); n.inputs['Emission Strength'].default_value=x*F.es; n.inputs['Base Color'].default_value=(*(np.array(F.gb)*(1-x)+np.array(F.gl)*x),1)
