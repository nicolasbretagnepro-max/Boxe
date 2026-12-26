"""Jab en avançant : il est hors de portée ; le poing part, le pied avant se pose à l'impact, le pied arrière suit de la même distance. Puis un pas glissé en arrière."""
import jab
from combo import *; from duo import *
IMP=.55; END=2.30; MAIN='L'; PAS=.30; COUPS=[(.28,.55,'L')]; COTE='droite'; AZ=98; SOL_SOMBRE=1; ADVSIM=1; POUSSE=[(.22,.50,'R'),(1.30,1.54,'L')]; FENETRE=(.22,1.12)
T=enchaine([(jab,0,{})],END,[('l',.29,.54,0,PAS),('r',.52,.78,0,PAS),('r',1.36,1.58,0,-PAS),('l',1.54,1.78,0,-PAS)])
_f=resout(T,IMP)[1]['fistL']
adv=adversaire('jab',0,VISAGE,.55,'L',retouche=dict(rw={0:(-.05,.02,-.15)},lw={0:(.05,0,-.17)}),temps={0:0,END:0},face=(_f,IMP),
 reel=dict(w={0:0.,.50:0.,.64:-.08,.92:-.07,1.30:0.,9:0.},tlf={0:0.,.50:0.,.62:-3.,.90:-2.,1.25:0.,9:0.}))   # le jab le fait reculer sur sa jambe arrière
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
