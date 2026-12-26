"""Jab au corps, jab au visage : le premier fait baisser sa garde, tu remontes et le second part aussitôt, de la même main."""
import jabcorps,jab
from combo import *
D2=.72; IMP=.60; END=1.85; MAIN='L'; DESCENTE=.26; PAS=0; COUPS=[(.28,.60,'L','DB'),(.28+D2,.55+D2,'L')]
T=enchaine([(jabcorps,0,{}),(jab,D2,dict(ajout=dict(rfh={.10:0,.30:.040,.38:.050,.46:.030,.62:0})))],END)
CAM=dict(corps=((-3.75,-3.45,1.35),(-.02,-.30,.91),79),pieds=((-1.62,-2.02,.66),(.02,-.12,.135),62),dessus=None)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
