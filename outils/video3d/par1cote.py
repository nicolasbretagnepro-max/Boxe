"""Parade, jab, puis un pas de côté : la main droite dévie son jab, la gauche répond, le pied gauche s'écarte et le droit suit : on n'est plus en face."""
import parade1,parade,jab
from foulee import *; from duo import *
D1=.54; IMP=.55+D1; END=2.35; MAIN='L'; CONTACT=1; COUPS=[(.28+D1,.55+D1,'L')]; COTE='droite'; AZ=150; PAS=.28; SOL_SOMBRE=1; BOUCLE=False; FENETRE=(.46,2.00); TITRE_Y=-11
F_=foulee([('gauche',1.48,PAS)]); POUSSE=F_.pousse()
T=F_.accompagne(enchaine([(parade,0,{}),(jab,D1,{})],END,F_.pas))
VERT=[(.54,.78,('brasR','epauleR'))]
adv=adversaire('jab',.19,VISAGE,.55,'L',recul=.175,retouche=dict(rw={0:(-.055,0,0),1.5:(-.055,0,0)},lw={0:(0,0,0),.50:(0,0,0),.575:(-.080,-.01,-.125),.66:(-.095,-.02,-.150),.80:(-.095,-.02,-.150),1.0:(.04,-.08,-.19),1.14:(.05,-.08,-.18),1.36:(0,0,0),1.5:(0,0,0)}),temps={0:0,.19:0,.76:.57,1.09:1.0,1.50:1.30,1.95:1.50,2.35:1.50})
TOUCHE=('R','L',.690,.765)
_ec=K({.665:.015,.690:-.004,.765:-.004,.80:.004})
rejoint(T,adv,'R',[.665,.690,.701,.712,.738,.765],lambda o,A,t:A['fistL']+(2*RG+_ec(t))*nz(np.array([-.72,.18,.66])),.52,.95)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
