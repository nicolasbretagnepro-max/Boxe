"""Pas de côté, jabs : deux pas à gauche, deux jabs légers, puis la même chose à droite. En garde, mains vides."""
import jab
from combo import *
from gym import mains; mains()
END=4.0; LIBRE=1; MAIN='L'; IMP=1.22; AZ=-38; RALENTI=1.; FENETRE=(0,END); PAS=.12; POUSSE=[]
IS=(1.22,1.68,3.16,3.62); COUPS=[(i-.25,i,'L') for i in IS]; ST=((.20,1),(.56,1),(2.14,-1),(2.50,-1))
pas=[]; W={0:.5}; Z={0:0.}; LH={0:0.}; RH={0:0.}
for a,s in ST:
    p,q=('l','r') if s>0 else ('r','l'); pas+=[(p,a,a+.17,s*PAS,0),(q,a+.14,a+.31,s*PAS,0)]
    W.update({a-.05:.5-.035*s,a+.05:.5-.055*s,a+.16:.5+.030*s,a+.27:.5+.020*s}); Z.update({a-.04:-.010,a+.08:-.018,a+.29:-.010})
    A,B=(LH,RH) if s>0 else (RH,LH); A.update({a-.02:0.,a+.08:.010,a+.17:0.}); B.update({a:0.,a+.15:.022,a+.21:.026,a+.31:.003})
for D,v in((W,.5),(Z,0.),(LH,0.),(RH,0.)): D.update({.94:v,2.02:v,2.88:v,END:v})
g=dict(lw=.93,pel=.75,tho=.80,pz=.6,rfh=.7); T=enchaine([(jab,i-.55,dict(gain=g)) for i in IS],END,pas,lever=.014)
W,Z,LH,RH=map(K,(W,Z,LH,RH)); _w,_z,_l,_r=(T[n] for n in('w','pz','lfh','rfh'))
T.update(w=lambda t:_w(t)+W(t)-.5,pz=lambda t:_z(t)+Z(t),lfh=lambda t:_l(t)+LH(t),rfh=lambda t:_r(t)+RH(t))
VERT=[(a-.02,a+.16,('piedR','cuisseR') if s>0 else ('piedL','cuisseL')) for a,s in ST]+[(i-.22,i+.05,('epauleL','brasL')) for i in IS]
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
