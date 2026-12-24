"""Jab en reculant : le pied arrière recule et le jab part dans le même temps ; le pied avant revient avec le poing. Puis retour à la place."""
import jab
from depl import *
IMP=.55; END=1.75; MAIN='L'; COUPS=[(.28,.55,'L')]; PAS=.14; PIEDP='l'; POUSSE=[(.24,.46,'L')]
J_=jab.T; g=lambda n:K({**{t:tuple(v) for t,v in zip(J_[n].t,J_[n].v) if 0<=t<1.0},END:tuple(J_[n].v[0])})
T=corps(dict({n:g(n) for n in('lw','le','lb','lcp','lce','rcp','rce','pel','tho')},**trajet([('r',.27,.46,0,-PAS),('l',.60,.78,0,-PAS),('l',1.12,1.28,0,PAS),('r',1.25,1.42,0,PAS)],END)),END)
T.update(w=K({0:.5,.22:.55,.36:.57,.46:.50,.55:.48,.68:.44,.80:.48,.95:.5,1.10:.45,1.20:.44,1.28:.52,1.42:.51,1.55:.5,END:.5}),
 pz=K({0:.985,.24:.968,.46:.960,.60:.960,.80:.972,.95:.982,1.12:.970,1.28:.968,1.45:.978,1.6:.985,END:.985}),
 lfh=K({0:.004,.24:.014,.40:.030,.55:.020,.68:.016,.80:.004,1.12:.012,1.28:.004,END:.004}),rfh=K({0:.045,.27:.055,.46:.050,.55:.045,.70:.040,.95:.045,1.12:.06,1.24:.078,1.42:.050,1.55:.045,END:.045}),
 tlf=K({0:8,.55:9,.95:8,END:8}),hpitch=K({0:19,.55:25,.64:25,.95:19,END:19}),hyaw=K({0:8,.55:5,.95:8,END:8}))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
