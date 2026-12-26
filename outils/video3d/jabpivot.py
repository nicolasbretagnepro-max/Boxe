"""Jab puis pivot : le poing revient à la joue, ensuite seulement tout le corps tourne de 45° sur le pied avant."""
import jab,pivot
from combo import *
DP=.72; IMP=.55; END=2.05; MAIN='L'; PAS=0; BOUCLE=False; ANGLE=45; C0=(.165,-.25); COUPS=[(.28,.55,'L')]; POUSSE=[(a+DP,b+DP,s) for a,b,s in pivot.POUSSE]; FENETRE=(.22,1.42)
T=enchaine([(jab,0,{}),(pivot,DP,dict(pieds=1))],END)
A=lambda t:pivot.A(t-DP)
def raw(t): P={n:f(t) for n,f in T.items()}; P["A"]=A(t); return P
def pose(t): P,o=resout(T,t); P["A"]=A(t); return P,tourne(o,A(t),C0)
