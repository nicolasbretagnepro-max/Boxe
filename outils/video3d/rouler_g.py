"""Rouler sous son crochet arrière, de droite à gauche : on ressort sur la jambe avant, chargé pour le crochet."""
from duo import *
IMP=.74; END=1.50; MAIN='L'; COUPS=[]; DEF=1; COTE='gauche'; DESCENTE=.36
f=lambda a,b,c,d:{0:a,.34:a,.52:b,.74:c,.96:d,1.00:d,1.24:a,END:a}
T=defense(END,w=f(.5,.40,.50,.64),pz=f(.985,.900,.700,.915),tll=f(0,-9,1,12),pll=f(0,-4,0,5),tlf=f(8,15,27,12),plf=f(5,8,11,6),tho=f(42,54,40,22),pel=f(40,46,38,28),
 hpitch=f(19,17,8,17),hyaw=f(8,10,8,4),rfh=f(.045,.040,.085,.075),lfh=f(.004,.012,.030,.004),lw=f(tuple(G),tuple(G+[-.04,-.08,.015]),tuple(G+[-.04,-.10,.03]),tuple(G+[-.02,-.07,.01])))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
