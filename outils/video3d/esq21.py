"""Contre au corps, sur son direct : esquive et pas à gauche ensemble, poids au centre, pivot sur la plante avant, crochet arrière dans son flanc droit."""
import esquive,pivot,corps4
from combo import *; from duo import *
D4=.80; DP=.46; IMP=.62+D4; END=2.10; MAIN='R'; BOUCLE=False; COUPS=[(.30+D4,.62+D4,'R','CB')]; COTE='gauche'; AZ=70; DESCENTE=.24; FENETRE=(.36,1.52)
DX,DY,ANGLE=.30,.27,50; C0=(.165+DX,-.25-DY); A=lambda t:pivot.A(t-DP)*ANGLE/45
T=enchaine([(esquive,0,dict(jusque=.98,fondu=.38)),(pivot,DP,dict(pieds=1,gain=dict(w=.4))),(corps4,D4,dict(ajout=dict(rw={0:(0,0,0),.44:(0,0,0),.62:(.015,.050,0),.70:(.01,.045,0),.95:(0,0,0)},tlf={0:0,.40:0,.62:3,.72:3,1.0:0})))],END,[('l',.42,.72,DX,DY),('r',.76,1.08,DX,DY)])
PAS=DY
CPIEDS=((3.02,-1.02,.62),(.24,-.09,.125),66)
VERT=[(.38,.72,('piedL','cuisseL')),(.44,.74,('centre','buste')),(.78,1.02,('piedL','piedR'))]
adv=adversaire('direct_pas',.14,VISAGE,.60,'R',recul=.0,temps={0:0,.14:0,.74:.60,1.00:.69,1.42:.79,1.60:1.12,2.10:1.50})
def raw(t): P={n:f(t) for n,f in T.items()}; P['A']=A(t); return P
def pose(t): P,o=resout(T,t); P['A']=A(t); return P,tourne(o,A(t),C0)
