"""Blocage, crochet avant : le gant droit arrête son crochet à la tempe, la hanche chargée à gauche repart et rend le même coup. Sa main droite est descendue pendant qu'il frappait : le crochet passe par là."""
import blocage,hook
from combo import *; from duo import *
D3=.56; IMP=1.16; END=2.05; MAIN='L'; CONTACT=1; COUPS=[(.28+D3,IMP,'L','C','l')]; COTE='droite'; AZ=98; DESCENTE=.12; FENETRE=(.36,1.30); SOL_SOMBRE=1
T=enchaine([(blocage,0,dict(jusque=1.06,fondu=.34)),(hook,D3,dict(lance=1,signe=1,signew=-1))],END)
VERT=[(.42,.84,('brasR','epauleR')),(.62,.84,('buste',))]
_f=resout(T,IMP)[1]['fistL']
TP={0:0,.14:0,.20:.06,.40:.26,.60:.46,.68:.535,.74:.565,.84:.568,.96:.50,1.16:.34,1.40:.16,1.70:0,2.05:0}   # il frappe, s'arrête sur mon gant, puis revient par le même chemin
RW={0:(0,0,0),.10:(0,0,0),.36:(-.05,.02,-.17),.60:(-.05,.02,-.17)}
def _adv(e,pres=0.):
    return adversaire('crochet_haut',.14,VISAGE,.60,'L',retouche=dict(rw=RW,lw={0:(0,0,0),.05:(0,0,0),.20:(.07,0,-.17),.33:(.07,0,-.14),.50:tuple(e),.60:tuple(e)}),temps=TP,face=(_f+np.array([0,pres,0]),IMP))
ECART=np.zeros(3)
for _ in range(7):   # son gant s'arrête contre le mien, du côté extérieur
    A=_adv(ECART)(.78); d=Rz(180-0)@(resout(T,.78)[1]['fistR']+.146*nz(np.array([-.80,-.60,-.05]))-A['fistL']); ECART=ECART+np.array([d[0],-d[1],d[2]])
adv=_adv(ECART)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
