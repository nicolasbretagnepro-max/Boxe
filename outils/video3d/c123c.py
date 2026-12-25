"""1-2-3 au corps : le 1-2 fait monter ses mains, les genoux descendent et le crochet passe dessous."""
import jab,direct,corps3
from combo import *
D3=.85; IMP=.70+D3; END=2.90; MAIN='L'; PAS=.14; DESCENTE=.26; COUPS=[(.28,.55,'L'),(.62,.95,'R'),(.45+D3,.70+D3,'L','CB','l')]
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(corps3,D3,dict(lance=1,signe=1,signew=-1))],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',2.26,2.44,0,-PAS),('l',2.41,2.60,0,-PAS)])
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
