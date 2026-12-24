"""Marche active sur place, mains en garde : un pied est toujours au sol, le genou monte à mi-hauteur, on se pose sur la plante."""
from gym import *; mains()
T=13/24; END=2*T; CYCLE=2*T; TOURS=3; RALENTI=4; LENTS=1; COUPS=[]; MAIN='R'; IMP=T; T2=2*T; TA=T/2+.055; X=.100; AZ=-50
f=lambda d:KP(d,T2)
A1,P1=quitte(X,0.,.088,-7.); A2,P2=quitte(X,0.,.030,-7.)
AN=f({TA:A1,TA+.060:(X,A1[1]+.035,A1[2]+.075),T*.80:(X,.040,.300),T:(X,-.110,.385),T*1.20:(X,-.085,.300),T2-TA-.060:(X,A2[1]-.030,A2[2]+.062),T2-TA:A2})
PI=f({TA:P1,TA+.060:P1+9,T*.80:32,T:18,T*1.2:10,T2-TA-.06:P2,T2-TA:P2}); FH=f({0:.004,TA*.45:.010,TA*.75:.045,TA:.088,T:.06,T2-TA:.030,T2-TA*.65:.004}); CX=f({0:.080,T:-.080}); BRAS=f({0:1.,T:-1.}); PZ=f({0:0.,T/2:-.016,T:0.,T*1.5:-.016})
en=lambda u:(u+T)%T2-T
VERT=[(T*.52,T*1.10,('cuisseL','piedL')),(T*1.52,T2,('cuisseR','piedR')),(0,T*.10,('cuisseR','piedR'))]
def pied(P,s,u):
    s_=1 if s=='l' else -1; P[s+'fx']=s_*X; P[s+'fy']=0.; P[s+'fh']=FH(u); P[s+'fa']=-s_*7.
    if abs(en(u))>TA: ext(P,s,AN(u)*[s_,1,1],PI(u))
def raw(t):
    g=BRAS(t); P=dict(DEB,pz=Z0-.022+PZ(t),plf=1.,tlf=4.,hpitch=7.,cx=CX(t),cy=-.055,pel=4.*g,tho=-4.*g,pll=1.5*g,tll=-1.*g,lcp=12.,rcp=12.,lce=6.,rce=6.,lw=(.125,.215+.012*g,-.130+.012*g),rw=(-.125,.215-.012*g,-.130-.012*g),le=(.35,.2,-1),re=(-.35,.2,-1),lb=(.8,.6,.1),rb=(-.8,.6,.1))
    pied(P,'l',t); pied(P,'r',t-T); return P
def pose(t): return resoutl(raw(t))
