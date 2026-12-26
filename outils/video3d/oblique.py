"""Pas en diagonale : le pied avant part vers l'avant et l'extérieur, son direct passe à côté ; puis tout le corps tourne sur le pied avant et le pied arrière revient en garde : de nouveau face à lui, sur son côté."""
from combo import *; from duo import *
IMP=.62; END=1.90; MAIN='L'; COUPS=[]; PAS=.30; DX=.36; DY=.20; BOUCLE=False; ANGLE=30; C0=(.165+DX,-.25-DY); POUSSE=[(.20,.48,'R')]; COTE='droite'; AZ=155; SOL_SOMBRE=1; ADVSIM=1; FENETRE=(.18,1.12)
A=lambda t:ANGLE*(lambda u:u*u*u*(10-15*u+6*u*u))(min(max((t-.47)/.35,0),1))
T=corps(dict(trajet([('l',.24,.48,DX,DY),('r',.46,.83,DX,DY)],END,lever=.016),
 w=K({0:.5,.18:.44,.32:.44,.48:.58,.64:.58,.82:.52,1.0:.5,END:.5}),
 pz=K({0:.985,.18:.965,.36:.950,.62:.955,.84:.972,1.05:.985,END:.985}),
 rfh=K({0:.045,.18:.050,.34:.085,.46:.095,.66:.055,.84:.045,END:.045}),lfh=K({0:.004,.24:.014,.46:.004,.56:.024,.70:.028,.84:.010,1.0:.004,END:.004}),
 pel=K({0:40,.44:41,.60:37,.76:39,.90:40,END:40}),tho=K({0:42,.44:43,.60:40,.76:41,.90:42,END:42}),hyaw=K({0:8,.36:8,.52:15,.70:11,.88:8,END:8}),
 pll=K({0:0,.34:2.,.62:0,END:0}),plf=K({0:5,.32:6.5,.62:5,END:5})),END)
adv=adversaire('direct',.02,VISAGE,.60,'R',recul=.02)
def raw(t): P={n:f(t) for n,f in T.items()}; P['A']=A(t); return P
def pose(t): P,o=resout(T,t); P['A']=A(t); return P,tourne(o,A(t),C0)
