"""Jab, un pas, direct : trois temps séparés. Le jab mesure sur place, le pas t'amène, le direct touche."""
import jab,direct
from foulee import *
D2=1.14; IMP=.60+D2; END=3.15; MAIN='R'; PAS=.24; COUPS=[(.28,.55,'L'),(.27+D2,.60+D2,'R')]; F_=foulee([('avant',.92,PAS),('arriere',2.28,PAS)]); POUSSE=F_.pousse(); FENETRE=(.22,2.00)
T=F_.accompagne(enchaine([(jab,0,{}),(direct,D2,{})],END,F_.pas))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
