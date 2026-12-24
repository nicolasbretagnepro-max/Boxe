"""Boxer skip : le poids passe d'un pied sur l'autre à chaque tour de corde, l'autre pied décolle à peine, un peu devant."""
from gym import *
mains(); T=11/24; END=2*T; CYCLE=2*T; TOURS=3; RALENTI=6; LENTS=1; COUPS=[]; MAIN='R'; IMP=0; z_=rebond(T,.125,None); TA=z_.appui; T2=2*T
f=lambda d:KP(d,T2); X=.095
# pied gauche : appui centré sur 0 ; en l'air pendant l'appui droit, centré sur T
FH=f({0:.055,TA*.55:.074,TA:.100,T/2+.02:.080,T:.055,T2-T/2:.050,T2-TA:.080,T2-TA*.5:.062})
FZ=f({0:0,TA:0,T/2:.042,T*.80:.062,T:.075,T*1.20:.066,T2-T/2:.048,T2-TA-.012:.006,T2-TA:0})
FY=f({0:0,TA:0,T*.78:-.045,T:-.055,T*1.2:-.045,T2-TA:0})
CX=f({0:.055,T:-.055}); INC=f({0:2.2,T:-2.2})
en=lambda u:(u+T)%T2-T
VERT=[(TA*.15,TA+.02,('piedL',)),(T-TA*.75,T+TA+.02,('piedR',))]
def pied(P,s,u):
    s_=1 if s=='l' else -1; air=abs(en(u))>TA+1e-9; P[s+'fx']=s_*X; P[s+'fh']=FH(u); P[s+'fz']=max(0.,FZ(u)) if air else 0.; P[s+'fy']=FY(u) if air else 0.
def raw(t):
    a=2*np.pi*(t/T-.5); y=.045+.016*np.sin(a); h=-.640-.016*np.cos(a); P=dict(DEB,pz=Z0+.028+z_(t),plf=3.,tlf=3.,hpitch=6.,cx=CX(t),cy=-.085,pll=-INC(t),tll=INC(t)*.6,lw=(.335,y,h),rw=(-.335,y,h),le=(.35,-1,-.35),re=(-.35,-1,-.35),lb=(.25,-.35,-1),rb=(-.25,-.35,-1))
    pied(P,'l',t); pied(P,'r',t-T); return P
def pose(t): return resoutl(raw(t))
def objet(o,t): return dict(corde=corde(o,t/T-.48),poignees=bouts(o))
