"""1-3 : la même main. Le jab l'occupe devant, le crochet passe sur le côté."""
import jab,hook
from combo import *
D3=.60; IMP=.60+D3; END=2.40; MAIN='L'; PAS=.14; DESCENTE=.08; COUPS=[(.28,.55,'L'),(.28+D3,.60+D3,'L','C','l')]
T=enchaine([(jab,0,{}),(hook,D3,{})],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',1.76,1.94,0,-PAS),('l',1.91,2.10,0,-PAS)])
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
