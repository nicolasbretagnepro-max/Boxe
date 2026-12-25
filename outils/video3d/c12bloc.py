"""1-2, blocage, jab : son crochet avant répond au 1-2 et s'arrête sur le gant droit, revenu à la tempe ; il ressort, le jab le suit."""
import jab,direct,blocage
from combo import *; from duo import *
DB=.84; D1=DB+.56; IMP=.55+D1; END=2.70; MAIN='L'; CONTACT=1; COUPS=[(.28,.55,'L'),(.62,.95,'R'),(.28+D1,.55+D1,'L')]; COTE='droite'; AZ=98; SOL_SOMBRE=1; ADVSIM=1; PAS=.06; FENETRE=(.22,2.10)
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(blocage,DB,dict(jusque=DB+1.06,fondu=.34)),(jab,D1,{})],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',2.16,2.32,0,-PAS),('l',2.30,2.46,0,-PAS)])
VERT=[(.42+DB,.84+DB,('brasR','epauleR')),(.62+DB,.84+DB,('buste',))]
REV,RECUL=.22,.37
_f=resout(T,.95)[1]['fistR']
TP={0:.23,1.04:.23,1.28:.34,1.52:.535,1.58:.565,1.68:.568,1.80:.50,2.00:.34,2.24:.23,2.70:.23}
RW={0:(-.05,.02,-.17),.60:(-.05,.02,-.17)}
def _adv(e):
    return adversaire('crochet_haut',0,VISAGE,.60,'L',retouche=dict(rw=RW,lw={0:(.07,0,-.17),.34:(.07,0,-.14),.50:tuple(e),.60:tuple(e)}),temps=TP,face=(_f,.95),
     reel=dict(pas_adv(('l',1.04,1.22,-REV),('r',1.16,1.34,-REV),('r',1.70,1.86,RECUL),('l',1.84,2.00,RECUL),('l',2.24,2.36,REV-RECUL),('r',2.34,2.46,REV-RECUL)),w={0:0.,.54:0.,.74:-.11,1.00:-.11,1.30:0.,9:0.},tlf={0:0.,.54:0.,.70:-3.,1.00:-3.,1.25:0.,9:0.}))   # le jab le fait reculer sur sa jambe arrière
ECART=np.zeros(3)
for _ in range(7):
    A=_adv(ECART)(.78+DB); d=Rz(180-0)@(resout(T,.78+DB)[1]['fistR']+.146*nz(np.array([-.80,-.60,-.05]))-A['fistL']); ECART=ECART+np.array([d[0],-d[1],d[2]])
adv=_adv(ECART)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
