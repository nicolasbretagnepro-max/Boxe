"""Deux petits pas en arrière, puis pivot : le pied arrière recule en premier, puis tout le corps tourne de 45° sur le pied avant."""
import pivot
from foulee import *
DP=1.02; IMP=.62+DP; END=2.40; MAIN='L'; PAS=.18; BOUCLE=False; ANGLE=45; C0=(.165,-.25+2*PAS); COUPS=[]; F_=foulee([('arriere',.24,PAS),('arriere',.72,PAS)]); POUSSE=F_.pousse()+[(a+DP,b+DP,s) for a,b,s in pivot.POUSSE]; FENETRE=(.16,1.74)
T=F_.accompagne(enchaine([(pivot,DP,dict(pieds=1))],END,F_.pas))
A=lambda t:pivot.A(t-DP)
def raw(t): P={n:f(t) for n,f in T.items()}; P["A"]=A(t); return P
def pose(t): P,o=resout(T,t); P["A"]=A(t); return P,tourne(o,A(t),C0)
