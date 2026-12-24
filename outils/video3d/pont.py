"""Pont : couché sur le dos, on pousse dans les talons et les hanches montent jusqu'à la ligne épaules-genoux."""
from appui import *; mains('_ouvertes')
END=3.0; LIBRE=1; SOL=1; CONTACT=1; COUPS=[]; MAIN='R'; IMP=1.2; AZ=-66; RALENTI=1.; MIROIR=(1.15,1.50); FENETRE=(0,END); U=K({0:0,.20:0,1.05:1,1.55:1,2.75:0,END:0})
VERT=[(.20,1.60,('cuisseL','cuisseR','centre'))]; ZS=.105; YS=.45; HB=.22   # épaules posées ; pieds vers l'avant
def P_(v,z):
    py,tl=v; P=dict(DEB,lfx=.125,rfx=-.125,lfy=-.545,rfy=-.545,lfa=-6.,rfa=6.,lfh=.0,rfh=.0,lkd=np.array([.04,-.35,1.]),rkd=np.array([-.04,-.35,1.]),px=0.,py=py,pz=z,plf=tl-4,tlf=tl+3,hyaw=0.,hpitch=-86.,lcp=-4.,rcp=-4.,lce=0.,rce=0.,lb=(0,0,1),rb=(0,0,1),le=(1,-.6,0),re=(-1,-.6,0))
    P.update(lww=np.array([.335,-.075,.076]),rww=np.array([-.335,-.075,.076]),lgh=main_plat(1),rgh=main_plat(-1)); return P
def cale(u):
    z=.135+HB*u
    def f(v): o=solve(P_(v,z)); S=(o['SL']+o['SR'])/2; return [S[1]-YS,S[2]-ZS-.014*u]
    x=least_squares(f,[0.,-90-25*u],x_scale=[.1,10],xtol=1e-8).x; return np.r_[x,z]
_u=np.array([0,.25,.5,.75,1.]); _f=PchipInterpolator(_u,np.array([cale(u) for u in _u]))
def raw(t): u=float(U(t)); py,tl,z=_f(u); return P_((py,tl),z)
def pose(t): P=raw(t); return P,solve(P)
