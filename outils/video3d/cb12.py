"""Jab au corps, puis 1-2 : le premier jab fait baisser sa garde, tu remontes, et le 1-2 part au visage."""
import jabcorps,jab,direct
from combo import *
D1=.72; D2=D1+.35; IMP=.60+D2; END=2.30; MAIN='R'; DESCENTE=.26; PAS=0; COUPS=[(.28,.60,'L','DB'),(.28+D1,.55+D1,'L'),(.27+D2,.60+D2,'R')]
T=enchaine([(jabcorps,0,{}),(jab,D1,dict(ajout=dict(rfh={.10:0,.30:.040,.38:.050,.46:.030,.62:0}))),(direct,D2,dict(signe=-1,signew=0))],END)
CAM=dict(corps=((-3.75,-3.45,1.35),(-.02,-.30,.91),79),pieds=((-1.62,-2.02,.66),(.02,-.12,.135),62),dessus=None)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
