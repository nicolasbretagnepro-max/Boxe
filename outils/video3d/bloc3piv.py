"""Blocage, crochet, pivot : le gant arrête son crochet, la hanche chargée rend le même coup, et la rotation continue : on finit à 45°, plus devant lui."""
import bloc3,blocage,hook,pivot
from combo import *; from duo import *
D3=bloc3.D3; DP=D3+.54; IMP=1.16; END=2.45; MAIN='L'; CONTACT=1; COUPS=bloc3.COUPS; COTE='droite'; AZ=98; DESCENTE=.12; SOL_SOMBRE=1; BOUCLE=False; ANGLE=45; C0=(.165,-.25); FENETRE=(.36,1.80); POUSSE=[(a+DP,b+DP,s) for a,b,s in pivot.POUSSE]
T=enchaine([(blocage,0,dict(jusque=1.06,fondu=.34)),(hook,D3,dict(lance=1,signe=1,signew=-1)),(pivot,DP,dict(pieds=1))],END)
VERT=bloc3.VERT
A=lambda t:pivot.A(t-DP)
adv=bloc3.adv
def raw(t): P={n:f(t) for n,f in T.items()}; P["A"]=A(t); return P
def pose(t): P,o=resout(T,t); P["A"]=A(t); return P,tourne(o,A(t),C0)
