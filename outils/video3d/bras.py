"""Grands cercles de bras vers l'avant, puis l'autre sens à faire pareil : bras souples, épaules basses, buste immobile.
Derrière, les bras passent par le côté : une épaule ne recule que d'une trentaine de degrés quand le bras est à l'horizontale."""
from gym import *; mains()
T=1.5; END=T; CYCLE=T; TOURS=2; RALENTI=3; LENTS=1; COUPS=[]; MAIN='R'; IMP=.75; AZ=-50
VERT=[(.02,T-.02,('epauleL','epauleR','brasL','brasR'))]
def raw(t):
    a=2*np.pi*t/T; c,s=np.cos(a),np.sin(a)      # 0 : bras en bas ; ils montent sur le côté, un peu en arrière, passent au-dessus, redescendent devant
    P=dict(DEB,lfx=.15,rfx=-.15,lfa=-9.,rfa=9.,pz=Z0-.004,plf=2.,tlf=3.+2.*s,hpitch=3.,cy=.088,upmix=0.)
    up=(1-c)/2; d=np.array([.27+.215*s+.355*s*s,-.60*s+.29*s*s,-c]); d/=np.linalg.norm(d)      # direction du bras : dehors, devant, haut
    az=float(np.degrees(np.arctan2(d[1],d[0]))); el=float(np.degrees(np.arcsin(d[2])))
    cp=-11*s*(1 if s>0 else .55); ce=2.+24.*up**1.4; w=((1+s)/2)**2
    k=(az,el,163.-5*w,12.*w); P.update(lcp=cp,rcp=cp,lce=ce,rce=ce,lfk=k,rfk=k,lb=(1.,-1.*w,.1),rb=(-1.,-1.*w,.1)); return P
def pose(t): return resoutl(raw(t))
