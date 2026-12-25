"""Enchaînements : somme des coups déjà réglés, décalés dans le temps. Chaque coup s'écrit comme un écart à la garde ;
le retour d'un coup se fond donc dans le départ du suivant, sans temps mort."""
from depl import *
DT=.005; _C={}; TRONC=('w','pz','pel','tho','tlf','tll','plf','pll'); PIEDS=('lfx','lfy','lfz','rfx','rfy','rfz')
def lin(ts,V): V=np.asarray(V,float); V=V[:,None] if V.ndim==1 else V; return lambda t:(lambda x:x if len(x)>1 else float(x[0]))(np.array([np.interp(t,ts,V[:,k]) for k in range(V.shape[1])]))
def ecarts(m):
    """écarts à la garde, échantillonnés ; un bras donné par ses angles est converti en position de poignet"""
    if m.__name__ in _C: return _C[m.__name__]
    ts=np.arange(0,m.END+DT/2,DT); R=[m.raw(t) for t in ts]; D={}
    for n in R[0]:
        if n in('lfk','rfk'): continue
        D[n]=np.array([np.atleast_1d(np.asarray(p[n],float)) for p in R])
    for s in 'lr':
        if s+'fk' not in R[0]: continue
        W,E_=[],[]
        for t in ts:
            P,o=m.pose(t); S=s.upper(); d=Rz(P['hyaw']).T@(o['W'+S]-o['pos']['head']); W.append((d[0],-d[1],d[2])); u=nz(o['W'+S]-o['S'+S]); q=o['E'+S]-o['S'+S]; q=q-u*(q@u); Dt=lean(P['tlf'],P['tll'])@Rz(P['tho']); q=Dt.T@nz(q); E_.append((q[0],-q[1],q[2]))
        D[s+'w']=np.array(W); D[s+'e']=np.array(E_)
    G_={n:np.atleast_1d(np.asarray(GARDE[n],float)) for n in GARDE}
    for n in D:
        ref=D[n][0] if n in('le','re','lb','rb') else G_.get(n,np.zeros(D[n].shape[1])); D[n]=D[n]-ref
        if n in('lw','rw','le','re'): D[n]=D[n]-D[n][0]
        elif n in('lfh','rfh'):   # un geste qui part d'un talon un peu plus haut que la garde (crochet) ne fait pas sauter le pied quand il s'ajoute au précédent
            e=lambda x:(lambda u:u*u*(3-2*u))(np.clip(x/.2,0,1))[:,None]; D[n]=D[n]-D[n][0]*(1-e(ts))-D[n][-1]*e(ts-ts[-1]+.2)
    _C[m.__name__]=(ts,D); return ts,D
def enchaine(L,END,pas=(),lever=.012,**plus):
    """L : [(module, décalage, options)] ; options : signe=+1/-1 (rotation dans un seul sens : le coup précédent a déjà chargé), sauf=(pistes ignorées), jusque=temps où le coup s'efface, depuis=temps où il prend effet, gain={piste:facteur}, ajout={piste:{t:écart}}"""
    ts=np.arange(0,END+DT/2,DT); base=trajet(list(pas),END,lever); S={}; mini={}
    for m,dec,op in L:
        tm,D=ecarts(m); a=np.ones_like(ts)
        if 'jusque' in op: j=op['jusque']; a=np.clip((j-ts)/op.get('fondu',.10)+.5,0,1); a=a*a*(3-2*a)
        if op.get('lance'):   # le coup précédent a déjà chargé la hanche : on entre directement dans la phase de frappe
            b=np.clip((ts-dec-.20)/.22,0,1); a=a*b*b*(3-2*b)
        b=np.clip((ts-op.get('depuis',-9))/.14+.5,0,1); tard=a*b*b*(3-2*b)   # la charge du corps attend que le coup précédent ait touché
        for n,V in D.items():
            if n in op.get('sauf',()) or (n in PIEDS and not op.get('pieds')): continue
            v=np.stack([np.interp(ts-dec,tm,V[:,k],left=0,right=0) for k in range(V.shape[1])],1)*(tard if n in TRONC else a)[:,None]*op.get('gain',{}).get(n,1.)
            if op.get('signe') and n in('pel','tho','w'): s=op['signe']*(1 if n!='w' else op.get('signew',0)); v=np.maximum(v,0) if s>0 else np.minimum(v,0) if s<0 else v
            if n=='pz': mini[n]=np.minimum(mini.get(n,0*v),v)
            else: S[n]=S.get(n,0)+v
        for n,q in op.get('ajout',{}).items(): f=K(q); S[n]=S.get(n,0)+np.array([np.atleast_1d(f(t-dec)) for t in ts])   # retouche locale, en temps du coup
    S.update(mini); T={}
    for n,g in GARDE.items(): g=np.atleast_1d(np.asarray(g,float)); T[n]=lin(ts,g+S.get(n,np.zeros((len(ts),len(g)))))
    for n in PIEDS:
        b=np.array([base[n](t) for t in ts])[:,None]; T[n]=lin(ts,b+S.get(n,0))
    for n in('lfh','rfh'): f=T[n]; T[n]=(lambda f:lambda t:max(0.,f(t)))(f)
    for n,f in plus.items(): T[n]=f if callable(f) else K(f)
    return T
class rejoue:
    """un geste rejoué à une autre allure (arrêté sur un gant, puis ramené par le même chemin) : temps={t: instant du geste}. S'emploie comme un geste dans enchaine."""
    def __init__(s,nom,m,temps): s.__name__,s.m,s.f,s.END=nom,m,K(temps),max(temps)
    def raw(s,t): return s.m.raw(float(np.clip(s.f(t),0,s.m.END)))
    def pose(s,t): return s.m.pose(float(np.clip(s.f(t),0,s.m.END)))
