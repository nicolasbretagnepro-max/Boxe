"""Assis, jabs légers : assis, pieds à plat, buste penché en arrière, ventre serré. Les poings partent l'un après l'autre, sans forcer."""
from gym import *; from scipy.optimize import least_squares; mains()
T=.52; END=2*T; CYCLE=END; TOURS=3; RALENTI=5; LENTS=1; SOL=1; DEBOUT=1.4; COUPS=[]; MAIN='L'; IMP=T/2; AZ=-62; T2=END
VERT=[(.02,T2-.02,('ventre',)),(T*.18,T*.62,('epauleL','brasL')),(T*1.18,T*1.62,('epauleR','brasR'))]
kp=lambda a,m1,m2,v:KP({0:a,T*.18:a,T*.32:m1,T*.41:m2,T*.50:v,T*.56:v,T*.76:m1,T*.95:a,T2-.02:a},T2)
LW=kp((.130,.215,-.140),(.105,.360,-.150),(.062,.500,-.130),(.020,.620,-.115)); LE=kp((.35,.2,-1),(.26,.12,-1),(.42,.05,-.9),(.75,0,-.65)); LB=kp((.8,.6,.1),(.75,.5,.35),(.45,.35,.75),(.08,.2,1))
A=kp(0.,.35,.75,1.); PZ_=.092
def raw(t):
    a,b=A(t),A(t-T); d=a-b; s=np.array([-1,1,1])
    return dict(DEB,lfx=.135,rfx=-.135,lfy=-.56,rfy=-.56,lfa=-7.,rfa=7.,lkd=np.array([.10,-.35,1.]),rkd=np.array([-.10,-.35,1.]),px=0.,py=0.,pz=PZ_,plf=-36.,tlf=-31.,pel=2.*d,tho=17.*d,hyaw=0.,hpitch=2.,
      lcp=10+11*a,rcp=10+11*b,lce=5+14*a,rce=5+14*b,lw=tuple(LW(t)),rw=tuple(LW(t-T)*s),le=tuple(LE(t)),re=tuple(LE(t-T)*s),lb=tuple(LB(t)),rb=tuple(LB(t-T)*s))
def pose(t): P=raw(t); return P,solve(P)
