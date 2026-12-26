"""Esquive à droite, puis entrer avec le direct (contre un plus grand) : il jabe de loin, le coup passe à côté, le pied avant avance et le direct part par-dessus son bras. Un pas pour ressortir."""
import esquive_droite,direct
from combo import *; from duo import *
ADVSIM=1; SOL_SOMBRE=1; AZ=98; PAS=.20; D2=.56; IMP=.60+D2; END=2.40; MAIN='R'; COUPS=[(.30+D2,.60+D2,'R')]; COTE='droite'; DESCENTE=.17; FENETRE=(.36,1.30)
T=enchaine([(esquive_droite,0,dict(jusque=.93,fondu=.36)),(direct,D2,dict(signe=-1,signew=1))],END,[('l',.66,.96,0,PAS),('r',.94,1.22,0,PAS),('r',1.66,1.90,0,-PAS),('l',1.88,2.12,0,-PAS)])
_w=T['w']; T['w']=lambda t:_w(t)+.05*float(np.clip((t-.62)/.2,0,1))*float(np.clip((1.3-t)/.2,0,1))
_z=T['pz']; T['pz']=lambda t:_z(t)-.018*float(np.clip((t-.62)/.2,0,1))*float(np.clip((1.45-t)/.3,0,1))
ligne(T,'R',.34+D2,IMP)
VERT=[(.38,.68,('piedR','cuisseR')),(.44,.72,('centre','buste'))]
_f=resout(T,IMP)[1]['fistR']
adv=adversaire('jab',.19,VISAGE,.55,'L',retouche=dict(rw={0:(-.055,0,0),1.5:(-.055,0,0)},lw={0:(0,0,0),.57:(0,0,0),.60:(-.05,0,-.02),.64:(-.10,0,.035),.72:(-.20,0,.05),.90:(-.20,0,.05),1.12:(0,0,0),1.5:(0,0,0)}),
 temps={0:0,.19:0,.76:.57,1.18:.70,1.56:1.12,2.00:1.50,2.40:1.50},face=(_f,IMP),
 reel=dict(w={0:0.,.40:0.,.68:.27,.78:.27,1.04:-.06,1.30:-.06,1.60:0.,9:0.},tlf={0:0.,.40:0.,.70:4.,.78:4.,.94:-2.,1.30:-2.,1.60:0.,9:0.}))   # il avance avec son jab, puis se retire
TG=dict(T,lgd=lambda t:np.array([-.2,1.,-.55]))   # quand l'épaule vient trop près, le gant avant s'écarte par là : le coup adverse passe à côté
def raw(t): return {n:f(t) for n,f in TG.items()}
def pose(t): return resout(TG,t)
