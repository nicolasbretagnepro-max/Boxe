"""Jumping jacks, jabs : quatre sauts bras et jambes (ouvert, serré, ouvert, serré), puis deux jabs légers, mains vides."""
from gym import *; mains()
T=.42; T0=.42; N=4; F1=T0+N*T; IS=(F1+.72,F1+1.18); END=F1+1.66; LIBRE=1; MAIN='L'; IMP=T0+T; AZ=-34; RALENTI=1.; FENETRE=(0,END); COUPS=[(i-.22,i,'L') for i in IS]
z_=rebond(T,.150,None); TA=z_.appui; X0,X1=.105,.330
sm=lambda x:(lambda x:x*x*(3-2*x))(min(1.,max(0.,x)))
def ouv(t):
    """0 pieds serrés, 1 pieds écartés : change seulement pendant l'envol"""
    u=(t-T0)/T; k=int(np.floor(u)); 
    if u<=0 or k>=N: return 0.,0.
    f=(u-k)*T; e=sm((f-TA)/(T-2*TA)); a,b=k%2,(k+1)%2; air=1. if TA<f<T-TA else 0.
    return a+(b-a)*e, air*np.sin(np.pi*min(1,max(0,(f-TA)/(T-2*TA))))
Zs=Z0-.020; Zb=Z0+.030; PZ_=K({0:Zs,T0-.24:Zs-.004,T0:Zb-z_.a,}); PZf=K({0:Zb-z_.a,.26:Zs,.6:Zs})
FHs=K({0:.004,T0-.18:.010,T0:.050}); FHf=K({0:.050,.24:.008,.36:.004,.9:.004}); FHp=KP({0:.050,TA*.6:.080,TA:.118,T/2:.105,T-TA:.092,T-TA*.5:.060},T)
AB=lambda t:(1-np.cos(np.pi*(t-T0)/T))/2 if T0<=t<=F1 else 0.      # 0 bras en bas, 1 au-dessus de la tête
GA=K({0:1.,.06:1.,T0-.03:0.,F1+.02:0.,F1+.40:1.,END:1.})      # 1 : mains en garde
G=np.array((.128,.225,-.150)); g2=dict(le=(.35,.2,-1),lb=(.8,.6,.1))
k=lambda a,m1,m2,v:K({0:a,**{i+d:x for i in IS for d,x in((-.22,a),(-.14,m1),(-.07,m2),(0,v),(.04,v),(.20,a))},END:a})
LW=k(tuple(G),(.105,.375,-.135),(.062,.510,-.115),(.018,.640,-.100)); LE=k(g2['le'],(.26,.12,-1),(.42,.05,-.9),(.75,0,-.65)); LB=k(g2['lb'],(.75,.5,.35),(.45,.35,.75),(.08,.2,1))
PEL=k(0.,3.,7.,9.); THO=k(0.,8.,17.,23.); CP=k(12.,14.,20.,24.); CE=k(6.,9.,16.,22.)
VERT=[(T0+.02,T0+T*2-.02,('cuisseL','cuisseR','epauleL','epauleR','brasL','brasR')),(T0+2*T+.02,F1-.04,('cuisseL','cuisseR','epauleL','epauleR','brasL','brasR'))]+[(i-.20,i+.06,('epauleL','brasL')) for i in IS]
CY_=K({0:.075,.08:.075,T0-.02:.005,F1+.02:.005,F1+.40:.075,END:.075})      # à plat : milieu du pied ; pendant les sauts : avant-pied
def raw(t):
    o,z=ouv(t); q=GA(t); a=np.radians(14+157*AB(t)); up=AB(t); R=.565+.115*up**2
    w=np.array([.195-.055*up**2+R*np.sin(a)*.97,.045+.05*np.sin(a),-.275+R*-np.cos(a)*.98]); e=np.array([1.,-.35,-.25*(1-up)+.1]); b=np.array([.5*(1-up)+.2,.9,.25])
    m=lambda A,B:np.array(A,float)*q+np.array(B,float)*(1-q); arc=np.array([.10,.10,0])*np.sin(np.pi*q)
    P=dict(DEB,lfx=X0+(X1-X0)*o,rfx=-X0-(X1-X0)*o,lfa=-8.-6*o,rfa=8.+6*o,lka=-10.-6*o,rka=10.+6*o,plf=3.,tlf=4.,hpitch=6.,cy=float(CY_(t)),pel=PEL(t),tho=THO(t))
    P['pz']=(PZ_(t) if t<T0 else PZf(t-F1) if t>F1 else Zb+z_(t-T0))-.050*o; h=FHs(t) if t<T0 else FHf(min(t-F1,.9)) if t>F1 else FHp(t-T0)
    P.update(lfh=h,rfh=h,lfz=.050*z,rfz=.050*z)
    ce,cp=2.+26.*up**1.3,2.+4*np.sin(a); P.update(lcp=float(m(CP(t),cp)),rcp=float(m(12.,cp)),lce=float(m(CE(t),ce)),rce=float(m(6.,ce)))
    s=np.array([-1,1,1]); P.update(lw=tuple(m(LW(t),w)+arc),rw=tuple((m((.120,.200,-.140),w)+arc)*s),le=tuple(m(LE(t),e)),re=tuple(m(g2['le'],e)*s),lb=tuple(m(LB(t),b)),rb=tuple(m(g2['lb'],b)*s)); return P
def pose(t): return resoutl(raw(t))
