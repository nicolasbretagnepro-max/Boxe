"""Blocage, puis pivot : le gant droit arrête son crochet à la tempe ; dès que son bras repart, tout le corps tourne de 45° sur le pied avant : on n'est plus devant lui."""
import blocage,pivot
from combo import *; from duo import *
DP=.84; IMP=.74; END=2.20; MAIN='R'; CONTACT=1; COUPS=[]; COTE='droite'; AZ=128; SOL_SOMBRE=1; ADVSIM=1; BOUCLE=False; ANGLE=45; C0=(.165,-.25); FENETRE=(.36,1.56); POUSSE=[(a+DP,b+DP,s) for a,b,s in pivot.POUSSE]
T=enchaine([(blocage,0,{}),(pivot,DP,dict(pieds=1))],END)
VERT=[(.42,.88,('brasR','epauleR')),(.62,.88,('buste',))]
A=lambda t:pivot.A(t-DP)
TP={0:0,.14:0,.68:.54,.74:.592,.84:.594,1.00:.46,1.20:.22,1.42:0,2.20:0}
adv=adversaire('crochet_haut',.14,blocage._o['fistR'],.60,'L',recul=.0,cote=-.105,temps=TP)
def raw(t): P={n:f(t) for n,f in T.items()}; P["A"]=A(t); return P
def pose(t): P,o=resout(T,t); P["A"]=A(t); return P,tourne(o,A(t),C0)
