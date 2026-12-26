"""Jab en reculant : il avance ; le pied arrière recule et le jab part dans le même temps, il vient dessus ; le pied avant revient avec le poing. Puis retour à la place."""
import jab
from depl import *; from duo import *
IMP=.55; END=1.95; MAIN='L'; COUPS=[(.28,.55,'L')]; PAS=.20; PIEDP='l'; POUSSE=[(.24,.46,'L')]; COTE='droite'; AZ=98; SOL_SOMBRE=1; ADVSIM=1; FENETRE=(.18,1.02)
J_=jab.T; g=lambda n:K({**{t:tuple(v) for t,v in zip(J_[n].t,J_[n].v) if 0<=t<1.0},END:tuple(J_[n].v[0])})
T=corps(dict({n:g(n) for n in('lw','le','lb','lcp','lce','rcp','rce','pel','tho')},**trajet([('r',.27,.46,0,-PAS),('l',.60,.78,0,-PAS),('l',1.14,1.38,0,PAS),('r',1.34,1.58,0,PAS)],END)),END)
T.update(w=K({0:.5,.22:.55,.36:.57,.46:.50,.55:.48,.68:.44,.80:.48,.95:.5,1.12:.45,1.24:.44,1.40:.53,1.58:.51,1.74:.5,END:.5}),
 pz=K({0:.985,.24:.968,.46:.960,.60:.960,.80:.972,.95:.982,1.14:.970,1.38:.966,1.58:.974,1.76:.985,END:.985}),
 lfh=K({0:.004,.24:.014,.40:.030,.55:.020,.68:.016,.80:.004,1.14:.012,1.38:.004,END:.004}),rfh=K({0:.045,.27:.055,.46:.050,.55:.045,.70:.040,.95:.045,1.14:.06,1.34:.080,1.56:.052,1.72:.045,END:.045}),
 tlf=K({0:8,.55:9,.95:8,END:8}),hpitch=K({0:19,.55:25,.64:25,.95:19,END:19}),hyaw=K({0:8,.55:5,.95:8,END:8}))
_f=resout(T,IMP)[1]['fistL']; AVA=.24
adv=adversaire('jab',0,VISAGE,.55,'L',retouche=dict(rw={0:(-.05,.02,-.15)},lw={0:(.05,0,-.17)}),temps={0:0,END:0},face=(_f,IMP),
 reel=dict(pas_adv(('l',.14,.36,-AVA),('r',.34,.54,-AVA),('r',1.12,1.36,AVA),('l',1.32,1.56,AVA)),w={0:0.,.14:0.,.30:.05,.50:.02,.64:-.09,.92:-.08,1.15:0.,9:0.},tlf={0:0.,.50:0.,.62:-3.,.90:-2.,1.20:0.,9:0.}))   # il avance, le jab l'arrête
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
