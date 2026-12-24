"""Rotations des poignets : avant-bras immobiles devant soi, les poings dessinent des cercles, épaules basses."""
from gym import *; mains()
T=1.5; END=T; CYCLE=T; TOURS=2; RALENTI=2; LENTS=1; COUPS=[]; MAIN='R'; IMP=.4; AZ=-28; MAINS=-38; VERT=[(0.,T,('brasL','brasR'))]
def raw(t):
    a=2*np.pi*t/T; P=dict(DEB,lfx=.13,rfx=-.13,lfa=-9.,rfa=9.,pz=Z0-.022,hpitch=9.,cy=-.045,lcp=4.,rcp=4.,lce=0.,rce=0.)
    for s,sg in(('l',1),('r',-1)):
        d=nz(np.array([-sg*.16+sg*.52*np.sin(a),-1.,.10+.52*np.cos(a)])); P[s+'ww']=np.array([sg*.165,-.335,1.115]); P[s+'gh']=repere(d,(sg*.92,0,.38)); P[s+'e']=(sg*.35,-.25,-1)
    return P
def pose(t): return resoutl(raw(t))
