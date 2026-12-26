"""Blocage, puis jab : le gant droit arrête son crochet à la tempe ; il ressort d'un pas, le jab le suit aussitôt."""
import blocage,jab
from combo import *; from duo import *
D1=.56; IMP=.55+D1; END=2.20; MAIN='L'; CONTACT=1; COUPS=[(.28+D1,.55+D1,'L')]; COTE='droite'; AZ=98; SOL_SOMBRE=1; ADVSIM=1; PAS=0; FENETRE=(.36,1.30)
T=enchaine([(blocage,0,dict(jusque=1.06,fondu=.34)),(jab,D1,{})],END)
VERT=[(.42,.84,('brasR','epauleR')),(.62,.84,('buste',))]
RECUL=.26
_f=resout(T,IMP)[1]['fistL']
TP={0:0,.14:0,.20:.06,.40:.26,.60:.46,.68:.535,.74:.565,.84:.568,.96:.50,1.16:.34,1.40:.24,1.70:.10,1.95:0,2.20:0}   # il frappe, s'arrête sur mon gant, puis revient par le même chemin
RW={0:(0,0,0),.10:(0,0,0),.36:(-.05,.02,-.17),.60:(-.05,.02,-.17)}
def _adv(e):
    return adversaire('crochet_haut',.14,VISAGE,.60,'L',retouche=dict(rw=RW,lw={0:(0,0,0),.05:(0,0,0),.20:(.07,0,-.17),.33:(.07,0,-.14),.50:tuple(e),.60:tuple(e)}),temps=TP,face=(_f,IMP),
     reel=pas_adv(('r',.86,1.02,RECUL),('l',1.00,1.16,RECUL),('l',1.66,1.84,-RECUL),('r',1.82,2.00,-RECUL)))
ECART=np.zeros(3)
for _ in range(7):   # son gant s'arrête contre le mien, du côté extérieur
    A=_adv(ECART)(.78); d=Rz(180-0)@(resout(T,.78)[1]['fistR']+.146*nz(np.array([-.80,-.60,-.05]))-A['fistL']); ECART=ECART+np.array([d[0],-d[1],d[2]])
adv=_adv(ECART)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
