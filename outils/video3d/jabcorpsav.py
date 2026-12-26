"""Jab au corps en avançant : le pas et la flexion ensemble, l'épaule descend à hauteur de la cible, bras à l'horizontale ; retour en garde aussitôt."""
from coups import *
DESCENTE=.26; IMP=.60; END=1.75; MAIN='L'; COUPS=[(.28,.60,'L','DB')]; PAS=.22
GL_=np.array(jab.G,float); f=lambda u,z=0:tuple(GL_+(np.array([.02,.752,-.215])-GL_)*u+np.array([0,0,z]))
D=.05; d_=lambda n:K({**{(0 if t<=0 else round(t+D,3)):tuple(v) for t,v in zip(jab.T[n].t,jab.T[n].v) if t<1.0},END:tuple(jab.T[n].v[0])})
T=corps(dict({n:d_(n) for n in('le','lb','lcp','lce','rcp','rce','pel','tho')},**trajet([('l',.29,.53,0,PAS),('r',.57,.79,0,PAS),('r',1.17,1.37,0,-PAS),('l',1.33,1.53,0,-PAS)],END)),END)
T.update(lw=K({0:tuple(GL_),.32:tuple(GL_),.40:f(.12),.47:f(.38),.53:f(.70),.58:f(.95),.60:f(1),.64:f(.99),.72:f(.70),.80:f(.34),.88:f(.08),.96:tuple(GL_),END:tuple(GL_)}),
 pz=K({0:.985,.20:.965,.34:.915,.46:.830,.58:.768,.64:.766,.76:.830,.92:.945,1.06:.980,1.18:.970,1.42:.970,1.60:.985,END:.985}),
 w=K({0:.5,.26:.46,.40:.48,.60:.58,.68:.57,.95:.5,1.18:.54,1.34:.54,1.46:.47,1.60:.5,END:.5}),
 tlf=K({0:8,.30:9,.60:13,.68:13,.98:8,END:8}),plf=K({0:5,.60:7,.98:5,END:5}),hpitch=K({0:19,.60:14,.68:14,.98:19,END:19}),
 rfh=K({0:.045,.26:.040,.42:.075,.60:.105,.70:.095,.80:.060,.98:.045,1.18:.045,1.27:.055,1.36:.046,END:.045}),lfh=K({0:.004,.30:.012,.52:0,.9:0,1.20:.010,1.34:.034,1.51:.008,1.62:.004,END:.004}),
 rfa=K({0:50,.30:50,.60:43,.68:43,.98:50,END:50}))
def raw(t): return {n:g(t) for n,g in T.items()}
def pose(t): return resout(T,t)
