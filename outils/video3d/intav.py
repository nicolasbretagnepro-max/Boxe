"""Esquive intérieure en avançant : le pied avant entre pendant que la tête passe à gauche de son jab, entre ses bras. Mains hautes. Un pas pour ressortir."""
import esquive
from foulee import *; from duo import *
IMP=.74; END=2.05; MAIN='L'; COUPS=[]; DEF=1; COTE='gauche'; AZ=98; DESCENTE=.16; PAS=.22; SOL_SOMBRE=1; ADVSIM=1; FENETRE=(.30,1.20)
F_=foulee([('arriere',1.32,PAS)])
T=F_.accompagne(enchaine([(esquive,0,{})],END,[('l',.42,.68,0,PAS),('r',.70,.94,0,PAS)]+F_.pas))
VERT=esquive.VERT
adv=adversaire('jab',.19,(VISAGE[0],VISAGE[1]-PAS*.55,VISAGE[2]),.55,'L',recul=.06,temps={0:0,.19:0,.74:.55,1.20:1.0,1.70:1.5,2.05:1.5})
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
