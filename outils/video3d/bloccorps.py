"""Blocage au corps, contre son crochet avant au foie : le buste tourne et se tasse vers la droite, le coude droit descend fermer les côtes. Les mains ne quittent pas le visage."""
import corps3
from duo import *
IMP=.80; END=1.60; MAIN='R'; COUDE=("R","L",.78,.90); COUPS=[]; DEF=1; COTE='droite'; AZ=72; DESCENTE=.13
a,b,c,d=.42,.70,.94,1.30; q=lambda x,y,p=.55:tenue(x,y,a,b,c,d,END,part=p); GD=np.array(jab.T['rw'](0),float)
choc=lambda x,y,z:{0:x,a:x,.70:y,.82:z,.96:y,d:x,END:x}   # le coup pousse un peu : le corps cède, puis revient
T=defense(END,tho=choc(42,20,24),pel=choc(40,31,33),tll=choc(0,-9,-7),tlf=choc(8,13,13),plf=q(5,7),pz=choc(.985,.915,.910),w=choc(.5,.47,.50),hyaw=q(8,3),hpitch=q(19,23),rfh=q(.045,.060),
 rw=q(tuple(GD),tuple(GD+[.012,.004,-.012])),re=q((-.35,.25,-1),(-.24,.10,-1)),rcp=q(14,10),rce=q(4,-2),lw=q(tuple(G),tuple(G+[-.03,-.09,.03])))
VERT=[(a,c,('brasR','epauleR')),(a+.04,c-.04,('centre','buste')),(a,b,('cuisseR','cuisseL'))]
_o=resout(T,.80)[1]; _p=_o['E'+'R']*.80+_o['W'+'R']*.20
adv=adversaire('corps3',.10,_p,.70,'L',recul=.09,cote=-.008,temps={0:0,.10:0,.70:.61,.77:.668,.80:.672,.90:.674,1.10:.50,1.32:.24,1.58:0,1.60:0})
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
