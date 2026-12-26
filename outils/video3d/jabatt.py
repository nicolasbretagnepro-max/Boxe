"""Jab, une pause, direct : le jab revient, on attend un instant en garde, puis le direct part d'un coup."""
import jab,direct
from combo import *
D2=1.05; IMP=.60+D2; END=2.40; MAIN='R'; PAS=0; COUPS=[(.28,.55,'L'),(.27+D2,.60+D2,'R')]; FENETRE=(.22,1.94)
T=enchaine([(jab,0,{}),(direct,D2,{})],END)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
