"""Pas glissé : un pas avant (pied avant, puis arrière), un pas arrière (pied arrière, puis avant). Le pied opposé pousse, la tête ne monte pas."""
from depl import *
IMP=.46; END=1.90; MAIN='L'; COUPS=[]; PAS=.15; POUSSE=[(.22,.46,'R'),(1.02,1.26,'L')]
T=corps(dict(trajet([('l',.30,.46,0,PAS),('r',.43,.60,0,PAS),('r',1.10,1.26,0,-PAS),('l',1.23,1.40,0,-PAS)],END),
 w=K({0:.5,.22:.46,.34:.44,.46:.52,.60:.51,.75:.5,1.02:.54,1.14:.56,1.26:.48,1.40:.49,1.55:.5,END:.5}),
 pz=K({0:.985,.22:.972,.38:.966,.60:.974,.80:.985,1.02:.972,1.18:.966,1.40:.974,1.60:.985,END:.985}),
 rfh=K({0:.045,.22:.040,.34:.070,.44:.080,.60:.050,.75:.045,1.10:.045,1.18:.055,1.26:.050,1.40:.045,END:.045}),
 lfh=K({0:.004,.30:.012,.46:.004,1.02:.008,1.14:.030,1.24:.040,1.40:.008,1.55:.004,END:.004}),
 plf=K({0:5,.30:6.5,.60:5,1.10:3.5,1.40:5,END:5})),END)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
