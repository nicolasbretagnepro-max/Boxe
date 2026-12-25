"""Crochet avant, puis pivot : la hanche tourne déjà dans le bon sens. La main revient à la joue pendant que le pied arrière passe derrière : on finit à 45°, plus en face."""
import hook,pivot
from combo import *
DP=.54; IMP=.60; END=1.90; MAIN='L'; PAS=0; BOUCLE=False; ANGLE=45; C0=(.165,-.25); COUPS=[(.27,.60,'L','C','l')]; POUSSE=[(a+DP,b+DP,s) for a,b,s in pivot.POUSSE]; FENETRE=(.20,1.24)
T=enchaine([(hook,0,{}),(pivot,DP,dict(pieds=1))],END)
A=lambda t:pivot.A(t-DP)
def raw(t): P={n:f(t) for n,f in T.items()}; P["A"]=A(t); return P
def pose(t): P,o=resout(T,t); P["A"]=A(t); return P,tourne(o,A(t),C0)
