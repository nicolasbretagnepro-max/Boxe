"""Esquive à gauche, contre son direct : les genoux fléchissent, les épaules tournent vers la gauche, la tête sort juste à l'extérieur de son bras."""
from duo import *
IMP=.74; END=1.50; MAIN='L'; COUPS=[]; DEF=1; COTE='gauche'; DESCENTE=.16
a,b,c,d=.38,.70,.90,1.24; q=lambda x,y,p=.55:tenue(x,y,a,b,c,d,END,part=p)
T=defense(END,pel=q(40,16),tho=q(42,4),w=q(.5,.69),pz=q(.985,.900,.6),tll=q(0,21),pll=q(0,8),tlf=q(8,13),plf=q(5,7),rfh=q(.045,.105),rfa=q(50,34),hyaw=q(8,2),hpitch=q(19,21))
VERT=[(a,b-.02,('piedL','cuisseL')),(a+.06,b+.02,('centre','buste'))]
adv=adversaire('direct',.14,VISAGE,.60,'R')
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
