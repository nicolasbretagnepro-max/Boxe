"""Esquive à droite, direct : le poids passé sur la jambe arrière charge le direct, qui part pendant que son bras est encore tendu."""
import esquive_droite,direct
from combo import *; from duo import *
ADVSIM=1; D2=.50; IMP=.60+D2; END=1.90; MAIN='R'; COUPS=[(.30+D2,.60+D2,'R')]; COTE='droite'; DESCENTE=.17; FENETRE=(.36,1.22)
T=enchaine([(esquive_droite,0,dict(jusque=.93,fondu=.36)),(direct,D2,dict(signe=-1,signew=1))],END)
ligne(T,'R',.34+D2,IMP)
REFAIT=(.74,1.52)   # sa main avant se retire autrement : images à recalculer avec REFAIRE=gant
VERT=[(.38,.68,('piedR','cuisseR')),(.44,.72,('centre','buste'))]
_f=resout(T,IMP)[1]['fistR']
adv=adversaire('jab',.19,VISAGE,.55,'L',retouche=dict(rw={0:(-.055,0,0),1.5:(-.055,0,0)},lw={0:(0,0,0),.57:(0,0,0),.60:(-.05,0,-.02),.64:(-.10,0,.035),.72:(-.20,0,.05),.90:(-.20,0,.05),1.12:(0,0,0),1.5:(0,0,0)}),
 temps={0:0,.19:0,.76:.57,1.12:.70,1.50:1.12,1.90:1.50},face=(_f,IMP),
 reel=dict(w={0:0.,.40:0.,.70:.13,.78:.13,.94:-.06,1.30:-.06,1.60:0.,9:0.},tlf={0:0.,.40:0.,.70:4.,.78:4.,.94:-2.,1.30:-2.,1.60:0.,9:0.}))   # il avance avec son jab, puis se retire
TG=dict(T,lgd=lambda t:np.array([-.2,1.,-.55]))   # quand l'épaule vient trop près, le gant avant s'écarte par là : le coup adverse passe à côté
def raw(t): return {n:f(t) for n,f in TG.items()}
def pose(t): return resout(TG,t)
