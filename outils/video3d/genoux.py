"""Montées de genoux sur place, mains en garde : le genou monte à la hanche, on reste sur la plante, buste droit."""
from gym import *; mains()
T=10/24; END=2*T; CYCLE=2*T; TOURS=3; RALENTI=6; LENTS=1; COUPS=[]; MAIN='R'; IMP=T; z_=rebond(T,.045,None); T2=2*T; TA=T/2+.030; X=.105
f=lambda d:KP(d,T2)
# cheville gauche en l'air (centre T) : trajectoire avant-haut ; appui centré sur 0
AN=f({TA:(X,.060,.175),TA+.055:(X,.105,.300),T*.80:(X,.035,.440),T:(X,-.215,.560),T*1.20:(X,-.170,.440),T2-TA-.050:(X,-.055,.240),T2-TA:(X,-.010,.165)})
PI=f({TA:34,TA+.055:48,T*.80:40,T:16,T*1.2:18,T2-TA-.05:22,T2-TA:20})
FH=f({0:.045,TA*.6:.075,TA:.120,T:.10,T2-TA:.074,T2-TA*.5:.050}); CX=f({0:.075,T:-.075})
en=lambda u:(u+T)%T2-T
VERT=[(T*.52,T*1.06,('cuisseL',)),(T*1.52,T2*1.0,('cuisseR',)),(0,T*.06,('cuisseR',)),(T*.25,T*.70,('piedL',)),(T*1.25,T*1.70,('piedR',))]
BRAS=f({0:1.,T:-1.})
def pied(P,s,u):
    s_=1 if s=='l' else -1; P[s+'fx']=s_*X; P[s+'fy']=0.; P[s+'fh']=FH(u); P[s+'fa']=-s_*6.
    if abs(en(u))>TA: a=AN(u)*[s_,1,1]; ext(P,s,a,PI(u))
def raw(t):
    g=BRAS(t); P=dict(DEB,pz=Z0+.036+z_(t),plf=-3.,tlf=4.,hpitch=8.,cx=CX(t),cy=-.012,pel=5.*g,tho=-4.*g,pll=1.5*g,tll=-1.*g,lcp=12.,rcp=12.,lce=6.,rce=6.,lw=(.125,.215,-.130+.015*g),rw=(-.125,.215,-.130-.015*g),le=(.35,.2,-1),re=(-.35,.2,-1),lb=(.8,.6,.1),rb=(-.8,.6,.1))
    pied(P,'l',t); pied(P,'r',t-T); return P
AN,PI=colle(raw,AN,PI,TA,T2)
def pose(t): return resoutl(raw(t))
