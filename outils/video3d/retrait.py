"""Retrait, contre son jab : le poids passe derrière, le buste recule juste hors de portée. Les pieds ne bougent pas."""
from duo import *
IMP=.74; END=1.50; MAIN='R'; COUPS=[]; DEF=1; COTE='droite'; AZ=80
a,b,c,d=.40,.71,.90,1.24; q=lambda x,y,p=.55:tenue(x,y,a,b,c,d,END,part=p)
T=defense(END,w=q(.5,.27),pz=q(.985,.945),plf=q(5,0),tlf=q(8,-4),pel=q(40,45),tho=q(42,50),rfh=q(.045,.022),lfh=q(.004,.010),hpitch=q(19,14),lw=q(tuple(G),tuple(G+[-.02,-.10,.07])))
VERT=[(a,b,('piedR','cuisseR')),(a+.05,b+.03,('centre','buste'))]
adv=adversaire('jab',.19,VISAGE,.55,'L',recul=.06)   # son jab va au-delà de la place où était la tête
TG=dict(T,lgd=lambda t:np.array([1.,.6,.3]))   # quand l'épaule vient trop près, le gant avant s'écarte par là : le coup adverse passe à côté
def raw(t): return {n:f(t) for n,f in TG.items()}
def pose(t): return resout(TG,t)
