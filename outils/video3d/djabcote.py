"""Double jab pour entrer, puis un pas de côté : deux petits pas en avant avec les jabs, la main revient, puis le pied gauche s'écarte et le droit suit. On n'est plus en face."""
import djabav
from foulee import *
IMP=.86; END=2.05; MAIN='L'; PAS=.16; BOUCLE=False; COUPS=[(.28,.48,'L'),(.62,.86,'L')]; COURT=[0]; F_=foulee([('gauche',1.24,.28)]); POUSSE=F_.pousse(); FENETRE=(.20,1.74)
T=F_.accompagne(enchaine([(djabav,0,dict(jusque=1.24,fondu=.16))],END,[('l',.27,.46,0,PAS),('r',.43,.61,0,PAS),('l',.62,.83,0,PAS),('r',.86,1.06,0,PAS)]+F_.pas))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
