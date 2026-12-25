"""Blocage, puis 1-2-3 : le gant droit arrête son crochet à la tempe ; il ressort d'un pas, le 1-2 le suit, il revient, et le crochet avant part de la hanche que le direct a chargée."""
import blocage,jab,direct,hook
from combo import *; from duo import *
D1=.56; D2=D1+.38; D3=D2+.36; IMP=.60+D3; END=2.85; MAIN='L'; CONTACT=1; COUPS=[(.28+D1,.55+D1,'L'),(.27+D2,.60+D2,'R'),(.31+D3,.60+D3,'L','C','l')]; COTE='droite'; AZ=98; SOL_SOMBRE=1; ADVSIM=1; PAS=.03; FENETRE=(.36,2.06)
T=enchaine([(blocage,0,dict(jusque=1.06,fondu=.34)),(jab,D1,{}),(direct,D2,dict(signe=-1,signew=0)),(hook,D3,dict(lance=1,signe=1,signew=-1))],END,[('l',.30+D1,.50+D1,0,PAS),('r',.56+D1,.71+D1,0,PAS),('r',2.26,2.42,0,-PAS),('l',2.40,2.56,0,-PAS)])
VERT=[(.42,.84,('brasR','epauleR')),(.62,.84,('buste',))]
RECUL,REV=.32,.30
_f=resout(T,.60+D2)[1]['fistR']
TP={0:0,.14:0,.20:.06,.40:.26,.60:.46,.68:.535,.74:.565,.84:.568,.96:.50,1.16:.34,1.40:.28,1.98:.23,2.25:.12,2.50:0,2.85:0}
RW={0:(0,0,0),.04:(0,0,0),.20:(-.05,.02,-.17),.60:(-.05,.02,-.17)}
def _adv(e):
    return adversaire('crochet_haut',.14,VISAGE,.60,'L',retouche=dict(rw=RW,lw={0:(0,0,0),.05:(0,0,0),.20:(.07,0,-.17),.33:(.07,0,-.14),.50:tuple(e),.60:tuple(e)}),temps=TP,face=(_f,.60+D2),
     reel=pas_adv(('r',.86,1.02,RECUL),('l',1.00,1.16,RECUL),('l',1.56,1.72,-REV),('r',1.68,1.84,-REV),('r',2.40,2.52,REV-RECUL),('l',2.50,2.62,REV-RECUL)))
ECART=np.zeros(3)
for _ in range(7):
    A=_adv(ECART)(.78); d=Rz(180-0)@(resout(T,.78)[1]['fistR']+.146*nz(np.array([-.80,-.60,-.05]))-A['fistL']); ECART=ECART+np.array([d[0],-d[1],d[2]])
adv=_adv(ECART)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
