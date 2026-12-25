"""Pompe mains sur une chaise calée : même corps droit qu'au sol, moins de charge."""
from appui import *; mains('_ouvertes')
END=2.6; LIBRE=1; TENDUS=[(0,'LR'),(2.4,'LR')]; SOL=1; CONTACT=1; COUPS=[]; MAIN='R'; IMP=1.15; AZ=-62; RALENTI=1.; FENETRE=(0,END)
HA=.45; HM=HA+.078; MX=.185; MY=.02; U=K({0:0,.12:0,1.10:1,1.28:1,2.15:0,END:0}); VERT=[(.20,1.15,('buste','epauleL','epauleR')),(1.22,2.10,('buste','brasL','brasR'))]
def P_(u): return base(lww=np.array([MX,MY,HM]),rww=np.array([-MX,MY,HM]),lgh=main_plat(1),rgh=main_plat(-1),le=(.8,-.35,-1.),re=(-.8,-.35,-1.),lb=(.3,1.,.6),rb=(-.3,1.,.6),hpitch=40.+4*u,lcp=5.-9*u,rcp=5.-9*u)
fp=lambda u:46.+9.*u
_h=droit(dict(P_(0),lfp=46.,rfp=46.,tlf=50.,plf=50.,py=.55,pz=.75,lfy=1.25),HM+.525,sy=.205); Y0=_h['lfy']
def cible(u): return HM+.525-.279*u
_f=pistes((0,.25,.5,.75,1.),lambda u:droit(dict(P_(u),lfp=fp(u),rfp=fp(u),py=_h['py'],pz=_h['pz']-.18*u,tlf=_h['tlf']),cible(u),yb=Y0))
def raw(t): u=float(U(t)); P=P_(u); P.update(_f(u),lfy=Y0,rfy=Y0,lfp=fp(u),rfp=fp(u)); return P
def pose(t): P=raw(t); return P,solve(P)
def objet(o,t): return dict(chaise=(0.,-.168,HA,.47,'devant'))
