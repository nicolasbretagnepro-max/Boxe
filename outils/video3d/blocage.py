"""Blocage, contre son crochet avant : le gant droit vient se coller à la tempe, coude serré, les genoux et le buste absorbent."""
from duo import *
IMP=.74; END=1.50; MAIN='R'; CONTACT=1; COUPS=[]; DEF=1; COTE='droite'; AZ=108; SOL_SOMBRE=1
a,b,c,d=.42,.66,.90,1.22; q=lambda x,y,p=.55:tenue(x,y,a,b,c,d,END,part=p); GD=np.array(jab.T['rw'](0),float)
choc=lambda x,y,z:{0:x,.52:x,.70:y,.76:z,.90:y,1.22:x,END:x}   # le coup pousse un peu : le corps cède, puis revient
T=defense(END,rw=q(tuple(GD),(-.165,.015,-.045)),re=q((-.35,.25,-1),(-.25,.55,-1)),rb=q((-.85,.5,.1),(-1,.15,.1)),
 pz=choc(.985,.955,.945),w=choc(.5,.53,.56),tho=choc(42,36,31),pel=choc(40,37,34),tll=choc(0,3,6),tlf=q(8,11),hyaw=choc(8,6,3),rcp=q(14,20),rce=q(4,12))
VERT=[(a,c-.02,('brasR','epauleR')),(.62,c-.02,('buste',)),(.62,c-.04,('cuisseL','cuisseR'))]
_o=resout(T,.72)[1]; adv=adversaire('crochet_haut',.14,_o['fistR'],.60,'L',recul=.0,cote=-.105,temps={0:0,.14:0,.68:.54,.74:.592,.84:.594,1.00:.46,1.20:.22,1.42:0})
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
