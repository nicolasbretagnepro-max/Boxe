"""Planche sur les avant-bras : coudes sous les épaules, corps droit, ventre et fesses serrés. On tient, on respire."""
from appui import *; mains()
END=3.0; CYCLE=3.0; TOURS=1; RALENTI=1; LENTS=1; SOL=1; CONTACT=1; COUPS=[]; MAIN='R'; IMP=1.; AZ=-62
HC_=.062; EY=.03; EX=.215; VERT=[(.0,3.0,('centre','buste'))]
_P=base(lww=np.array([EX-.05,EY-.272,.062]),rww=np.array([-EX+.05,EY-.272,.062]),le=(.15,1.,-.1),re=(-.15,1.,-.1),lb=(1.,0,.15),rb=(-1.,0,.15),hpitch=72.)
_o=droit(_P,HC_+.280,sy=EY)
def raw(t): b=np.sin(2*np.pi*t/3.0); P=dict(_o); P['tlf']+=.5*b; P['pz']+=.002*b; return P
def pose(t): P=raw(t); return P,solve(P)
