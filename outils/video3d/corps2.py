"""Direct au corps : les genoux fléchissent, le pied arrière pivote, l'épaule descend à hauteur de la cible, bras à l'horizontale ; retour en garde aussitôt."""
from coups import *
import direct as D0
DESCENTE=.25; IMP=.64; END=1.65; MAIN='R'; COUPS=[(.30,.64,'R','DB')]; DT=.04; G0=np.array(D0.G,float); F=np.array([-.070,.690,-.205]); f=lambda u:tuple(G0+(F-G0)*u)
d_=lambda n:K({**{(0 if t<=0 else round(t+DT,3)):(tuple(v) if np.ndim(v) else float(v)) for t,v in zip(D0.T[n].t,D0.T[n].v) if t<1.0},END:(tuple(D0.T[n].v[0]) if np.ndim(D0.T[n].v[0]) else float(D0.T[n].v[0]))})
T={n:(d_(n) if len(D0.T[n].t)>1 else D0.T[n]) for n in D0.T}
T.update(rw=K({0:f(0),.38:f(0),.46:f(.10),.52:f(.33),.58:f(.72),.62:f(.95),.64:f(1),.68:f(.99),.76:f(.70),.84:f(.34),.93:f(.08),1.01:f(0),END:f(0)}),
 pz=K({0:.985,.20:.968,.36:.915,.50:.830,.62:.775,.68:.773,.80:.830,.98:.945,1.16:.985,END:.985}),
 tlf=K({0:8,.30:9,.64:14,.70:14,1.02:8,END:8}),plf=K({0:5,.64:9,.70:9,1.02:5,END:5}),hpitch=K({0:19,.64:16,.70:16,1.02:19,END:19}),
 w=K({0:.5,.28:.44,.44:.50,.64:.63,.70:.63,1.05:.5,END:.5}),
 rfh=K({0:.045,.28:.045,.42:.080,.52:.120,.64:.150,.70:.150,.86:.120,1.10:.045,END:.045}))
def raw(t): return {n:g(t) for n,g in T.items()}
def pose(t):
    P=raw(t); P.update(px=0,py=0,upmix=.6); return balanced(P)
