"""1-2, puis pas de côté : les deux poings reviennent, puis le pied gauche s'écarte et le droit suit. On n'est plus en face."""
import jab,direct
from combo import *
IMP=.95; END=2.75; MAIN='R'; PAS=.18; COUPS=[(.28,.55,'L'),(.62,.95,'R')]; POUSSE=[(1.18,1.42,'R')]; FENETRE=(.22,1.72)
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0))],END,[('l',.30,.50,0,.14),('r',.56,.71,0,.14),('l',1.24,1.42,PAS,0),('r',1.40,1.58,PAS,0),('r',2.06,2.26,-PAS,-.14),('l',2.23,2.44,-PAS,-.14)])
CAM=dict(corps=((-3.75,-3.45,1.35),(.03,-.24,.91),79),pieds=((-1.50,-2.10,.68),(.07,-.10,.135),58),dessus=None)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
