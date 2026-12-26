"""Le poids passe d'une jambe à l'autre, en garde : le genou qui porte plie un peu plus, l'autre talon s'allège. Les pieds ne quittent pas le sol, la tête reste à la même hauteur."""
from depl import *
IMP=.70; END=2.40; MAIN='L'; COUPS=[]; PAS=0; POUSSE=[(.10,.50,'R'),(1.00,1.60,'L')]
T=corps(dict(w=K({0:.5,.10:.5,.55:.73,.80:.73,1.40:.27,1.70:.27,2.25:.5,END:.5}),pz=K({0:.985,.30:.966,.65:.955,1.05:.972,1.55:.955,2.0:.972,2.3:.985,END:.985}),
 rfh=K({0:.045,.55:.075,.80:.075,1.40:.018,1.70:.018,2.25:.045,END:.045}),lfh=K({0:.004,.55:.002,.90:.004,1.40:.034,1.70:.034,2.25:.004,END:.004}),
 tll=K({0:0,.60:2.5,.80:2.5,1.45:-2.5,1.70:-2.5,2.25:0,END:0}),tho=K({0:42,.60:39,.80:39,1.45:46,1.70:46,2.25:42,END:42}),pel=K({0:40,.60:38,.80:38,1.45:43,1.70:43,2.25:40,END:40})),END)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
