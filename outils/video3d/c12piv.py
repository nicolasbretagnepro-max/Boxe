"""1-2 puis pivot : les deux poings reviennent, puis pivot de 45° sur le pied avant."""
import jab,direct,pivot
from combo import *
DP=1.06; IMP=.95; END=2.40; MAIN='R'; PAS=0; BOUCLE=False; ANGLE=45; C0=(.165,-.25); COUPS=[(.28,.55,'L'),(.62,.95,'R')]; POUSSE=[(a+DP,b+DP,s) for a,b,s in pivot.POUSSE]; FENETRE=(.22,1.76)
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(pivot,DP,dict(pieds=1))],END)
A=lambda t:pivot.A(t-DP)
def raw(t): P={n:f(t) for n,f in T.items()}; P["A"]=A(t); return P
def pose(t): P,o=resout(T,t); P["A"]=A(t); return P,tourne(o,A(t),C0)
