"""2-3-2 : direct, crochet avant, direct. La hanche va d'un côté, revient, repart."""
import direct,hook
from combo import *
D3,D2=.36,.85; IMP=.60+D2; END=2.10; MAIN='R'; COUPS=[(.27,.60,'R'),(.31+D3,.60+D3,'L','C','l'),(.27+D2,.60+D2,'R')]
T=enchaine([(direct,0,{}),(hook,D3,dict(lance=1,signe=1,signew=-1,ajout=dict(lw={.62:(0,0,0),.75:(.11,-.10,-.04),.86:(.13,-.06,-.05),.95:(.09,-.05,-.04),1.12:(0,0,0)}))),(direct,D2,dict(signe=-1,signew=0))],END)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
