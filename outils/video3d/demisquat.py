"""Demi-squat vers une chaise : les fesses partent en arrière, on s'arrête à mi-hauteur, talons au sol, puis on remonte."""
from gym import *; mains(); import squat as S
END=2.8; LIBRE=1; COUPS=[]; MAIN='R'; IMP=1.25; AZ=-60; RALENTI=1.; MIROIR=(1.15,1.45); FENETRE=(0,END); f=lambda a,b:K({0:a,.15:a,1.15:b,1.45:b,2.55:a,END:a})
PZ=f(Z0-.016,Z0-.225); PLF=f(2,25); TLF=f(3,23); CY=f(-.055,-.050); U=f(0,1); HP=f(4,9); VERT=[(.30,1.20,('cuisseL','cuisseR')),(1.45,2.45,('cuisseL','cuisseR','centre'))]
def raw(t):
    u=float(U(t)); m=lambda a,b:tuple(np.array(a)*(1-u)+np.array(b)*u)
    return dict(DEB,lfx=.170,rfx=-.170,lfa=-15.,rfa=15.,lka=-17.,rka=17.,pz=PZ(t),plf=PLF(t),tlf=TLF(t),hpitch=HP(t),cy=CY(t),lcp=2+8*u,rcp=2+8*u,lw=m((.24,.10,-.66),(.11,.42,-.29)),rw=m((-.24,.10,-.66),(-.11,.42,-.29)),le=m((.5,-1,-.2),(.7,-.1,-1)),re=m((-.5,-1,-.2),(-.7,-.1,-1)),lb=m((1,.1,0),(.95,.35,.2)),rb=m((-1,.1,0),(-.95,.35,.2)))
def pose(t): return resoutl(raw(t))
def objet(o,t): return dict(chaise=(0.,.50,.45,.42,-1))
