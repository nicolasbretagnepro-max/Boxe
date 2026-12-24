"""Rouler, 3, 2 : passer sous son crochet arrière de droite à gauche, la remontée lance le crochet avant, le direct suit."""
import rouler_g,hook,direct
from combo import *; from duo import *
D3,D2=.66,1.13; IMP=.60+D3; END=2.45; MAIN='L'; COUPS=[(.28+D3,.60+D3,'L','C','l'),(.27+D2,.60+D2,'R')]; COTE='gauche'; AZ=84; DESCENTE=.36; FENETRE=(.34,1.83)
T=enchaine([(rouler_g,0,{}),(hook,D3,dict(lance=1,signe=1,signew=-1,ajout=dict(lw={0:(0,0,0),.10:(0,0,0),.20:(0,-.06,-.03),.26:(0,-.06,-.03),.40:(0,0,0),.62:(0,0,0),.75:(.11,-.10,-.04),.86:(.13,-.06,-.05),.95:(.09,-.05,-.04),1.12:(0,0,0)}))),(direct,D2,dict(signe=-1,signew=0))],END)
VERT=[(.40,.70,('piedR','cuisseR','cuisseL')),(.70,.94,('piedL','cuisseL'))]
_f=resout(T,IMP)[1]['fistL']
adv=adversaire('crochet4_haut',.12,VISAGE,.62,'R',face=(_f,IMP))
TG=dict(T,lgd=lambda t:np.array([0.,1.,.8]))   # quand l'épaule vient trop près, le gant avant s'écarte par là : le coup adverse passe à côté
def raw(t): return {n:f(t) for n,f in TG.items()}
def pose(t): return resout(TG,t)
