"""Esquive intérieure, crochet au corps : la tête passe entre ses bras, les genoux restent fléchis, la hanche chargée envoie le crochet avant au foie."""
import esquive,corps3
from combo import *; from duo import *
D3=.48; IMP=.70+D3; END=2.10; CPIEDS=((2.72,-.95,.60),(.03,-.13,.125),74); MAIN='L'; COUPS=[(.34+D3,.70+D3,'L','CB','l')]; COTE='gauche'; AZ=60; PAS=.21; DESCENTE=.26; FENETRE=(.36,1.28)
T=enchaine([(esquive,0,dict(jusque=1.00,fondu=.32)),(corps3,D3,dict(signe=1,signew=-1,ajout=dict(lw={0:(0,0,0),.62:(0,0,0),.70:(.03,.02,0),.78:(.10,-.03,0),.90:(.05,-.03,0),1.08:(0,0,0)})))],END,[('l',.40,.66,.03,PAS),('r',.72,.98,.03,PAS),('r',1.56,1.78,-.03,-PAS),('l',1.76,1.98,-.03,-PAS)])
VERT=[(.38,.68,('piedL','cuisseL')),(.44,.72,('centre','buste'))]
adv=adversaire('jab',.19,VISAGE,.55,'L',recul=.0,temps={0:0,.19:0,.74:.55,1.18:.76,1.60:1.15,2.10:1.50})
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
