"""Un petit pas, puis le crochet avant : on entre, on se pose, et le crochet part, court. Un pas pour ressortir."""
import hook
from foulee import *
D3=.42; IMP=.60+D3; END=2.45; MAIN='L'; PAS=.20; DESCENTE=.08; COUPS=[(.28+D3,.60+D3,'L','C','l')]; F_=foulee([('avant',.24,PAS),('arriere',1.56,PAS)]); POUSSE=F_.pousse(); FENETRE=(.16,1.28)
T=F_.accompagne(enchaine([(hook,D3,{})],END,F_.pas))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
