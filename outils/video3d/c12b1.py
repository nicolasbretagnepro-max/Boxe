"""1-2 au visage, puis jab au corps : le 1-2 lui monte les mains, les genoux descendent et le jab touche dessous, puis on ressort."""
import jab,direct,jabcorps
from combo import *
D3=.86; IMP=.60+D3; END=2.85; MAIN='L'; DESCENTE=.26; PAS=.14; COUPS=[(.28,.55,'L'),(.62,.95,'R'),(.28+D3,.60+D3,'L','DB')]
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(jabcorps,D3,{})],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',2.06,2.24,0,-PAS),('l',2.21,2.39,0,-PAS)])
CAM=dict(corps=((-3.75,-3.45,1.35),(-.02,-.30,.91),79),pieds=((-1.62,-2.02,.66),(.02,-.12,.135),62),dessus=None)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
