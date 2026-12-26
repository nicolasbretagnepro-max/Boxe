"""Un pas en arrière, puis le direct : le pied arrière recule, le pied avant suit, on se pose, et la jambe arrière chargée pousse le direct."""
import direct
from foulee import *
D2=.44; IMP=.60+D2; END=2.45; MAIN='R'; PAS=.24; COUPS=[(.27+D2,.60+D2,'R')]; F_=foulee([('arriere',.24,PAS),('avant',1.60,PAS)]); POUSSE=F_.pousse(); FENETRE=(.16,1.30)
T=F_.accompagne(enchaine([(direct,D2,{})],END,F_.pas))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
