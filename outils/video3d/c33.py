"""Crochet au corps, crochet au visage : la même main, la remontée des jambes relance la hanche."""
import corps3,hook
from combo import *
D3=.66; IMP=.70; END=2.05; MAIN='L'; DESCENTE=.26; COUPS=[(.34,.70,'L','CB','l'),(.40+D3,.60+D3,'L','C','l')]
T=enchaine([(corps3,0,{}),(hook,D3,dict(ajout=dict(lfh={.20:0,.34:.024,.46:.018,.58:0})))],END)
CAM=dict(corps=((.95,-5.,1.3),(-.03,-.05,.915),82),pieds=((2.72,-.95,.60),(.0,-.04,.125),84),dessus=None)   # même vue que le crochet avant
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
