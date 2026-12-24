"""Rotation de cheville : la pointe reste au sol, le talon dessine un cercle. Le poids est sur l'autre jambe."""
from gym import *; mains()
T=1.5; END=T; CYCLE=T; TOURS=2; RALENTI=2; LENTS=1; COUPS=[]; MAIN='R'; IMP=.4; AZ=-8; VERT=[(0.,T,('piedL',))]
def raw(t):
    a=2*np.pi*t/T; P=dict(DEB,lfx=.185,rfx=-.085,lfy=-.02,rfy=0.,lfa=-10.-24*np.sin(a),rfa=9.,lka=-14.-5*np.sin(a),lfz=.022,lfp=47.+17*np.cos(a),pz=Z0-.028,pll=-2.5,tll=1.,plf=2.,cx=-.066,cy=-.045,lb=(1,0,0),rb=(-1,0,0),lcp=0.,rcp=0.)
    P,o=resoutl(P); return hanches_(P,o)
def pose(t): P=raw(t); return resoutl(P,2)
