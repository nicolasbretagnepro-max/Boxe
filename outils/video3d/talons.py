"""Talons-fesses sur place, mains en garde : le talon remonte vers la fesse, le genou reste pointé vers le sol."""
from gym import *; mains()
T=9/24; END=2*T; CYCLE=2*T; TOURS=4; RALENTI=6; LENTS=1; COUPS=[]; MAIN='R'; IMP=T; AZ=-68; z_=rebond(T,.050,None); T2=2*T; TA=T/2+.026; X=.105
f=lambda d:KP(d,T2)
AN=f({TA:(X,.085,.178),TA+.050:(X,.215,.300),T*.80:(X,.375,.560),T:(X,.300,.815),T*1.20:(X,.365,.540),T2-TA-.045:(X,.150,.250),T2-TA:(X,.045,.168)})
PI=f({TA:38,TA+.050:62,T*.80:100,T:150,T*1.2:96,T2-TA-.045:46,T2-TA:22}); FH=f({0:.045,TA*.6:.078,TA:.132,T:.10,T2-TA:.080,T2-TA*.5:.052}); CX=f({0:.070,T:-.070}); BRAS=f({0:1.,T:-1.})
en=lambda u:(u+T)%T2-T
VERT=[(T*.55,T*1.04,('piedL',)),(T*.60,T*1.0,('cuisseL',)),(T*1.55,T2,('piedR',)),(T*1.60,T2,('cuisseR',))]
def pied(P,s,u):
    s_=1 if s=='l' else -1; P[s+'fx']=s_*X; P[s+'fy']=0.; P[s+'fh']=FH(u); P[s+'fa']=-s_*5.; P[s+'ka']=-s_*3.
    if abs(en(u))>TA: ext(P,s,AN(u)*[s_,1,1],PI(u))
def raw(t):
    g=BRAS(t); P=dict(DEB,pz=Z0+.040+z_(t),plf=5.,tlf=6.,hpitch=8.,cx=CX(t),cy=-.012,pel=3.*g,tho=-3.*g,pll=1.5*g,tll=-1.*g,lcp=12.,rcp=12.,lce=6.,rce=6.,lw=(.125,.215,-.130+.012*g),rw=(-.125,.215,-.130-.012*g),le=(.35,.2,-1),re=(-.35,.2,-1),lb=(.8,.6,.1),rb=(-.8,.6,.1))
    pied(P,'l',t); pied(P,'r',t-T); return P
AN,PI=colle(raw,AN,PI,TA,T2)
def pose(t): return resoutl(raw(t))
