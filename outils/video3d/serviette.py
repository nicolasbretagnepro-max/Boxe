"""Tirage de serviette : tendue devant la poitrine, on tire vers l'extérieur cinq secondes, épaules basses, puis on relâche."""
from gym import *; mains()
T=7.0; END=T; CYCLE=T; TOURS=1; RALENTI=1; LENTS=0; COUPS=[]; MAIN='R'; IMP=2.4; AZ=-26; VERT=[(.45,5.55,('epauleL','epauleR','brasL','brasR','buste'))]; LG=.475
U=KP({0:0.,.35:0.,.85:1.,3.0:1.04,5.2:1.,5.75:0.,6.8:0.},T)
def raw(t):
    u=float(U(t)); P=dict(DEB,lfx=.135,rfx=-.135,lfa=-9.,rfa=9.,pz=Z0-.026,plf=2.,tlf=5.-4.5*u,hpitch=7.-3*u,cy=-.045,lcp=16.-12*u,rcp=16.-12*u,lce=2.,rce=2.)
    for s,sg in(('l',1),('r',-1)): P[s+'ww']=np.array([sg*(.160+.0475*u),-.400+.035*u,1.270+.02*u]); P[s+'gh']=repere((-sg*.10+sg*.16*u,-1,-.05),(sg*.10,0,1)); P[s+'e']=(sg*(.6+.35*u),-.1,-1.+.35*u)
    return P
def pose(t): return resoutl(raw(t))
def objet(o,t):
    p=[]
    for S,sg in(('L',1),('R',-1)): c,G=o['G'+S]; p.append((c+G[:,2]*.075-G[:,1]*.022,sg))
    a,b=p[0][0],p[1][0]; x=nz(a-b); d=float(np.linalg.norm(a-b)); f=np.sqrt(max(.375*d*(LG-.05-d),0)); s=np.linspace(0,1,25)[:,None]; m=a+(b-a)*s-np.array([0,0,1.])*f*4*s*(1-s); w=np.array([0,0,-1.])
    bout=lambda q,sg:np.array([q+x*sg*.10+w*.055,q+x*sg*.075+w*.022,q+x*sg*.045]); return dict(serviette=np.r_[bout(a,1),m,bout(b,-1)[::-1]])
