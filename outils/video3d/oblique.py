"""Pas oblique : le pied avant part en diagonale vers l'extérieur, le pied arrière suit et remet la garde face à lui ; puis retour. On sort de la ligne sans reculer."""
from depl import *
IMP=.46; END=2.10; MAIN='L'; COUPS=[]; PAS=.17; DX=.17; DY=.15; POUSSE=[(.20,.46,'R'),(1.14,1.40,'L')]
T=corps(dict(trajet([('l',.28,.46,DX,DY),('r',.44,.64,DX,DY),('r',1.22,1.40,-DX,-DY),('l',1.37,1.56,-DX,-DY)],END,lever=.016),
 w=K({0:.5,.20:.44,.33:.42,.46:.53,.62:.51,.78:.5,1.14:.55,1.28:.57,1.40:.46,1.56:.48,1.72:.5,END:.5}),
 pz=K({0:.985,.20:.965,.36:.955,.62:.970,.84:.985,1.14:.965,1.32:.955,1.56:.970,1.76:.985,END:.985}),
 rfh=K({0:.045,.20:.045,.32:.078,.44:.090,.62:.052,.78:.045,1.22:.045,1.31:.056,1.40:.050,1.56:.045,END:.045}),
 lfh=K({0:.004,.28:.014,.46:.004,1.14:.010,1.28:.038,1.38:.046,1.56:.008,1.72:.004,END:.004}),
 pll=K({0:0,.34:1.5,.62:0,1.14:0,1.30:-1.5,1.56:0,END:0}),plf=K({0:5,.32:6.5,.62:5,1.30:3.8,1.56:5,END:5})),END)
CAM=dict(corps=((-1.2,-5.0,1.32),(.08,-.12,.905),78),pieds=((-.75,-2.65,.70),(.08,-.12,.125),64),dessus=None)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
