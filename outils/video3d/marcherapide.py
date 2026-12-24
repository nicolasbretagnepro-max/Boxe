"""Marche rapide sur place, bras relâchés : ils balancent à l'opposé des jambes, un pied est toujours au sol."""
from gym import *; mains(); import marche as M
V_=13/11; END=M.END/V_; CYCLE=END; TOURS=4; RALENTI=4; LENTS=1; COUPS=[]; MAIN='R'; IMP=M.T/V_; AZ=-50; VERT=[(a/V_,b/V_,z) for a,b,z in M.VERT]
def raw(t):
    t=t*V_
    P=M.raw(t); g=float(M.BRAS(t)); [P.pop(k,0) for k in('lw','rw')]; b=lambda q:(.275,.03+.21*q,-.760+.065*q*q+.03*q)
    x,y,z=b(g); P['lw']=(x,y,z); x,y,z=b(-g); P['rw']=(-x,y,z); P.update(lcp=4.+5*g,rcp=4.-5*g,lce=2.,rce=2.,tho=-6.*g,hpitch=4.,le=(.5,-1,-.35),re=(-.5,-1,-.35),lb=(1,.15,0),rb=(-1,.15,0)); return P
def pose(t): return resoutl(raw(t))
