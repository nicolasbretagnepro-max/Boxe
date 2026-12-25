"""Blocage, puis 1-2 : le gant droit arrête son crochet à la tempe ; il ressort d'un pas, le jab le suit, et la main qui bloquait part en direct."""
import blocage,jab,direct
from combo import *; from duo import *
D1=.56; D2=D1+.38; IMP=.60+D2; END=2.55; MAIN='R'; CONTACT=1; COUPS=[(.28+D1,.55+D1,'L'),(.27+D2,.60+D2,'R')]; COTE='droite'; AZ=98; SOL_SOMBRE=1; ADVSIM=1; PAS=.03; FENETRE=(.36,1.70)
T=enchaine([(blocage,0,dict(jusque=1.06,fondu=.34)),(jab,D1,{}),(direct,D2,dict(signe=-1,signew=0))],END,[('l',.30+D1,.50+D1,0,PAS),('r',.56+D1,.71+D1,0,PAS),('r',1.86,2.04,0,-PAS),('l',2.01,2.19,0,-PAS)])
VERT=[(.42,.84,('brasR','epauleR')),(.62,.84,('buste',))]
RECUL=.32
_f=resout(T,IMP)[1]['fistR']
TP={0:0,.14:0,.20:.06,.40:.26,.60:.46,.68:.535,.74:.565,.84:.568,.96:.50,1.16:.34,1.40:.28,1.68:.23,1.95:.12,2.20:0,2.55:0}   # il frappe, s'arrête sur mon gant, puis revient par le même chemin, les mains encore basses
RW={0:(0,0,0),.10:(0,0,0),.36:(-.05,.02,-.17),.60:(-.05,.02,-.17)}
def _adv(e):
    return adversaire('crochet_haut',.14,VISAGE,.60,'L',retouche=dict(rw=RW,lw={0:(0,0,0),.05:(0,0,0),.20:(.07,0,-.17),.33:(.07,0,-.14),.50:tuple(e),.60:tuple(e)}),temps=TP,face=(_f,IMP),
     reel=pas_adv(('r',.86,1.02,RECUL),('l',1.00,1.16,RECUL),('l',1.98,2.14,-RECUL),('r',2.12,2.28,-RECUL)))
ECART=np.zeros(3)
for _ in range(7):   # son gant s'arrête contre le mien, du côté extérieur
    A=_adv(ECART)(.78); d=Rz(180-0)@(resout(T,.78)[1]['fistR']+.146*nz(np.array([-.80,-.60,-.05]))-A['fistL']); ECART=ECART+np.array([d[0],-d[1],d[2]])
adv=_adv(ECART)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
