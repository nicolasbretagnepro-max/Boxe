"""3-4 : le crochet avant charge la hanche droite, le crochet arrière la libère. Deux coups courts, sur place."""
import hook,crochet4
from combo import *
D4=.46; IMP=.62+D4; END=1.90; MAIN='R'; DESCENTE=.09; COUPS=[(.27,.60,'L','C','l'),(.27+D4,.62+D4,'R','C')]
T=enchaine([(hook,0,dict(ajout=dict(lw={.62:(0,0,0),.75:(.11,-.10,-.04),.86:(.13,-.06,-.05),.95:(.09,-.05,-.04),1.12:(0,0,0)}))),(crochet4,D4,dict(signe=-1,signew=0))],END)
CAM=dict(corps=((-.95,-5.,1.3),(-.03,-.10,.915),82),pieds=((-1.62,-2.02,.66),(.015,-.05,.135),70),dessus=None)   # de face : les deux coudes pliés se voient
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
