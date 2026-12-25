"""Petit trot sur place, mains en garde : petites foulées, on se reçoit sur la plante, le talon remonte à peine."""
from gym import *; mains()
T=9/24; END=2*T; CYCLE=2*T; TOURS=4; RALENTI=6; LENTS=1; COUPS=[]; MAIN='R'; IMP=T; AZ=-60; z_=rebond(T,.045,None); T2=2*T; TA=T/2+.026; X=.100
f=lambda d:KP(d,T2)
AN=f({TA:(X,.062,.172),TA+.050:(X,.118,.240),T*.80:(X,.150,.305),T:(X,.100,.335),T*1.20:(X,.050,.300),T2-TA-.045:(X,-.005,.218),T2-TA:(X,-.004,.160)})
PI=f({TA:36,TA+.050:48,T*.80:54,T:46,T*1.2:35,T2-TA-.045:25,T2-TA:18}); FH=f({0:.040,TA*.6:.070,TA:.120,T:.10,T2-TA:.070,T2-TA*.5:.046}); CX=f({0:.068,T:-.068}); BRAS=f({0:1.,T:-1.})
en=lambda u:(u+T)%T2-T
VERT=[(T*.55,T*1.06,('piedL','cuisseL')),(T*1.55,T2,('piedR','cuisseR')),(0,T*.06,('piedR','cuisseR'))]
def pied(P,s,u):
    s_=1 if s=='l' else -1; P[s+'fx']=s_*X; P[s+'fy']=0.; P[s+'fh']=FH(u); P[s+'fa']=-s_*6.; P[s+'ka']=-s_*4.
    if abs(en(u))>TA: ext(P,s,AN(u)*[s_,1,1],PI(u))
def raw(t):
    g=BRAS(t); P=dict(DEB,pz=Z0+.027+z_(t),plf=4.,tlf=5.,hpitch=8.,cx=CX(t),cy=-.012,pel=3.*g,tho=-4.*g,pll=1.5*g,tll=-1.*g,lcp=12.,rcp=12.,lce=6.,rce=6.,lw=(.125,.215+.010*g,-.135+.014*g),rw=(-.125,.215-.010*g,-.135-.014*g),le=(.35,.2,-1),re=(-.35,.2,-1),lb=(.8,.6,.1),rb=(-.8,.6,.1))
    pied(P,'l',t); pied(P,'r',t-T); return P
AN,PI=colle(raw,AN,PI,TA,T2)
def pose(t): return resoutl(raw(t))
