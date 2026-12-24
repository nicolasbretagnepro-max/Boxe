"""Étirement de la hanche : grand pas en avant, le bassin descend et avance, buste droit, genou arrière près du sol. Retour, puis l'autre jambe."""
from gym import *; mains()
END=5.4; LIBRE=1; COUPS=[]; MAIN='R'; IMP=2.6; AZ=-66; RALENTI=1.; MIROIR=(2.60,3.20); FENETRE=(0,END); Y_=-1.13; ta,tb,tc,td=.20,1.05,3.95,4.90
LY=K({0:0,ta+.05:0,tb-.03:Y_,tb:Y_,tc:Y_,tc+.05:Y_,td-.05:0,END:0}); LZ=K({0:0,ta:0,(ta+tb)/2:.085,tb-.12:.026,tb:0,tc:0,(tc+td)/2:.075,td:0,END:0}); LP=K({0:0,ta:0,ta+.15:12,tb-.12:-5,tb:0,tc:0,tc+.12:14,td-.1:6,td:0,END:0})
RH=K({0:.004,ta+.15:.004,tb:.110,1.7:.150,3.3:.150,tc:.115,td-.15:.010,td:.004,END:.004}); PZ=K({0:Z0-.018,ta:Z0-.024,tb:Z0-.265,1.70:Z0-.420,2.60:Z0-.475,3.20:Z0-.475,tc:Z0-.285,td:Z0-.024,END:Z0-.018}); CY=K({0:-.03,ta:.0,tb:-.50,1.70:-.560,2.60:-.620,3.20:-.620,tc:-.52,td-.1:-.03,td:-.02,END:-.03})
VERT=[(ta,tb,('cuisseL','piedL')),(tb+.15,3.30,('cuisseR','centre')),(tc-.1,td-.1,('piedL','cuisseL'))]
def raw(t): return dict(DEB,lfx=.105,rfx=-.105,lfa=-3.,rfa=5.,lfy=LY(t),lfz=LZ(t),lfp=LP(t),rfh=RH(t),pz=PZ(t),cx=0.,cy=CY(t),plf=0.,tlf=2.,hpitch=4.,lcp=2.,rcp=2.,lce=1.,rce=1.,lw=(.30,.02,-.62),rw=(-.30,.02,-.62))
def pose(t):
    P,o=plafond(raw(t),'L',.012,.008); [P.pop(k,0) for k in('lw','rw')]; P=hanches_(P,o); return resoutl(P,2)
