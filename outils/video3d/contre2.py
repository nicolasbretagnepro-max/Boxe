"""Esquive à droite, direct : le poids passé sur la jambe arrière charge le direct, qui part pendant que son bras est encore tendu."""
import esquive_droite,direct
from combo import *; from duo import *
D2=.50; IMP=.60+D2; END=1.90; MAIN='R'; COUPS=[(.30+D2,.60+D2,'R')]; COTE='droite'; DESCENTE=.17; FENETRE=(.36,1.22)
T=enchaine([(esquive_droite,0,dict(jusque=.93,fondu=.36)),(direct,D2,dict(signe=-1,signew=1))],END)
ligne(T,'R',.34+D2,IMP)
VERT=[(.38,.68,('piedR','cuisseR')),(.44,.72,('centre','buste'))]
_f=resout(T,IMP)[1]['fistR']
adv=adversaire('jab',.19,VISAGE,.55,'L',retouche=dict(rw={0:(-.055,0,0),1.5:(-.055,0,0)},lw={0:(0,0,0),.57:(0,0,0),.60:(-.05,0,-.02),.64:(-.10,0,-.08),.72:(-.14,0,-.11),.90:(-.13,0,-.10),1.12:(0,0,0),1.5:(0,0,0)}),
 temps={0:0,.19:0,.76:.57,1.12:.64,1.50:1.12,1.90:1.50},face=(_f,IMP))   # sa main avant revient par le bas, sous mon bras
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
