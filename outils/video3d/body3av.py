"""Un petit pas, puis le crochet au corps : on entre, on se pose, les genoux descendent et le crochet avant touche au foie. Un pas pour ressortir."""
import corps3
from foulee import *
D3=.42; IMP=.70+D3; END=2.60; MAIN='L'; PAS=.20; DESCENTE=.26; COUPS=[(.34+D3,.70+D3,'L','CB')]; PIEDP='l'; F_=foulee([('avant',.24,PAS),('arriere',1.70,PAS)]); POUSSE=F_.pousse(); FENETRE=(.16,1.40)
T=F_.accompagne(enchaine([(corps3,D3,{})],END,F_.pas))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
