"""Chaise contre le mur : dos collé au mur, on glisse jusqu'à mi-hauteur, on tient, genoux au-dessus des chevilles, puis on remonte."""
from gym import *; mains()
END=4.4; LIBRE=1; COUPS=[]; MAIN='R'; IMP=2.1; AZ=-64; RALENTI=1.; MIROIR=(1.80,2.60); FENETRE=(0,END); CONTACT=1; TITRE_Y=-8; PY=.435; VERT=[(.35,1.35,('cuisseL','cuisseR')),(1.35,3.05,('cuisseL','cuisseR','centre')),(3.05,4.05,('cuisseL','cuisseR'))]
PZ=K({0:Z0-.085,.25:Z0-.085,1.35:Z0-.265,3.05:Z0-.265,4.15:Z0-.085,END:Z0-.085})
def raw(t): return dict(DEB,lfx=.125,rfx=-.125,lfa=-6.,rfa=6.,lka=-7.,rka=7.,px=0.,py=PY,pz=PZ(t)+.0015*np.sin(2*np.pi*t/END),plf=0.,tlf=0.,hpitch=1.,lcp=-2.,rcp=-2.,lce=0.,rce=0.,lw=(.31,.09,-.78),rw=(-.31,.09,-.78),le=(.8,-.5,-.2),re=(-.8,-.5,-.2))
def pose(t): P=raw(t); return P,solve(P)
_v=skin(pose(1.8)[1],'body'); YM=float(_v[_v[:,2]>.6][:,1].max())+.004
def objet(o,t): return dict(murD=(0.,YM,1.15,1.80))
