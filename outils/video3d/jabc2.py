"""Jab au corps, direct au visage : le jab le force à baisser les mains, tu remontes et le direct part en haut, poussé par la jambe arrière."""
import jabcorps,direct
from combo import *
D2=.62; IMP=.60+D2; END=2.10; MAIN='R'; DESCENTE=.26; PAS=.16; COUPS=[(.28,.60,'L','DB'),(.27+D2,.60+D2,'R')]
T=enchaine([(jabcorps,0,{}),(direct,D2,{})],END,[('l',.30,.52,0,PAS),('r',.60,.78,0,PAS),('r',1.60,1.78,0,-PAS),('l',1.75,1.93,0,-PAS)])
CAM=dict(corps=((-3.75,-3.45,1.35),(-.02,-.30,.91),79),pieds=((-1.62,-2.02,.66),(.02,-.12,.135),62),dessus=None)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
