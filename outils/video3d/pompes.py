"""Pompe au sol : corps droit de la tête aux talons, coudes à 45 degrés, la poitrine frôle le sol."""
from appui import *; mains('_ouvertes')
END=2.6; LIBRE=1; TENDUS=[(0,'LR'),(2.4,'LR')]; SOL=1; CONTACT=1; COUPS=[]; MAIN='R'; IMP=1.15; AZ=-62; RALENTI=1.; FENETRE=(0,END)
HM=.078; MX=.285; MY=.02; U=K({0:0,.12:0,1.10:1,1.28:1,2.15:0,END:0})
VERT=[(.20,1.15,('buste','epauleL','epauleR')),(1.22,2.10,('buste','brasL','brasR'))]
E_={u:(np.array([.55+.10*u,-.30,-1.]),) for u in(0,1)}
def P_(u):
    e=np.array([.62,.02,-1.]); return base(lww=np.array([MX,MY,HM]),rww=np.array([-MX,MY,HM]),lgh=main_plat(1),rgh=main_plat(-1),le=(.8,-.35,-1.),re=(-.8,-.35,-1.),lb=(.3,1.,.6),rb=(-.3,1.,.6),hpitch=66.,lcp=5.-9*u,rcp=5.-9*u)
_h=droit(P_(0),.633,sy=.035); Y0=_h['lfy']
def fp(u): return 66.+5.*u
_f=pistes((0,.25,.5,.75,1.),lambda u:droit(dict(P_(u),lfp=fp(u),rfp=fp(u),py=_h['py'],pz=_h['pz']-.2*u,tlf=_h['tlf']),.633-.378*u,yb=Y0))
def raw(t): u=float(U(t)); P=P_(u); P.update(_f(u),lfy=Y0,rfy=Y0,lfp=fp(u),rfp=fp(u)); return P
def pose(t): P=raw(t); return P,solve(P)
