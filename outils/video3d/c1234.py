"""1-2-3-4 : du long vers le court. Chaque rotation charge la suivante."""
import jab,direct,hook,crochet4
from combo import *
D3,D4=.71,1.18; IMP=.60+D3; END=2.75; MAIN='R'; PAS=.14; DESCENTE=.09; COUPS=[(.28,.55,'L'),(.62,.95,'R'),(.31+D3,.60+D3,'L','C','l'),(.27+D4,.62+D4,'R','C')]
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(hook,D3,dict(lance=1,signe=1,signew=-1,ajout=dict(lw={.62:(0,0,0),.75:(.11,-.10,-.04),.86:(.13,-.06,-.05),.95:(.09,-.05,-.04),1.12:(0,0,0)}))),(crochet4,D4,dict(signe=-1,signew=0))],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',2.16,2.34,0,-PAS),('l',2.31,2.50,0,-PAS)])
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
