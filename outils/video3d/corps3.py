"""Crochet avant au corps (foie) : les genoux descendent, puis la hanche tourne ; avant-bras à peu près parallèle au sol, l'autre main au visage."""
from coups import *
DESCENTE=.26; IMP=.70; END=1.42; MAIN='L'; COUPS=[(.34,.70,'L','CB')]; PIEDP='l'
GL_=np.array(jab.G,float); D=.05
d_=lambda n:K({**{(0 if t<=0 else round(t+D,3)):tuple(v) for t,v in zip(hook.T[n].t,hook.T[n].v) if t<1.19},END:tuple(hook.T[n].v[0])})
T=avec({n:d_(n) for n in hook.T if n not in('lfk','lb')},END,
 pz={0:.985,.18:.950,.32:.850,.42:.812,.58:.815,.70:.835,.80:.842,.98:.930,1.18:.982,END:.985},
 plf={0:5,.32:8,.70:6,1.15:5,END:5},tlf={0:8,.32:13,.70:13,.80:12,1.16:8,END:8},tll={0:0,.32:8,.52:8,.70:5,.80:4,1.16:0,END:0},
 hpitch={0:19,.32:12,.70:16,.80:16,1.16:19,END:19},lcp={0:12,.70:20,.80:20,1.12:12,END:12},lce={0:7,.40:4,.70:8,.80:8,1.12:7,END:7},
 rw={0:tuple(hook.T['rw'](0)),.32:(-.150,.130,-.128),.92:(-.150,.130,-.128),1.15:tuple(hook.T['rw'](0)),END:tuple(hook.T['rw'](0))},
 lw=chemin(GL_,{.20:(.165,.270,-.200),.32:(.195,.190,-.300),.44:(.225,.175,-.395),.54:(.245,.310,-.430),.62:(.215,.440,-.420),.70:(.062,.480,-.405),.76:(.010,.455,-.395),.86:(.070,.355,-.330),.98:(.145,.295,-.215),1.10:tuple(GL_)},END),
 le={0:(.25,.1,-1),.30:(.35,-.5,-1),.46:(.40,-.7,-1),.56:(.65,-.45,-.85),.63:(.9,-.2,-.6),.70:(1,-.1,-.55),.80:(1,-.1,-.6),1.08:(.25,.1,-1),END:(.25,.1,-1)},
 lb={0:(.8,.6,.1),.36:(.9,.3,.2),.54:(.6,.75,.3),.70:(.15,.95,.35),.78:(.15,.95,.35),1.08:(.8,.6,.1),END:(.8,.6,.1)})
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
