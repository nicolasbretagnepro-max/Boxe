"""Cercles de hanches : le bassin dessine un grand cercle, les épaules restent au-dessus des pieds."""
from gym import *; mains()
T=2.0; END=T; CYCLE=T; TOURS=1; RALENTI=2; LENTS=1; COUPS=[]; MAIN='R'; IMP=.5; AZ=-38; VERT=[(0.,T,('centre',))]
def raw(t):
    a=2*np.pi*t/T; x,y=.095*np.sin(a),.085*np.cos(a)      # à gauche, devant (y<0), à droite, derrière
    P=dict(DEB,lfx=.185,rfx=-.185,lfa=-12.,rfa=12.,px=x,py=.110+y,pz=Z0-.052-.012*np.cos(2*a),pll=-3*np.sin(a),plf=3.+7*np.cos(a),tll=-np.degrees(np.arcsin(.78*x/.55)),tlf=5.+np.degrees(np.arcsin(.78*y/.55)),hpitch=4.,lcp=0.,rcp=0.,lb=(1,0,0),rb=(-1,0,0))
    Q=dict(P,lw=(.3,.02,-.6),rw=(-.3,.02,-.6)); return hanches_(P,solve(Q))
def pose(t): P=raw(t); return P,solve(P)
