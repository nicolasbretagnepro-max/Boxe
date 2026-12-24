"""1-2-3 : le direct charge la hanche, le crochet avant la ramène. Du long vers le court, puis on sort."""
import jab,direct,hook
from combo import *
IMP=1.36; END=2.25; MAIN='L'; PAS=.14; COUPS=[(.28,.55,'L'),(.62,.95,'R'),(1.02,1.36,'L','C','l')]
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(hook,.71,dict(lance=1,signe=1,signew=-1))],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',1.72,1.90,0,-PAS),('l',1.87,2.05,0,-PAS)])
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
