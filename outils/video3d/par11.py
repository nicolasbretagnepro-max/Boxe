"""Parade, double jab : la main arrière dévie son jab, la main avant répond deux fois ; le poing revient à la joue et repart aussitôt."""
import parade,jab
from combo import *; from duo import *
D1=.54; D2=D1+.52; IMP=.55+D2; END=2.40; MAIN='L'; CONTACT=1; COUPS=[(.28+D1,.55+D1,'L'),(.28+D2,.55+D2,'L')]; COTE='droite'; AZ=70; PAS=.03; FENETRE=(.46,1.72); RALENTI=3.6
T=enchaine([(parade,0,{}),(jab,D1,{}),(jab,D2,{})],END,[('l',.84,1.04,0,PAS),('r',1.10,1.24,0,PAS),('r',1.86,2.00,0,-PAS),('l',1.97,2.12,0,-PAS)])
VERT=[(.54,.78,('brasR','epauleR'))]
_f=resout(T,IMP)[1]['fistL']
adv=adversaire('jab',.19,VISAGE,.55,'L',retouche=dict(rw={0:(-.055,0,0),1.5:(-.055,0,0)},lw={0:(0,0,0),.50:(0,0,0),.575:(-.080,-.01,-.125),.66:(-.095,-.02,-.150),.80:(-.095,-.02,-.150),1.0:(.04,-.08,-.19),1.14:(.05,-.08,-.18),1.36:(0,0,0),1.5:(0,0,0)}),temps={0:0,.19:0,.76:.57,1.09:1.0,1.62:1.14,2.05:1.36,2.40:1.50},face=(_f,IMP))
TOUCHE=('R','L',.690,.765)
_ec=K({.665:.015,.690:-.004,.765:-.004,.80:.004})
rejoint(T,adv,'R',[.665,.690,.701,.712,.738,.765],lambda o,A,t:A['fistL']+(2*RG+_ec(t))*nz(np.array([-.72,.18,.66])),.52,.95)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
