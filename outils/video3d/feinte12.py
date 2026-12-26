"""Feinte de jab, puis 1-2 : l'épaule, la main et un petit appui avant ; il avance la main pour parer dans le vide, on marque un temps, et le vrai 1-2 part d'un coup."""
import djabav as djab,jab,direct,parade
from combo import *; from duo import *
D1=.72; D2=D1+.35; IMP=.60+D2; END=2.75; MAIN='R'; COUPS=[(.28+D1,.55+D1,'L'),(.27+D2,.60+D2,'R')]; COTE='droite'; AZ=70; FENETRE=(.22,1.86); RALENTI=3.4; PAS=.04; ADVSIM=1; SOL_SOMBRE=1
_l=djab.T['lw']; _g=np.asarray(_l(0)); FE={t:tuple((np.asarray(_l(t))-_g)*.82) for t in(.29,.34,.39,.44,.48,.51,.56,.61)}
T=enchaine([(djab,0,dict(jusque=.60,fondu=.16,sauf=('lw',))),(jab,D1,{}),(direct,D2,dict(signe=-1,signew=0))],END,[('l',.28,.42,0,PAS),('l',2.20,2.36,0,-PAS)])
_b=T['lw']; _e=K({0:(0,0,0),**FE,.70:tuple(np.array(FE[.61])*.45),.80:(0,0,0),END:(0,0,0)}); T['lw']=lambda t:_b(t)+_e(t)
VERT=[(.28,.54,('epauleL','brasL','piedL'))]
_f=resout(T,IMP)[1]['fistR']
adv=adversaire('parade',0,VISAGE,.7,'R',retouche=dict(rw={0:(0,0,0),.54:(0,0,0),.69:(.02,.02,-.10),.80:(.03,.02,-.15),.92:(.04,.02,-.17),1.05:(-.02,.02,-.10),1.5:(0,0,0)},lw={0:(0,0,0),.60:(0,0,0),.76:(.05,0,-.17),.98:(.05,0,-.17),1.3:(0,0,0),1.5:(0,0,0)}),temps={0:.20,.40:.50,.48:.56,.66:.72,.80:.77,1.00:.84,1.70:.95,2.20:1.30,2.75:1.40},face=(_f,IMP),
 reel=dict(w={0:0.,1.24:0.,1.42:-.10,1.75:-.10,2.15:0.,9:0.},tlf={0:0.,1.24:0.,1.36:-3.,1.75:-3.,2.1:0.,9:0.}))   # il pare dans le vide, ses mains sont basses quand le vrai jab arrive
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
