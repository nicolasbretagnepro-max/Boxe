"""Parade, contre son jab : une petite tape du gant droit, de droite à gauche, au dernier moment. Le bras ne se tend pas."""
from duo import *
IMP=.72; END=1.50; MAIN='R'; CONTACT=1; COUPS=[]; DEF=1; COTE='droite'
GD=np.array(jab.T['rw'](0),float); e=lambda x,y,z:tuple(GD+[x,y,z]); D_=.19; P0,P1=.690,.765   # contact, fin de la tape
RW={0:e(0,0,0),.54:e(0,0,0),.62:e(.010,.070,.030),.69:e(.03,.12,.03),.765:e(.09,.11,-.03),.86:e(.06,.06,-.02),1.05:e(0,0,0),END:e(0,0,0)}
CH=lambda x,y:{0:x,.52:x,.76:y,.84:y,1.12:x,END:x}
T=defense(END,rw=RW,re={0:(-.35,.25,-1),.52:(-.35,.25,-1),.74:(-.50,.10,-1),1.05:(-.35,.25,-1),END:(-.35,.25,-1)},rb={0:(-.85,.5,.1),.52:(-.85,.5,.1),.69:(-.45,.75,.45),.80:(-.45,.75,.45),1.05:(-.85,.5,.1),END:(-.85,.5,.1)},
 tho=CH(42,33),pel=CH(40,36),pz=CH(.985,.968),w=CH(.5,.53),rcp=CH(14,20),lw=CH(tuple(G),tuple(G+[.02,-.10,.045])))
VERT=[(.54,.84,('brasR','epauleR')),(.56,.82,('buste',))]
DEVIE={0:(0,0,0),P0-D_:(0,0,0),P1-D_:(-.080,-.01,-.125),.66:(-.095,-.02,-.150),.72:(-.080,-.02,-.12),.98:(0,0,0),1.5:(0,0,0)}
adv=adversaire('jab',D_,VISAGE,.55,'L',retouche=dict(lw=DEVIE))
TOUCHE=('R','L',P0,P1)   # vérifié par verif3d.py
suit(T,adv,'R',[P0,.727,P1],lambda o,A,t:A['fistL']+(2*RG-.006)*nz(np.array([-.72,.18,.66])))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
