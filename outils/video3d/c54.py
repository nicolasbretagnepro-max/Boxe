"""Uppercut avant, crochet arrière : la main gauche monte entre ses gants, la hanche libérée repart de l'autre côté et le crochet arrière passe sur le côté."""
import uppercut5,crochet4
from combo import *
D4=.50; IMP=.62+D4; END=1.95; MAIN='R'; DESCENTE=.13; COUPS=[(.30,.65,'L','U','l'),(.27+D4,.62+D4,'R','C')]
T=enchaine([(uppercut5,0,{}),(crochet4,D4,dict(signe=-1,signew=0))],END)
CAM=dict(corps=((-.95,-5.,1.3),(-.03,-.10,.915),82),pieds=((-1.62,-2.02,.66),(.015,-.05,.135),70),dessus=None)   # de face : les deux coudes pliés se voient
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
