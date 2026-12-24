"""Grands cercles de bras vers l'avant, puis l'autre sens à faire pareil : bras tendus mais souples, épaules basses, buste immobile."""
from gym import *; mains()
T=1.5; END=T; CYCLE=T; TOURS=2; RALENTI=3; LENTS=1; COUPS=[]; MAIN='R'; IMP=.75; AZ=-50
VERT=[(.02,T-.02,('epauleL','epauleR','brasL','brasR'))]
def raw(t):
    a=2*np.pi*t/T; c,s=np.cos(a),np.sin(a)      # 0 : bras en bas ; ils montent derrière, passent au-dessus, redescendent devant
    P=dict(DEB,lfx=.15,rfx=-.15,lfa=-9.,rfa=9.,pz=Z0-.024,plf=2.,tlf=3.+2.*s,hpitch=3.,cy=-.05,upmix=0.)
    up=(1-c)/2; y=.60*(-s); z=-.60*c; x=.20+.05*np.sin(a)**2+.05*(1-up)   # course du poignet autour de l'épaule
    cp=-13*s*(1 if s>0 else .55); ce=2.+24.*up**1.4
    h=-.115; P.update(lcp=cp,rcp=cp,lce=ce,rce=ce,lw=(x+.02,y*.95+.02,z+h),rw=(-x-.02,y*.95+.02,z+h))
    e=(.55,.55*c-.1,-.45*s); P.update(le=(.9,-.35*c,-.35*s),re=(-.9,-.35*c,-.35*s)); P.update(lb=(1.,.1*s,.1),rb=(-1.,.1*s,.1)); return P
def pose(t): return resoutl(raw(t))
