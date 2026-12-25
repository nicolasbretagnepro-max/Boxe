"""Parade, jab : la main arrière dévie son jab, la main avant part au même moment ou juste après, par-dessus."""
import parade,jab
from combo import *; from duo import *
D1=.54; IMP=.55+D1; END=1.95; MAIN='L'; CONTACT=1; COUPS=[(.28+D1,.55+D1,'L')]; COTE='droite'; AZ=70; PAS=.03; FENETRE=(.46,1.18); RALENTI=4.0
T=enchaine([(parade,0,{}),(jab,D1,{})],END,[('l',.84,1.04,0,PAS),('r',1.10,1.24,0,PAS),('r',1.42,1.56,0,-PAS),('l',1.53,1.68,0,-PAS)])
VERT=[(.54,.78,('brasR','epauleR'))]
TG=T
adv=adversaire('jab',.19,VISAGE,.55,'L',recul=.205,retouche=dict(rw={0:(-.055,0,0),1.5:(-.055,0,0)},lw={0:(0,0,0),.50:(0,0,0),.575:(-.080,-.01,-.125),.66:(-.095,-.02,-.150),.80:(-.095,-.02,-.150),1.0:(.04,-.08,-.19),1.14:(.05,-.08,-.18),1.36:(0,0,0),1.5:(0,0,0)}),temps={0:0,.19:0,.76:.57,1.09:1.0,1.50:1.30,1.95:1.50})
TOUCHE=('R','L',.690,.765)
_ec=K({.665:.015,.690:-.004,.765:-.004,.80:.004})
rejoint(T,adv,'R',[.665,.690,.701,.712,.738,.765],lambda o,A,t:A['fistL']+(2*RG+_ec(t))*nz(np.array([-.72,.18,.66])),.52,.95)
def raw(t): return {n:f(t) for n,f in TG.items()}
def pose(t): return resout(TG,t)
