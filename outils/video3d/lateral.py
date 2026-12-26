"""Pas latéral : à gauche (pied gauche, puis droit), puis à droite (pied droit, puis gauche). La distance avec lui ne change pas, le buste reste tourné vers l'avant."""
from depl import *; from duo import *
IMP=.52; END=2.30; MAIN='L'; COUPS=[]; PAS=.28; POUSSE=[(.22,.50,'R'),(1.22,1.50,'L')]; COTE='droite'; AZ=155; SOL_SOMBRE=1; ADVSIM=1
T=corps(dict(trajet([('l',.28,.52,PAS,0),('r',.48,.74,PAS,0),('r',1.28,1.52,-PAS,0),('l',1.48,1.74,-PAS,0)],END,lever=.016),
 w=K({0:.5,.20:.45,.34:.43,.52:.55,.74:.53,.92:.5,1.20:.55,1.34:.57,1.52:.45,1.74:.47,1.92:.5,END:.5}),
 pz=K({0:.985,.20:.966,.40:.952,.74:.968,.96:.985,1.20:.966,1.40:.952,1.74:.968,1.96:.985,END:.985}),
 rfh=K({0:.045,.20:.040,.34:.072,.48:.082,.74:.052,.92:.045,1.28:.045,1.40:.055,1.52:.048,1.70:.045,END:.045}),
 lfh=K({0:.004,.28:.014,.52:.004,1.22:.008,1.38:.036,1.48:.046,1.74:.008,1.90:.004,END:.004}),
 pll=K({0:0,.38:2.,.74:0,1.22:0,1.40:-2.,1.74:0,END:0})),END)
adv=adversaire('jab',0,VISAGE,.55,'L',recul=.02,temps={0:0,END:0})   # il reste en garde : on voit que la distance ne change pas et que tu n'es plus en face
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
