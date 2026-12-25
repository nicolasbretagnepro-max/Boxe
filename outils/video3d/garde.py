"""Garde, droitier : rebond léger sur les avant-pieds, mains à hauteur de joue. Boucle de 1,2 s, jouée quatre fois."""
import jab
from motion import *
IMP=.3; END=4.8; MAIN='L'; COUPS=[]; T=dict(jab.T)
def raw(t):
    P={n:f(0) for n,f in T.items()}; b=(1-np.cos(2*np.pi*t/.6))/2; s=np.sin(2*np.pi*t/1.2)
    P['pz']+=-.022*b; P['lfh']=.010+.012*(1-b); P['rfh']+=.022*(1-b); P['w']+=.05*s; P['tho']+=2*s; P['lw']=P['lw']+np.array([0,.006,-.008])*b; return P
def pose(t):
    P=raw(t); P.update(px=0,py=0,upmix=.6); return balanced(P)
