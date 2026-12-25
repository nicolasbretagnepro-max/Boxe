"""Planche courte : avant-bras et genoux au sol, corps droit des épaules aux genoux, ventre serré. On tient, on respire."""
import planche as L
from appui import *
END=3.0; CYCLE=3.0; TOURS=1; RALENTI=1; LENTS=1; SOL=1; BASSIN=2; CONTACT=1; COUPS=[]; MAIN='R'; IMP=1.; AZ=-62; VERT=[(.0,3.0,('centre','buste'))]
ZG=.058; SZ=L.HC_+.280; kn=lambda o:(o['pos']['lowerleg01.L']+o['pos']['lowerleg01.R'])/2
def _P(v): return dict(L._o,py=v[0],pz=v[1],tlf=v[2],plf=v[2],lfy=v[3],rfy=v[3],hpitch=v[2]-4)
def _f(zg):
    def f(v):
        o=solve(_P(v)); S=(o['SL']+o['SR'])/2; H=(o['hipL']+o['hipR'])/2; G=kn(o); w=nz((S-G)[1:]); d=(H-G)[1:]; return [S[1]-L.EY,S[2]-SZ,G[2]-zg,d[1]*w[0]-d[0]*w[1]]
    return f
_x=np.array([L._o['py'],L._o['pz'],L._o['tlf'],L._o['lfy']]); _z=float(kn(solve(L._o))[2])
for _zg in np.linspace(_z,ZG,8)[1:]: _r=least_squares(_f(_zg),_x,x_scale=[.1,.1,10,.1],xtol=1e-8); _x=_r.x
if _r.cost>1e-6: print('planche courte, écart',_r.cost)
_o=_P(_x)
def raw(t): b=np.sin(2*np.pi*t/3.0); P=dict(_o); P['tlf']+=.5*b; P['pz']+=.0015*b; return P
def pose(t): P=raw(t); return P,solve(P)
