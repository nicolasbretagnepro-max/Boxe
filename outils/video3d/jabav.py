"""Jab en avançant : le poing part, le pied avant se pose à l'impact, le pied arrière suit de la même distance. Puis un pas glissé en arrière."""
import jab
from combo import *
IMP=.55; END=2.20; MAIN='L'; PAS=.26; COUPS=[(.28,.55,'L')]; POUSSE=[(1.26,1.50,'L')]
T=enchaine([(jab,0,{})],END,[('l',.31,.54,0,PAS),('r',.52,.76,0,PAS),('r',1.32,1.52,0,-PAS),('l',1.49,1.70,0,-PAS)])
CAM=dict(corps=((-3.75,-3.45,1.35),(-.02,-.26,.91),79),pieds=((-1.62,-2.02,.66),(.02,-.13,.135),60),dessus=None)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
