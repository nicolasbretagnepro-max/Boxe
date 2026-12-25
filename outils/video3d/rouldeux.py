"""Rouler dans les deux sens : sous son crochet avant, de gauche à droite, puis sous son crochet arrière, de droite à gauche. Les genoux descendent, la tête dessine un U, puis un autre."""
import rouler,rouler_g
from combo import *; from duo import *
D2=.86; IMP=.74; END=2.60; MAIN='R'; COUPS=[]; DEF=1; COTE='droite'; AZ=88; DESCENTE=.36; ADVSIM=1; FENETRE=(.30,2.06); RALENTI=3.2
T=enchaine([(rouler,0,{}),(rouler_g,D2,{})],END)
VERT=[(.40,.72,('piedL','cuisseL','cuisseR')),(.70,1.00,('piedR','cuisseR')),(.40+D2,.72+D2,('piedR','cuisseR','cuisseL')),(.72+D2,1.00+D2,('piedL','cuisseL'))]
adv=adversaire('advroul',0,VISAGE,.74,'L',recul=0.13,reel=pas_adv(('r',1.66,1.84,.16),('l',1.80,1.96,.16),('l',2.16,2.32,-.16),('r',2.28,2.44,-.16)))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
