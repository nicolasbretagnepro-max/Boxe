"""Blocage, crochet au corps : le gant droit arrête son crochet à la tempe, petit pas vers l'extérieur, les genoux descendent et le crochet avant arrive au foie, sous son coude droit levé."""
import blocage,corps3,bloc3
from combo import *; from duo import *
D3=.54; IMP=.70+D3; END=2.10; MAIN='L'; CONTACT=1; COUPS=[(.34+D3,IMP,'L','CB','l')]; COTE='gauche'; AZ=66; DESCENTE=.26; PAS=.23; CPIEDS=((2.72,-.95,.60),(.03,-.13,.125),72); FENETRE=(.36,1.36); SOL_SOMBRE=1
T=enchaine([(blocage,0,dict(jusque=1.02,fondu=.30)),(corps3,D3,dict(signe=1,signew=-1,ajout=dict(lw={0:(0,0,0),.50:(0,0,0),.62:(0,0,0),.70:(.04,0,0),.80:(.08,0,0),.92:(.06,0,0),1.08:(0,0,0)})))],END,[('l',.66,.90,.07,.23),('r',.94,1.22,.07,.23),('r',1.60,1.80,-.07,-.23),('l',1.78,2.0,-.07,-.23)])
VERT=[(.42,.84,('brasR','epauleR')),(.62,.84,('buste',))]
adv=bloc3._adv(bloc3.ECART)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
