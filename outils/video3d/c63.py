"""6-3 : l'uppercut arrière monte au centre, la hanche repart et emmène le crochet avant."""
import uppercut,hook
from combo import *
D3=.43; IMP=.60+D3; END=1.72; MAIN='L'; DESCENTE=.14; COUPS=[(.30,.64,'R','U'),(.28+D3,.60+D3,'L','C','l')]
T=enchaine([(uppercut,0,dict(ajout=dict(rw={.40:(0,0,0),.64:(-.030,0,0),.82:(0,0,0)}))),(hook,D3,dict(lance=1,signe=1,signew=-1))],END)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
