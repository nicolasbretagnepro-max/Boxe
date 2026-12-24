"""Fente arrière : grand pas en arrière, descente droite, le genou arrière frôle le sol, retour en poussant dans le talon avant."""
from gym import *; mains()
END=3.2; LIBRE=1; COUPS=[]; MAIN='R'; IMP=1.45; AZ=-68; RALENTI=1.; MIROIR=(1.40,1.65); FENETRE=(0,END)
Y_=.86; ta,tb,tc,td=.15,.80,2.20,2.95     # départ du pied, posé, repart, revenu
LY=K({0:0,ta+.05:0,tb-.03:Y_,tb:Y_,tc:Y_,tc+.05:Y_,td-.05:0,END:0}); LZ=K({0:0,ta:0,(ta+tb)/2:.075,tb:.022,tc:.022,(tc+td)/2:.085,td:0,END:0}); LP=K({0:0,ta:0,ta+.12:16,tb-.1:46,tb:50,1.45:64,1.60:64,tc:48,tc+.15:40,td-.1:10,td:0,END:0})
PZ=K({0:Z0-.016,ta:Z0-.020,tb-.10:Z0-.165,1.45:Z0-.470,1.60:Z0-.470,tc:Z0-.255,tc+.20:Z0-.215,td:Z0-.020,END:Z0-.016}); CY=K({0:-.03,ta:-.045,tb:.20,1.45:.385,1.60:.385,tc:.17,td:-.045,END:-.03})
VERT=[(ta,tb,('cuisseL','piedL')),(tb,1.50,('cuisseR','cuisseL')),(1.62,tc+.35,('piedR','cuisseR'))]
def raw(t): return dict(DEB,lfx=.105,rfx=-.105,lfa=-3.,rfa=5.,lfy=LY(t),lfz=LZ(t),lfp=LP(t),pz=PZ(t),cy=CY(t),cx=0.,plf=5.,tlf=6.,hpitch=6.,lcp=6.,rcp=6.,lw=(.085,.250,-.330),rw=(-.085,.250,-.330),le=(.6,-.2,-1),re=(-.6,-.2,-1),lb=(.9,.4,.1),rb=(-.9,.4,.1))
def pose(t): return resoutl(raw(t))
