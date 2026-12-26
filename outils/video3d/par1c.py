"""Parade, jab au corps : la main arrière dévie son jab, les genoux descendent et le jab touche dessous, sous son bras."""
import parade,jabcorpsav as jabcorps
from combo import *; from duo import *
D1=.56; IMP=.60+D1; END=2.25; MAIN='L'; CONTACT=1; COUPS=[(.28+D1,.60+D1,'L','DB')]; COTE='droite'; AZ=70; PAS=.10; DESCENTE=.26; FENETRE=(.46,1.28); RALENTI=4.0
T=enchaine([(parade,0,{}),(jabcorps,D1,{})],END,[('l',.30+D1,.52+D1,0,PAS),('r',.60+D1,.78+D1,0,PAS),('r',1.18+D1,1.34+D1,0,-PAS),('l',1.31+D1,1.47+D1,0,-PAS)])
VERT=[(.54,.78,('brasR','epauleR'))]
def _adv(rec): return adversaire('jab',.19,VISAGE,.55,'L',recul=rec,retouche=dict(rw={0:(-.055,0,0),1.5:(-.055,0,0)},lw={0:(0,0,0),.50:(0,0,0),.575:(-.080,-.01,-.125),.62:(-.080,-.01,-.095),.70:(-.045,0,.0),.77:(-.02,0,.065),.88:(0,0,.06),1.08:(0,0,0),1.5:(0,0,0)}),temps={0:0,.19:0,.76:.57,.90:.70,1.16:.82,1.60:1.20,2.25:1.50})   # dévié, son bras remonte en revenant : le jab passe dessous
_f=resout(T,IMP)[1]['fistL']; _r=.205
for _ in range(4): _r+=.235-np.linalg.norm((_f-_adv(_r)(IMP)['pos']['spine02'])[:2])
adv=_adv(_r)
TOUCHE=('R','L',.690,.765)
_ec=K({.665:.015,.690:-.004,.765:-.004,.80:.004})
rejoint(T,adv,'R',[.665,.690,.701,.712,.738,.765],lambda o,A,t:A['fistL']+(2*RG+_ec(t))*nz(np.array([-.72,.18,.66])),.52,.95)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
