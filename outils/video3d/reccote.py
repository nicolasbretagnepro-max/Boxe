"""Deux petits pas en arrière, puis un pas de côté : on ne recule jamais trois fois tout droit."""
from foulee import *
IMP=1.40; END=2.05; MAIN='L'; PAS=.18; BOUCLE=False; COUPS=[]; F_=foulee([('arriere',.24,PAS),('arriere',.72,PAS),('gauche',1.24,.28)]); POUSSE=F_.pousse(); FENETRE=(.16,1.74)
T=F_.accompagne(enchaine([],END,F_.pas))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
