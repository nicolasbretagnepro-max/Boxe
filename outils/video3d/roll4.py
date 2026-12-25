"""Rouler, crochet arrière : passer sous son crochet avant de gauche à droite, on ressort chargé sur la jambe arrière, la remontée lance le crochet arrière."""
import rouler,crochet4
from combo import *; from duo import *
D4=.60; IMP=.62+D4; END=2.10; MAIN='R'; COUPS=[(.27+D4,.62+D4,'R','C')]; COTE='droite'; AZ=88; DESCENTE=.36; PAS=.07; FENETRE=(.34,1.40)
T=enchaine([(rouler,0,{}),(crochet4,D4,dict(lance=1,signe=-1,signew=1,ajout=dict(rw={0:(0,0,0),.60:(0,0,0),.67:(-.07,-.05,-.01),.76:(-.08,-.08,-.01),.92:(-.03,-.03,0),1.1:(0,0,0)})))],END,[('l',.40,.60,0,.07),('r',.62,.80,0,.07),('r',1.62,1.78,0,-.07),('l',1.76,1.92,0,-.07)])
_pz=T['pz']; T['pz']=lambda t:_pz(t)-.022*float(np.clip((t-1.02)/.16,0,1))*float(np.clip((1.62-t)/.2,0,1))   # genoux souples pendant la frappe
_ty=T['tlf']; T['tlf']=lambda t:_ty(t)+3*float(np.clip((t-.84)/.12,0,1))*float(np.clip((1.24-t)/.16,0,1))
VERT=[(.40,.72,('piedL','cuisseL','cuisseR')),(.72,.95,('piedR','cuisseR'))]
adv=adversaire('crochet_haut',.14,VISAGE,.60,'L',recul=.05,retouche=dict(lw={0:(0,0,0),.76:(0,0,0),.82:(0,-.02,-.08),.88:(0,-.05,-.22),.95:(0,-.05,-.30),1.10:(0,-.03,-.18),1.28:(0,0,0),1.4:(0,0,0)}),temps={0:0,.14:0,.74:.60,.90:.74,1.10:.84,1.34:.94,1.80:1.30,2.10:1.38})
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
