"""Rouler avec un pas de côté : les genoux descendent, la tête passe sous son crochet avant de gauche à droite pendant que le pied droit s'écarte ; le gauche suit. On remonte à côté de lui."""
import rouler
from foulee import *; from duo import *
IMP=.74; END=2.60; MAIN='R'; COUPS=[]; DEF=1; COTE='gauche'; AZ=140; DESCENTE=.36; PAS=.24; SOL_SOMBRE=1; ADVSIM=1; FENETRE=(.34,1.30)
F_=foulee([('gauche',1.80,PAS)])
T=F_.accompagne(enchaine([(rouler,0,{})],END,[('r',.46,.72,-PAS,0),('l',.76,1.00,-PAS,0)]+F_.pas))
VERT=[(.40,.72,('piedL','cuisseL','cuisseR')),(.70,1.00,('piedR','cuisseR')),(.60,.98,('centre','buste'))]
adv=adversaire('crochet_haut',.14,VISAGE,.60,'L',recul=.05,temps={0:0,.14:0,.74:.60,1.00:.80,1.24:1.05,1.44:1.20,2.60:1.20},reel=pas_adv(('r',.84,1.04,.24),('l',1.00,1.22,.24),('l',2.02,2.24,-.24),('r',2.20,2.42,-.24)))   # il a manqué, il se dégage
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
