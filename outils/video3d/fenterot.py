"""Fente et rotation : en position de fente, le buste tourne vers la jambe avant, bras ouverts ; bassin et genoux ne bougent pas."""
from gym import *; mains(); import fente as F
END=2.8; LIBRE=1; COUPS=[]; MAIN='R'; IMP=1.2; AZ=-58; RALENTI=1.; MIROIR=(1.10,1.45); FENETRE=(0,END); U=K({0:0,.20:0,1.10:1,1.45:1,2.50:0,END:0}); VERT=[(.20,1.45,('buste','centre')),(1.50,2.45,('buste','centre'))]
_b=dict(F.raw(1.35)); _b['pz']+=.045; _b['lfp']=58.
def raw(t):
    u=float(U(t)); P=dict(_b); a=np.radians(-52*u)       # épaules : vers sa droite, la jambe avant
    P.update(pel=3.*u,tho=52.*u,hyaw=46.*u,tlf=5.,hpitch=4.,lfk=(82.-34*u,-4.,60.+100*u,2.),rfk=(82.-88*u,-4.,60.+100*u,2.),lcp=8.-4*u,rcp=8.-16*u,lbl=1,rbl=1,lb=(.45,.1,.9),rb=(-.45,.1,.9)); [P.pop(k,0) for k in('lw','rw')]; return P
def pose(t): return resoutl(raw(t))
