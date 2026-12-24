"""Pivot : tout le corps tourne de 45° (sens horaire vu de dessus) autour de la plante du pied avant ; le pied arrière pousse puis glisse derrière."""
from depl import *
IMP=.62; END=1.35; MAIN='L'; COUPS=[]; BOUCLE=False; ANGLE=45; C0=(.165,-.25); POUSSE=[(.22,.40,'R'),(.34,.66,'L')]
A=K({0:0,.30:0,.38:5,.47:23,.56:40,.64:45,END:45})
T=corps(dict(
 # repère du corps : le pied arrière part un peu avant la rotation et se pose un peu avant qu'elle finisse
 rfx=K({0:-.165,.28:-.165,.40:-.125,.50:-.13,.64:-.165,END:-.165}),rfz=K({0:0,.28:0,.32:.006,.44:.012,.60:.006,.66:0,END:0}),
 rfh=K({0:.045,.20:.036,.30:.075,.44:.070,.64:.045,END:.045}),
 lfh=K({0:.004,.24:.012,.34:.040,.50:.046,.64:.016,.80:.004,END:.004}),
 pel=K({0:40,.30:40,.42:37,.56:39,.72:40,END:40}),tho=K({0:42,.30:43,.42:40,.56:41,.72:42,END:42}),hyaw=K({0:8,.24:8,.36:17,.50:12,.70:8,END:8}),
 w=K({0:.5,.22:.50,.36:.62,.50:.62,.66:.53,.85:.5,END:.5}),
 pz=K({0:.985,.22:.970,.46:.966,.66:.974,.90:.985,END:.985})),END)
def raw(t): P={n:f(t) for n,f in T.items()}; P['A']=A(t); return P
def pose(t): P,o=resout(T,t); P['A']=A(t); return P,tourne(o,A(t),C0)
