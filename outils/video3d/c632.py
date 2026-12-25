"""6-3-2 : uppercut arrière au centre, crochet avant sur le côté, direct pour finir et sortir."""
import uppercut,hook,direct
from combo import *
D3,D2=.43,.92; IMP=.60+D3; END=2.20; MAIN='R'; DESCENTE=.14; COUPS=[(.30,.64,'R','U'),(.28+D3,.60+D3,'L','C','l'),(.27+D2,.60+D2,'R')]
T=enchaine([(uppercut,0,dict(ajout=dict(rw={.40:(0,0,0),.64:(-.030,0,0),.82:(0,0,0)}))),(hook,D3,dict(lance=1,signe=1,signew=-1,ajout=dict(lw={.62:(0,0,0),.75:(.11,-.10,-.04),.86:(.13,-.06,-.05),.95:(.09,-.05,-.04),1.12:(0,0,0)}))),(direct,D2,dict(signe=-1,signew=0))],END)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
