"""Retrait, direct : son jab tombe court, le poids passé derrière repart aussitôt dans le direct."""
import retrait,direct
from combo import *; from duo import *
D2=.56; IMP=.60+D2; END=2.00; MAIN='R'; COUPS=[(.30+D2,.60+D2,'R')]; COTE='droite'; AZ=80; DESCENTE=.10; FENETRE=(.36,1.30)
T=enchaine([(retrait,0,dict(jusque=.98,fondu=.36)),(direct,D2,dict(signe=-1,signew=1))],END)
ligne(T,'R',.34+D2,IMP)
VERT=[(.40,.71,('piedR','cuisseR')),(.45,.74,('centre','buste'))]
adv=adversaire('jab',.19,VISAGE,.55,'L',recul=.125,retouche=dict(rw={0:(-.055,0,0),1.5:(-.055,0,0)},lw={0:(0,0,0),.58:(0,0,0),.82:(.075,-.04,-.13),1.12:(.075,-.06,-.14),1.36:(0,0,0),1.5:(0,0,0)}),temps={0:0,.19:0,.74:.55,1.16:1.02,1.60:1.30,2.00:1.50})   # sa main avant revient trop bas : le direct passe par là
TG=dict(T,lgd=lambda t:np.array([1.,.6,.3]))
def raw(t): return {n:f(t) for n,f in TG.items()}
def pose(t): return resout(TG,t)
