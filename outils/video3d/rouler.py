"""Rouler sous son crochet avant : les genoux descendent, la tête dessine un U de gauche à droite, on ressort chargé sur la jambe arrière."""
from duo import *
IMP=.74; END=1.65; MAIN='R'; COUPS=[]; DEF=1; COTE='droite'; AZ=88; DESCENTE=.36
f=lambda a,b,c,d:{0:a,.34:a,.52:b,.74:c,.96:d,1.06:d,1.42:a,END:a}
T=defense(END,w=f(.5,.60,.50,.33),pz=f(.985,.900,.700,.895),tll=f(0,9,-1,-14),pll=f(0,4,0,-5),tlf=f(8,15,27,12),plf=f(5,8,11,6),tho=f(42,33,48,70),pel=f(40,35,43,54),
 hpitch=f(19,17,8,17),hyaw=f(8,6,8,10),rfh=f(.045,.075,.085,.035),lfh=f(.004,.006,.030,.014),lw=f(tuple(G),tuple(G+[-.03,-.07,.015]),tuple(G+[-.04,-.10,.03]),tuple(G+[-.045,-.085,.015])))
VERT=[(.40,.72,('piedL','cuisseL','cuisseR')),(.70,1.00,('piedR','cuisseR')),(.60,.98,('centre','buste'))]
adv=adversaire('crochet_haut',.14,VISAGE,.60,'L',recul=.05)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
