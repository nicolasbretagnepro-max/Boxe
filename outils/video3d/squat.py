"""Squat lent : les fesses partent en arrière, cuisses jusqu'à l'horizontale, talons au sol, genoux dans l'axe des pieds."""
from gym import *; mains()
END=3.0; LIBRE=1; COUPS=[]; MAIN='R'; IMP=1.35; AZ=-52; RALENTI=1.; MIROIR=(1.30,1.60); FENETRE=(0,3.0)
f=lambda a,b:K({0:a,.15:a,1.30:b,1.60:b,2.75:a,END:a}); g=lambda a,m,b:K({0:a,.15:a,.70:m,1.30:b,1.60:b,2.20:m,2.75:a,END:a})
PZ=f(Z0-.016,Z0-.485); PLF=g(2,19,33); TLF=g(3,20,30); CY=f(-.055,-.050); W=K({0:(.24,.10,-.66),.15:(.24,.10,-.66),1.25:(.10,.40,-.27),1.65:(.10,.40,-.27),2.75:(.24,.10,-.66),END:(.24,.10,-.66)}); PO_=f(0,1); HP=g(4,10,8)
VERT=[(.35,1.30,('cuisseL','cuisseR','centre')),(1.55,2.60,('cuisseL','cuisseR','centre'))]
def raw(t):
    w=W(t); u=PO_(t); m=lambda a,b:tuple(np.array(a)*(1-u)+np.array(b)*u)
    return dict(DEB,lfx=.185,rfx=-.185,lfa=-17.,rfa=17.,lka=-19.,rka=19.,pz=PZ(t),plf=PLF(t),tlf=TLF(t),hpitch=HP(t),cy=CY(t),lcp=2+8*u,rcp=2+8*u,lw=tuple(w),rw=(-w[0],w[1],w[2]),le=m((.5,-1,-.2),(.7,-.1,-1)),re=m((-.5,-1,-.2),(-.7,-.1,-1)),lb=m((1,.1,0),(.95,.35,.2)),rb=m((-1,.1,0),(-.95,.35,.2)))
def pose(t): return resoutl(raw(t))
