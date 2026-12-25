"""Jab, uppercut arrière : le jab fait entrer d'un pas et lui monte les mains, les genoux fléchissent et la main droite passe dessous."""
import jab,uppercut
from combo import *
D6=.40; IMP=.64+D6; END=2.15; MAIN='R'; PAS=.14; DESCENTE=.14; COUPS=[(.28,.55,'L'),(.30+D6,.64+D6,'R','U')]
T=enchaine([(jab,0,{}),(uppercut,D6,dict(depuis=.58,signe=-1,signew=0,ajout=dict(rw={.36:(0,0,0),.60:(-.035,0,0),.78:(0,0,0)},rfh={.22:0,.34:.030,.48:.024,.60:0})))],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',1.52,1.70,0,-PAS),('l',1.67,1.85,0,-PAS)])
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
