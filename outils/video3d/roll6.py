"""Rouler, uppercut arrière : passer sous son crochet avant de gauche à droite, on ressort chargé sur la jambe arrière, qui pousse l'uppercut vers le haut."""
import rouler,uppercut
from combo import *; from duo import *
D6=.52; IMP=uppercut.IMP+D6; END=2.05; MAIN='R'; COUPS=[(uppercut.COUPS[0][0]+D6,IMP)+tuple(uppercut.COUPS[0][2:])]; COTE='droite'; AZ=88; DESCENTE=.36; PAS=.15; FENETRE=(.34,1.40)
T=enchaine([(rouler,0,{}),(uppercut,D6,dict(lance=1,signe=-1,signew=1,ajout=dict(lw={0:(0,0,0),.18:(0,0,0),.36:(0,-.065,-.02),.56:(0,-.065,-.02),.80:(0,-.05,0),1.1:(0,-.05,0),1.35:(0,0,0)},rw={0:(0,0,0),.28:(0,0,0),.38:(.02,-.06,.055),.50:(.02,-.08,.05),.60:(0,-.05,.01),.70:(0,-.05,.01),.95:(0,0,0)})))],END,[('l',.80,1.0,0,PAS),('r',1.0,1.18,0,PAS),('r',1.40,1.60,0,-PAS),('l',1.58,1.78,0,-PAS)])
VERT=[(.40,.72,('piedL','cuisseL','cuisseR')),(.72,.95,('piedR','cuisseR'))]
adv=adversaire('crochet_haut',.14,VISAGE,.60,'L',recul=.05,retouche=dict(tho={0:0,.60:0,.76:16.8,.88:24,.90:24,.97:4,1.20:0,1.4:0},pel={0:0,.62:0,.78:8.4,.90:12.0,.97:2,1.22:0,1.4:0},tlf={0:0,.70:0,.87:14,.90:13,.95:1,1.0:-3,1.12:0,1.4:0},lw={0:(0,0,0),.80:(0,0,0),.89:(0,-.03,-.06),.96:(0,-.06,-.34),1.02:(0,-.08,-.38),1.16:(0,-.05,-.22),1.28:(0,0,0),1.4:(0,0,0)}),temps={0:0,.14:0,.74:.60,.90:.74,1.10:.84,1.34:.92,1.70:1.02,2.05:1.34})
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
