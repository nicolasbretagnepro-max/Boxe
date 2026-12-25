"""L'adversaire de « 1-2, esquive » : il encaisse le 1-2 mains basses, puis répond d'un jab."""
import jab
from combo import *
DE=.78; END=2.75; IMP=.74+DE; MAIN='L'; COUPS=[]
T=enchaine([(jab,.19+DE,{})],END)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
