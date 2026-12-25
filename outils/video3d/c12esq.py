"""1-2, esquive à droite : le direct revient, son jab arrive en réponse ; le poids repasse sur la jambe arrière et la tête sort de la ligne."""
import jab,direct,esquive_droite
from combo import *; from duo import *
DE=.78; IMP=.95; END=2.75; MAIN='R'; COUPS=[(.28,.55,'L'),(.62,.95,'R')]; COTE='gauche'; AZ=128; DESCENTE=.17; PAS=.06; ADVSIM=1; REV=.20; FENETRE=(.22,1.86); RALENTI=3.4
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(esquive_droite,DE,{})],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',2.06,2.22,0,-PAS),('l',2.19,2.35,0,-PAS)])
VERT=[(.38+DE,.68+DE,('piedR','cuisseR')),(.44+DE,.72+DE,('centre','buste'))]
_f=resout(T,IMP)[1]['fistR']
OUVRE={0:(0,0,0),.22:(0,0,0),.44:(.075,-.04,-.13),.98:(.075,-.05,-.14),1.20:(0,0,0),2.75:(0,0,0)}   # ses mains sont basses pendant le 1-2, puis son jab part de la garde
adv=adversaire('advjr',0,VISAGE,.74+DE,'L',retouche=dict(lw=OUVRE,rw={0:(-.055,0,0),2.75:(-.055,0,0)}),face=(_f,IMP),
 reel=dict(pas_adv(('l',1.26,1.44,-REV),('r',1.38,1.56,-REV),('r',1.92,2.08,REV),('l',2.06,2.22,REV)),w={0:0.,.54:0.,.74:-.11,1.00:-.11,1.30:0.,9:0.},tlf={0:0.,.54:0.,.70:-3.,1.00:-3.,1.25:0.,9:0.}))   # le jab le fait reculer sur sa jambe arrière
TG=dict(T,lgd=lambda t:np.array([-.2,1.,-.55]))
def raw(t): return {n:f(t) for n,f in TG.items()}
def pose(t): return resout(TG,t)
