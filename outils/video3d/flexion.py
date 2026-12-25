"""Flexion, sous son crochet avant : les genoux plient, le buste à peine penché, la tête descend tout droit et le coup passe au-dessus. Mains hautes, les yeux sur lui."""
from duo import *
IMP=.74; END=1.55; MAIN='R'; COUPS=[]; DEF=1; COTE='droite'; AZ=84; DESCENTE=.36
f=lambda x,y,p=.55:tenue(x,y,.36,.66,.86,1.28,END,part=p)
T=defense(END,pz=f(.985,.690,.58),tlf=f(8,21),plf=f(5,9),w=f(.5,.52),tho=f(42,40),pel=f(40,38),hpitch=f(19,6),hyaw=f(8,6),rfh=f(.045,.085),lfh=f(.004,.022),lw=f(tuple(G),tuple(G+[-.035,-.09,.02])))
VERT=[(.36,.66,('cuisseL','cuisseR')),(.90,1.22,('cuisseL','cuisseR','piedR'))]
adv=adversaire('crochet_haut',.14,VISAGE,.60,'L',recul=.05)
def raw(t): return {n:f_(t) for n,f_ in T.items()}
def pose(t): return resout(T,t)
