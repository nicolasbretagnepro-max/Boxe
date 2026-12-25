"""1-2-3-2 : le 1-2-3, puis la hanche repart et relance le direct."""
import jab,direct,hook
from combo import *
D3,D2=.71,1.20; IMP=.60+D2; END=2.75; MAIN='R'; PAS=.14; COUPS=[(.28,.55,'L'),(.62,.95,'R'),(.31+D3,.60+D3,'L','C','l'),(.27+D2,.60+D2,'R')]
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(hook,D3,dict(lance=1,signe=1,signew=-1,ajout=dict(lw={.62:(0,0,0),.75:(.11,-.10,-.04),.86:(.13,-.06,-.05),.95:(.09,-.05,-.04),1.12:(0,0,0)}))),(direct,D2,dict(signe=-1,signew=0))],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',2.16,2.34,0,-PAS),('l',2.31,2.50,0,-PAS)])
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
