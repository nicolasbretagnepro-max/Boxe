"""1-2-3, puis blocage : la série finie, les mains reviennent ; son crochet avant répond et s'arrête sur le gant droit, à la tempe."""
import jab,direct,hook,blocage
from combo import *; from duo import *
DB=1.20; IMP=.74+DB; END=2.90; MAIN='R'; CONTACT=1; COUPS=[(.28,.55,'L'),(.62,.95,'R'),(1.02,1.31,'L','C','l')]; COTE='droite'; AZ=98; SOL_SOMBRE=1; ADVSIM=1; PAS=.06; FENETRE=(.22,2.10)
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(hook,.71,dict(lance=1,signe=1,signew=-1)),(blocage,DB,{})],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',2.34,2.50,0,-PAS),('l',2.48,2.64,0,-PAS)])
VERT=[(.42+DB,.84+DB,('brasR','epauleR')),(.62+DB,.84+DB,('buste',))]
REV=.22
_f=resout(T,.95)[1]['fistR']
TP={0:.23,1.42:.23,1.66:.34,1.88:.535,1.94:.565,2.04:.568,2.16:.50,2.36:.34,2.62:.16,2.80:.23,2.90:.23}   # mains basses sous le 1-2-3, puis il frappe et s'arrête sur mon gant
RW={0:(-.05,.02,-.17),.60:(-.05,.02,-.17)}
def _adv(e):
    return adversaire('crochet_haut',0,VISAGE,.60,'L',retouche=dict(rw=RW,lw={0:(.07,0,-.17),.34:(.07,0,-.14),.50:tuple(e),.60:tuple(e)}),temps=TP,face=(_f,.95),
     reel=dict(pas_adv(('l',.98,1.14,-REV),('r',1.10,1.26,-REV),('r',2.30,2.46,REV),('l',2.44,2.60,REV)),w={0:0.,.54:0.,.74:-.11,1.00:-.11,1.30:0.,9:0.},tlf={0:0.,.54:0.,.70:-3.,1.00:-3.,1.25:0.,9:0.}))   # le jab le fait reculer sur sa jambe arrière
ECART=np.zeros(3)
for _ in range(7):
    A=_adv(ECART)(.78+DB); d=Rz(180-0)@(resout(T,.78+DB)[1]['fistR']+.146*nz(np.array([-.80,-.60,-.05]))-A['fistL']); ECART=ECART+np.array([d[0],-d[1],d[2]])
adv=_adv(ECART)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
