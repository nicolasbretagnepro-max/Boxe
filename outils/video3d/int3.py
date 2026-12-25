"""Esquive intérieure, crochet avant : la tête passe entre ses bras, la hanche gauche chargée emmène le crochet."""
import esquive,hook
from combo import *; from duo import *
D3=.48; IMP=.60+D3; END=1.95; MAIN='L'; COUPS=[(.28+D3,.60+D3,'L','C','l')]; COTE='gauche'; AZ=60; PAS=.13; DESCENTE=.17; FENETRE=(.36,1.24)
T=enchaine([(esquive,0,dict(jusque=1.00,fondu=.32)),(hook,D3,dict(lance=1,signe=1,signew=-1))],END,[('l',.40,.62,0,PAS),('r',.60,.80,0,PAS),('r',1.44,1.62,0,-PAS),('l',1.59,1.78,0,-PAS)])
VERT=[(.38,.68,('piedL','cuisseL')),(.44,.72,('centre','buste'))]
TG=T
adv=adversaire('jab',.19,VISAGE,.55,'L',recul=.08,retouche=dict(lw={0:(0,0,0),.55:(0,0,0),.64:(.055,0,0),.70:(.06,0,-.02),.80:(.06,-.07,-.19),1.12:(.06,-.07,-.19),1.36:(0,0,0),1.5:(0,0,0)},rw={0:(0,0,0),.40:(0,0,0),.62:(-.05,.02,-.17),1.05:(-.05,.02,-.17),1.35:(0,0,0),1.5:(0,0,0)}),temps={0:0,.19:0,.74:.55,1.08:.76,1.50:1.15,1.95:1.50})   # sa main arrière descend quand il jabe : le crochet passe par là
def raw(t): return {n:f(t) for n,f in TG.items()}
def pose(t): return resout(TG,t)
