"""Un petit pas, puis le crochet arrière : on entre, on se pose, le talon arrière tourne et le crochet part, court. Un pas pour ressortir."""
import crochet4
from foulee import *
D4=.42; IMP=.62+D4; END=2.50; MAIN='R'; PAS=.20; DESCENTE=.09; COUPS=[(.27+D4,.62+D4,'R','C')]; F_=foulee([('avant',.24,PAS),('arriere',1.60,PAS)]); POUSSE=F_.pousse(); FENETRE=(.16,1.32)
T=F_.accompagne(enchaine([(crochet4,D4,{})],END,F_.pas))
CAM=dict(corps=((-.95,-5.,1.3),(-.03,-.16,.915),80),pieds=((-1.62,-2.10,.66),(.015,-.13,.135),64),dessus=None)   # de face : le coude plié se voit
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
