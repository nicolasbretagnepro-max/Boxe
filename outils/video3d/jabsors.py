"""Jab, puis un pas en arrière : le poing touche, il revient, et le pied arrière recule tout de suite. On finit hors de portée."""
import jab
from foulee import *
IMP=.55; END=1.65; MAIN='L'; PAS=.26; BOUCLE=False; COUPS=[(.28,.55,'L')]; F_=foulee([('arriere',.74,PAS)]); POUSSE=F_.pousse(); FENETRE=(.20,1.30)
T=F_.accompagne(enchaine([(jab,0,{})],END,F_.pas))
CAM=dict(corps=((-3.75,-3.45,1.35),(-.02,-.02,.91),79),pieds=((-1.62,-2.02,.66),(.02,.13,.135),60),dessus=None)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
