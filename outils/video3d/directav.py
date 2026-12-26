"""Un pas, puis le direct : le pied avant se pose d'abord, le pied arrière suit et se cale, puis il pousse le direct. Un pas pour revenir."""
import direct
from foulee import *
D2=.40; IMP=.60+D2; END=2.45; MAIN='R'; PAS=.24; COUPS=[(.27+D2,.60+D2,'R')]; F_=foulee([('avant',.24,PAS),('arriere',1.56,PAS)]); POUSSE=F_.pousse(); FENETRE=(.16,1.26)
T=F_.accompagne(enchaine([(direct,D2,{})],END,F_.pas))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
