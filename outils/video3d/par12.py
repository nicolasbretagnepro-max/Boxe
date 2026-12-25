"""Parade, puis 1-2 : la main arrière dévie son jab et revient à la joue, le jab part par-dessus, le direct suit."""
import parade,jab,direct
from combo import *; from duo import *
D1=.54; D2=D1+.37; IMP=.60+D2; END=2.35; MAIN='R'; CONTACT=1; COUPS=[(.28+D1,.55+D1,'L'),(.27+D2,.60+D2,'R')]; COTE='droite'; AZ=70; PAS=.03; FENETRE=(.46,1.62); RALENTI=3.6
T=enchaine([(parade,0,{}),(jab,D1,{}),(direct,D2,dict(signe=-1,signew=0))],END,[('l',.84,1.04,0,PAS),('r',1.10,1.24,0,PAS),('r',1.84,1.98,0,-PAS),('l',1.95,2.10,0,-PAS)])
VERT=[(.54,.78,('brasR','epauleR'))]
_f=resout(T,IMP)[1]['fistR']
adv=adversaire('jab',.19,VISAGE,.55,'L',retouche=dict(rw={0:(-.055,0,0),1.5:(-.055,0,0)},lw={0:(0,0,0),.50:(0,0,0),.575:(-.080,-.01,-.125),.66:(-.095,-.02,-.150),.80:(-.095,-.02,-.150),1.0:(.04,-.08,-.19),1.14:(.05,-.08,-.18),1.36:(0,0,0),1.5:(0,0,0)}),temps={0:0,.19:0,.76:.57,1.09:1.0,1.52:1.14,2.0:1.36,2.35:1.50},face=(_f,IMP))
TOUCHE=('R','L',.690,.765)
_ec=K({.665:.015,.690:-.004,.765:-.004,.80:.004})
rejoint(T,adv,'R',[.665,.690,.701,.712,.738,.765],lambda o,A,t:A['fistL']+(2*RG+_ec(t))*nz(np.array([-.72,.18,.66])),.52,.95)
TG=dict(T,lgd=lambda t:np.array([1.,.6,0.]))
def raw(t): return {n:f(t) for n,f in TG.items()}
def pose(t): return resout(TG,t)
