"""Esquive à droite, contre son jab : les genoux fléchissent, les épaules tournent vers la droite, le poids passe sur la jambe arrière."""
from duo import *
IMP=.74; END=1.50; MAIN='R'; COUPS=[]; DEF=1; COTE='gauche'; AZ=128; DESCENTE=.16
a,b,c,d=.38,.70,.90,1.24; q=lambda x,y,p=.55:tenue(x,y,a,b,c,d,END,part=p)
T=defense(END,pel=q(40,54),tho=q(42,76),w=q(.5,.25),pz=q(.985,.895,.6),tll=q(0,-22),pll=q(0,-9),tlf=q(8,13),plf=q(5,7),rfh=q(.045,.030),lfh=q(.004,.012),hyaw=q(8,10),hpitch=q(19,21),lw=q(tuple(G),tuple(G+[-.045,-.135,.015])))
VERT=[(a,b-.02,('piedR','cuisseR')),(a+.06,b+.02,('centre','buste'))]
adv=adversaire('jab',.19,VISAGE,.55,'L',recul=-.12,cote=0)   # son jab traverse la place où était la tête
TG=dict(T,lgd=lambda t:np.array([-.2,1.,-.55]))   # quand l'épaule vient trop près, le gant avant s'écarte par là : le coup adverse passe à côté
def raw(t): return {n:f(t) for n,f in TG.items()}
def pose(t): return resout(TG,t)
