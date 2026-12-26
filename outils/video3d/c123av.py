"""1-2-3 en avançant : le pied avant entre avec le jab, le pied arrière suit et pousse le direct, le crochet part tout près. Un pas pour ressortir."""
import jab,direct,hook
from foulee import *
IMP=1.31; END=2.50; MAIN='L'; PAS=.20; COUPS=[(.28,.55,'L'),(.62,.95,'R'),(1.02,1.31,'L','C','l')]; F_=foulee([('arriere',1.72,PAS)]); POUSSE=F_.pousse()
T=F_.accompagne(enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(hook,.71,dict(lance=1,signe=1,signew=-1))],END,[('l',.29,.52,0,PAS),('r',.52,.72,0,PAS)]+F_.pas))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
