"""Rebond simple à la corde, pieds joints : petits sauts sur la plante, les poignets tournent la corde."""
from gym import *
mains(); T=11/24; END=T; CYCLE=T; COUPS=[]; MAIN='R'; IMP=0; z_=rebond(T,.130,None); TA=z_.appui
f=lambda d:KP(d,T)
FH=f({0:.050,TA*.55:.070,TA:.100,T/2:.092,T-TA:.082,T-TA*.5:.060}); FZ=f({0:0,TA:0,TA+.028:.022,T/2:.038,T-TA-.028:.024,T-TA:0})
VERT=[(TA*.20,TA+.02,('piedL','piedR'))]
def raw(t):
    a=2*np.pi*(t/T-.5); c,s=np.cos(a),np.sin(a); y=.045+.016*np.sin(a); h=-.640-.016*np.cos(a)   # petit cercle des poignets
    fz=FZ(t) if TA<t%T<T-TA else 0.
    return dict(DEB,lfx=.075,rfx=-.075,lfh=FH(t),rfh=FH(t),lfz=fz,rfz=fz,pz=Z0+.037+z_(t),plf=3.,tlf=3.,hpitch=6.,cy=-.012,lw=(.335,y,h),rw=(-.335,y,h),le=(.35,-1,-.35),re=(-.35,-1,-.35),lb=(.25,-.35,-1),rb=(-.25,-.35,-1))
def pose(t): return resoutl(raw(t))
def objet(o,t): return dict(corde=corde(o,t/T-.48),poignees=bouts(o))
