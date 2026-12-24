"""Jab puis pivot : le poing revient à la joue, ensuite seulement tout le corps tourne de 45° sur le pied avant."""
import jab,pivot
from combo import *
DP=.72; IMP=.55; END=2.05; MAIN='L'; PAS=.14; BOUCLE=False; ANGLE=45; C0=(.165,-.25-PAS); COUPS=[(.28,.55,'L')]; POUSSE=[(a+DP,b+DP,s) for a,b,s in pivot.POUSSE]; FENETRE=(.22,1.42)
T=enchaine([(jab,0,{}),(pivot,DP,dict(pieds=1))],END,[('l',.30,.50,0,PAS),('r',.56,.71,0,PAS)])
A=lambda t:pivot.A(t-DP)
def raw(t): P={n:f(t) for n,f in T.items()}; P["A"]=A(t); return P
def pose(t): P,o=resout(T,t); P["A"]=A(t); return P,tourne(o,A(t),C0)
