"""Esquive intérieure, contre son jab : même geste que l'esquive à gauche, la tête passe entre ses bras. Mains hautes, son direct peut suivre."""
import esquive
from duo import *
IMP=.74; END=1.50; MAIN='L'; COUPS=[]; DEF=1; COTE='gauche'; AZ=60; DESCENTE=.16; T=esquive.T; VERT=esquive.VERT
adv=adversaire('jab',.19,VISAGE,.55,'L',recul=.08)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
