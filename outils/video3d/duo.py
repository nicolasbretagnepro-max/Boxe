"""Défenses : le boxeur et un adversaire. Le coup adverse arrive sur le visage si le boxeur ne bouge pas.
ADV=dict(clip='jab', dec=décalage en s, sim='jab') ; adversaire(...) donne sa pose dans le repère du boxeur."""
import importlib
from depl import *
HC=np.array([0,-.030,.085])   # centre du crâne, depuis l'articulation de la tête
def tete(o): return o['pos']['head']+o['D']['head']@HC
def place(o,a,T):
    q=tourne(o,a,(0,0)); T=np.asarray(T,float); q['pos']={n:p+T for n,p in q['pos'].items()}
    for n,x in list(q.items()):
        if n in('GL','GR'): q[n]=(x[0]+T,x[1])
        elif isinstance(x,np.ndarray) and x.shape==(3,): q[n]=x+T
    q['mf']={s:v+T for s,v in q['mf'].items()}; return q
RIP=.150   # riposte : du centre du gant au centre de la tête, au contact
def adversaire(clip,dec,but,imp,main,recul=.155,haut=0.,cote=0.,retouche=None,temps=None,face=None,reel=None):
    """but : point visé (repère du boxeur) ; recul : du centre du gant au centre de la tête. retouche : {piste:{t:écart}} en temps de l'adversaire ; temps : {t:temps de l'adversaire}, pour un coup arrêté ou retenu ;
    face=(point, instant) : place l'adversaire pour que la riposte arrive sur son visage ;
    reel : {piste:{t:écart}} dans le temps du geste (un pas en arrière pendant que son coup revient, par exemple)."""
    if clip=='jab': clip='jabpas'   # il vient toucher : son jab garde un petit pas, le nôtre se fait sur place
    m=importlib.import_module(clip) if isinstance(clip,str) else clip; R_={n:K(q) for n,q in(retouche or {}).items()}; V_={n:K(q) for n,q in(reel or {}).items()}
    def brut(t,tr=0.):
        if not R_ and not V_: return m.pose(t)[1]
        P=dict(m.raw(t)); P.update(px=0,py=0,upmix=.6)
        for n,f in R_.items(): P[n]=np.asarray(P[n],float)+np.asarray(f(t))
        for n,f in V_.items(): P[n]=np.asarray(P.get(n,0.),float)+np.asarray(f(tr))
        return balanced(P)[1]
    o=m.pose(imp)[1]; f=Rz(180)@o['fist'+main]; T=np.array([but[0]+cote-f[0],but[1]-recul-f[1],0.])
    H=K(temps) if temps else (lambda t:t-dec)
    ta=lambda t:float(min(max(H(t),0),m.END))
    if face:
        A=place(brut(ta(face[1]),face[1]),180,(0,0,0)); h=tete(A); T=np.array([face[0][0]-h[0],face[0][1]-RIP-h[1],0.])
    def adv(t): return place(brut(ta(t),t),180,T)
    adv.temps=ta; adv.nom=clip if isinstance(clip,str) else clip.__name__
    adv.T=T; adv.dz=float(o['fist'+main][2]-but[2]); adv.brut=brut; adv.dec=dec; adv.fin=m.END; return adv
O0=resout(corps({},1.),0)[1]; VISAGE=tete(O0)
def pas_adv(*L):
    """pas de l'adversaire dans le temps du geste, pour reel : [(pied, début, fin, recul)] ; recul > 0 : il s'éloigne"""
    d={}
    for s_ in 'lr':
        Y,Z={0:0.},{0:0.}; y=0.
        for p,a,b,r_ in sorted(L,key=lambda q:q[1]):
            if p==s_: Y[a]=y; y+=r_; Y[b]=y; Z[a]=0.; Z[(a+b)/2]=.012; Z[b]=0.
        Y[9.]=y; Z[9.]=0.; d[s_+'fy']=Y; d[s_+'fz']=Z
    return d
def defense(END,**p): return corps({n:K(q) for n,q in p.items()},END)
def tenue(v0,v1,a,b,c,d,END,m=None,part=.55):
    """v0, puis v1 atteint en b (départ a), tenu jusqu'à c, retour en d"""
    v0,v1=np.asarray(v0,float),np.asarray(v1,float); q={0:v0,a:v0,(a+b)/2:v0+(v1-v0)*part,b:v1,c:v1,d:v0,END:v0}
    return {round(t,3):(tuple(v) if v.ndim else float(v)) for t,v in q.items()}

def seg(p,a,b):
    u=b-a; k=np.clip((p-a)@u/(u@u),0,1); return np.linalg.norm(p-(a+k*u))
RG,RA=.075,.045   # rayons : gant, avant-bras
def degagement(o,A):
    """espace libre (cm, négatif = contact) entre les bras adverses et la tête, puis chaque gant du boxeur"""
    h=tete(o); r={'tete':9.,'gantG':9.,'gantD':9.}
    for S in 'LR':
        f,w,e=A['fist'+S],A['W'+S],A['E'+S]
        for n,p,rp in(('tete',h,.085),('gantG',o['fistL'],RG),('gantD',o['fistR'],RG)):
            q=p.copy(); f_,w_,e_=f,w,e
            if n=='tete': z=np.array([1,1,.72]); q,f_,w_,e_=q*z,f*z,w*z,e*z   # crâne plus haut que large
            r[n]=min(r[n],np.linalg.norm(q-f_)-RG-rp,seg(q,w_,e_)-RA-rp)
    return {k:v*100 for k,v in r.items()}

def suit(T,adv,S,instants,cible,tours=4):
    """règle la piste du poignet pour que le gant S soit à l'endroit voulu à ces instants. cible(o,A,t) -> centre du gant"""
    k=S.lower()+'w'; base=T[k]; E_={t:np.zeros(3) for t in instants}
    for _ in range(tours):
        for t in instants:
            o=resout(T,t)[1]; e=Rz(T['hyaw'](t)).T@(cible(o,adv(t),t)-o['fist'+S]); E_[t]=E_[t]+np.array([e[0],-e[1],e[2]])
        q={t:tuple(np.asarray(v)) for t,v in zip(base.t,base.v) if 0<=t and not instants[0]-.045<t<instants[-1]+.05}; q.update({t:tuple(np.asarray(base(t))+E_[t]) for t in instants}); T[k]=K(q)
    return T

def rejoint(T,adv,S,instants,cible,a,b,tours=6):
    """comme suit, pour un enchaînement : l'écart s'ajoute à la piste, nul avant a et après b"""
    k=S.lower()+'w'; base=T[k]; E_={t:np.zeros(3) for t in instants}
    for _ in range(tours):
        for t in instants:
            o=resout(T,t)[1]; e=Rz(T['hyaw'](t)).T@(cible(o,adv(t),t)-o['fist'+S]); E_[t]=E_[t]+np.array([e[0],-e[1],e[2]])
        q=K({-1.:(0,0,0),a:(0,0,0),**{t:tuple(v) for t,v in E_.items()},b:(0,0,0),b+3:(0,0,0)}); T[k]=lambda t,q=q:np.asarray(base(t),float)+np.asarray(q(t))
    return T

def ligne(T,S,t0,t1,tours=4,n=7):
    """le gant S va en ligne droite de sa position en t0 à celle en t1, en gardant sa vitesse d'avancée (retouche ajoutée à la piste)"""
    k=S.lower()+'w'; base=T[k]; I=np.linspace(t0,t1,n)[1:-1]; f=lambda t:resout(T,t)[1]['fist'+S]
    A,B=f(t0),f(t1); u=B-A; L=u@u; s=np.clip([(f(t)-A)@u/L for t in I],0,1); s=np.maximum.accumulate(s); E_=np.zeros((len(I),3))
    for _ in range(tours):
        for i,t in enumerate(I):
            o=resout(T,t)[1]; e=Rz(T['hyaw'](t)).T@(A+u*s[i]-o['fist'+S]); E_[i]+=[e[0],-e[1],e[2]]
        d=K({0:(0,0,0),t0:(0,0,0),**{float(t):tuple(e) for t,e in zip(I,E_)},t1:(0,0,0),9:(0,0,0)}); T[k]=(lambda d:lambda t:np.asarray(base(t))+d(t))(d)
    return T
