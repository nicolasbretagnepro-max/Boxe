"""1-2, puis pas arrière : les deux poings reviennent, puis le pied arrière recule et le pied avant suit de la même distance."""
import undeux
from combo import *
IMP=.95; END=2.05; MAIN='R'; PAS=.24; BOUCLE=False; COUPS=[(.28,.55,'L'),(.62,.95,'R')]; POUSSE=[(1.18,1.42,'L')]; FENETRE=(.22,1.72)
T=enchaine([(undeux,0,{})],END,[('r',1.22,1.46,0,-PAS),('l',1.42,1.66,0,-PAS)],
 )
_a=T['rfh'],T['lfh'],T['w'],T['pz']
_p=dict(rfh=K({0:0,1.14:0,1.26:.022,1.38:.016,1.50:0,END:0}),lfh=K({0:0,1.16:0,1.34:.030,1.46:.036,1.66:.006,1.80:0,END:0}),w=K({0:0,1.08:0,1.22:.05,1.36:.04,1.48:-.03,1.62:-.03,1.80:0,END:0}),pz=K({0:0,1.08:0,1.24:-.014,1.46:-.020,1.66:-.010,1.84:0,END:0}))
for _n in _p: T[_n]=(lambda f,g:lambda t:f(t)+g(t))(T[_n],_p[_n])
CAM=dict(corps=((-3.75,-3.45,1.35),(-.02,-.02,.91),79),pieds=((-1.62,-2.02,.66),(.02,.13,.135),60),dessus=None)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
