"""1-2-3, sur place : le direct charge la hanche, le crochet avant la ramène. Les pieds pivotent, ils ne se déplacent pas."""
import jab,direct,hook
from combo import *
IMP=1.31; END=2.00; MAIN='L'; PAS=0; COUPS=[(.28,.55,'L'),(.62,.95,'R'),(1.02,1.31,'L','C','l')]
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(hook,.71,dict(lance=1,signe=1,signew=-1))],END)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
