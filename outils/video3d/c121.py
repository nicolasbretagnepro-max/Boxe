"""1-2-1 : on entre avec le jab, on sort avec le dernier jab, qui part en même temps que le pied arrière recule."""
import jab,direct,jabrec
from combo import *
IMP=1.38; END=2.30; MAIN='L'; PAS=.14; COUPS=[(.28,.55,'L'),(.62,.95,'R'),(1.11,1.38,'L','D','l')]; POUSSE=[(1.07,1.29,'L')]
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(jabrec,.83,dict(gain=dict(lw=1.05),jusque=1.80,fondu=.20))],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',1.10,1.29,0,-PAS),('l',1.43,1.61,0,-PAS)])
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
