"""Jab en reculant, puis pivot : le pied arrière recule avec le jab qui le freine ; le poing revient, puis tout le corps tourne de 45° sur le pied avant, hors de son chemin."""
import jabrec,pivot
from combo import *
DP=.80; IMP=.55; END=2.15; MAIN='L'; PAS=.14; PIEDP='l'; BOUCLE=False; ANGLE=45; C0=(.165,-.25+PAS); COUPS=[(.28,.55,'L')]; POUSSE=[(.24,.46,'L')]+[(a+DP,b+DP,s) for a,b,s in pivot.POUSSE]; FENETRE=(.22,1.50)
T=enchaine([(jabrec,0,dict(jusque=1.02,fondu=.16)),(pivot,DP,dict(pieds=1))],END,[('r',.27,.46,0,-PAS),('l',.60,.78,0,-PAS)])
A=lambda t:pivot.A(t-DP)
def raw(t): P={n:f(t) for n,f in T.items()}; P["A"]=A(t); return P
def pose(t): P,o=resout(T,t); P["A"]=A(t); return P,tourne(o,A(t),C0)
