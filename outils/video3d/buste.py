"""Rotations du buste : le bassin reste presque de face, les épaules tournent, les bras suivent avec un léger retard, relâchés."""
from gym import *; mains()
T=2.0; END=T; CYCLE=T; TOURS=1; RALENTI=2; LENTS=1; COUPS=[]; MAIN='R'; IMP=.5; AZ=-28
VERT=[(.08,.46,('buste','centre')),(.72,1.46,('buste','centre')),(1.72,1.98,('buste','centre'))]
def raw(t):
    a=2*np.pi*t/T; s=np.sin(a); d=np.sin(a-.50)-s; lh=np.sin(a-.25)   # d : retard des bras sur les épaules
    P=dict(DEB,lfx=.17,rfx=-.17,lfa=-10.,rfa=10.,pz=Z0-.040,plf=3.,tlf=5.,hpitch=5.,pel=11.*s,tho=54.*s,hyaw=32.*lh,cy=.085,lcp=6.,rcp=6.,lce=4.,rce=4.,lfk=(34.+26*d,-46.,96.,4.),rfk=(34.-26*d,-46.,96.,4.),lb=(.75,.2,.6),rb=(-.75,.2,.6),lbl=1,rbl=1); return P
def pose(t): return resoutl(raw(t))
