"""Petits cercles d'épaules : elles montent vers les oreilles, reculent, descendent, reviennent. Les bras pendent, relâchés."""
from gym import *; mains()
T=1.6; END=T; CYCLE=T; TOURS=2; RALENTI=2; LENTS=1; COUPS=[]; MAIN='R'; IMP=.8; AZ=-30; HAUT=2; VERT=[(.02,T-.02,('epauleL','epauleR'))]
def raw(t):
    a=2*np.pi*t/T; c,s=np.cos(a),np.sin(a); ce=8.-13.*c; cp=-1.-13.*s     # bas, puis monte en reculant, haut, puis redescend par l'avant
    k=(16.+8*s,-74.-1.5*c,162.,10.); return dict(DEB,lfx=.13,rfx=-.13,lfa=-9.,rfa=9.,pz=Z0-.002,hpitch=4.,cy=.088,tlf=3.-1.2*s,lcp=cp,rcp=cp,lce=ce,rce=ce,lfk=k,rfk=k,upmix=0.)
def pose(t): return resoutl(raw(t))
