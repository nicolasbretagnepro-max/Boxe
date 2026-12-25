"""Direct au corps, crochet au visage : le direct charge la jambe avant en bas, la remontée emmène le crochet avant."""
import corps2,hook
from combo import *
D3=.63; IMP=.60+D3; END=2.10; MAIN='L'; DESCENTE=.26; COUPS=[tuple(corps2.COUPS[0]),(.28+D3,.60+D3,'L','C','l')]
T=enchaine([(corps2,0,{}),(hook,D3,dict(signe=1,signew=-1,ajout=dict(lw={0:(0,0,0),.40:(0,0,0),.60:(.01,.03,0),.70:(.01,.02,0),.95:(0,0,0)})))],END)
CAM=dict(corps=((.95,-5.,1.3),(-.03,-.10,.915),80),pieds=((2.72,-.95,.60),(.0,-.04,.125),84),dessus=None)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
