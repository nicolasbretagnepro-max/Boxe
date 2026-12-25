"""1-2-3, puis rouler : après le crochet le poids est derrière ; son crochet arrière répond, on passe dessous de droite à gauche et on ressort sur la jambe avant."""
import jab,direct,hook,rouler_g
from combo import *; from duo import *
from adv123r import DR
IMP=.74+DR; END=3.00; MAIN='L'; COUPS=[(.28,.55,'L'),(.62,.95,'R'),(1.02,1.31,'L','C','l')]; COTE='gauche'; AZ=92; ADVSIM=1; DESCENTE=.36; PAS=.06; FENETRE=(.22,2.30)
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(hook,.71,dict(lance=1,signe=1,signew=-1)),(rouler_g,DR,{})],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS),('r',2.50,2.66,0,-PAS),('l',2.64,2.80,0,-PAS)])
VERT=[(.40+DR,.72+DR,('piedR','cuisseR','cuisseL')),(.72+DR,1.00+DR,('piedL','cuisseL'))]
REV=.22
_f=resout(T,.95)[1]['fistR']
BAS={0:(0,0,0),.22:(0,0,0),.44:(.075,-.04,-.13),1.58:(.075,-.05,-.14),1.82:(0,0,0),3.00:(0,0,0)}
BD={0:(-.055,0,0),.90:(-.055,0,0),1.16:(-.05,.02,-.15),1.40:(-.05,.02,-.15),1.64:(0,0,0),3.00:(0,0,0)}
adv=adversaire('adv123r',0,VISAGE,IMP,'R',retouche=dict(lw=BAS,rw=BD),face=(_f,.95),
 reel=dict(pas_adv(('l',.98,1.14,-REV),('r',1.10,1.26,-REV),('r',2.02,2.20,.22),('l',2.20,2.36,.22),('r',2.56,2.68,REV-.22),('l',2.66,2.78,REV-.22)),w={0:0.,.54:0.,.74:-.11,1.00:-.11,1.30:0.,9:0.},tlf={0:0.,.54:0.,.70:-3.,1.00:-3.,1.25:0.,9:0.}))   # le jab le fait reculer sur sa jambe arrière
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
