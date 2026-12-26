"""Feinte de jab, direct : l'épaule, la main et un petit appui avant ; il avance la main pour parer, le direct passe dans l'ouverture."""
import djabav as djab,direct,parade
from combo import *; from duo import *
D2=.46; IMP=.60+D2; END=1.80; MAIN='R'; COUPS=[(.27+D2,.60+D2,'R')]; COTE='droite'; AZ=70; FENETRE=(.22,1.16); RALENTI=3.8; PAS=.04
_l=djab.T['lw']; _g=np.asarray(_l(0)); FE={t:tuple((np.asarray(_l(t))-_g)*.82) for t in(.29,.34,.39,.44,.48,.51,.56,.61)}
T=enchaine([(djab,0,dict(jusque=.60,fondu=.16,sauf=('lw',))),(direct,D2,dict(signe=-1,signew=0))],END,[('l',.28,.42,0,PAS),('l',1.34,1.48,0,-PAS)])
_b=T['lw']; _e=K({0:(0,0,0),**FE,.70:tuple(np.array(FE[.61])*.45),.80:(0,0,0),END:(0,0,0)}); T['lw']=lambda t:_b(t)+_e(t)
VERT=[(.28,.54,('epauleL','brasL','piedL'))]
_f=resout(T,IMP)[1]['fistR']
adv=adversaire('parade',0,VISAGE,.7,'R',retouche=dict(rw={0:(0,0,0),.54:(0,0,0),.69:(.02,.02,-.10),.90:(.04,.02,-.14),1.05:(0,0,0),1.5:(0,0,0)}),temps={0:.20,.40:.50,.48:.56,.66:.72,.80:.79,1.12:.84,1.50:1.10,1.80:1.30},face=(_f,IMP))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
