"""1-2 au corps : le jab au visage l'occupe, puis les genoux descendent et le direct touche au ventre."""
import jab,corps2
from combo import *
D2=.40; IMP=.64+D2; END=2.40; MAIN='R'; PAS=.14; DESCENTE=.27; COUPS=[(.28,.55,'L'),(.30+D2,.64+D2,'R','DB')]
T=enchaine([(jab,0,{}),(corps2,D2,dict(depuis=.56,signe=-1,signew=0,ajout=dict(rfh={.24:0,.36:.030,.50:.022,.62:0})))],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',1.80,1.98,0,-PAS),('l',1.95,2.13,0,-PAS)])
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
