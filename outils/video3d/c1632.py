"""1-6-3-2 : jab, uppercut arrière, crochet avant, direct. La hanche va d'un côté à l'autre et charge le coup suivant."""
import jab,uppercut,hook,direct
from combo import *
D6,D3,D2=.36,.79,1.28; IMP=.60+D2; END=2.95; MAIN='R'; PAS=.14; DESCENTE=.14
COUPS=[(.28,.55,'L'),(.30+D6,.64+D6,'R','U'),(.28+D3,.60+D3,'L','C','l'),(.27+D2,.60+D2,'R')]
T=enchaine([(jab,0,{}),(uppercut,D6,dict(depuis=.58,signe=-1,signew=0,ajout=dict(rw={.40:(0,0,0),.64:(-.035,0,0),.82:(0,0,0)},rfh={.26:0,.38:.030,.52:.024,.64:0}))),
 (hook,D3,dict(lance=1,signe=1,signew=-1,ajout=dict(lw={.62:(0,0,0),.75:(.11,-.10,-.04),.86:(.13,-.06,-.05),.95:(.09,-.05,-.04),1.12:(0,0,0)}))),   # le crochet revient par la gauche, il laisse passer le direct
 (direct,D2,dict(signe=-1,signew=0))],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',2.26,2.44,0,-PAS),('l',2.41,2.60,0,-PAS)])
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
