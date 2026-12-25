"""Respiration : les bras montent sur les côtés en inspirant, redescendent plus lentement en soufflant. Épaules basses, rien ne force."""
from gym import *; mains('_ouvertes')
T=6.5; END=T; CYCLE=T; TOURS=1; RALENTI=1; LENTS=1; COUPS=[]; MAIN='R'; IMP=2.4; AZ=-30; VERT=[(.10,2.45,('buste','epauleL','epauleR'))]
U=KP({0:0.,.35:.05,1.3:.60,2.35:1.,2.75:1.,4.3:.50,5.8:.05,6.2:0.},T)
def raw(t):
    u=float(U(t)); P=dict(DEB,lfx=.125,rfx=-.125,lfa=-8.,rfa=8.,pz=Z0-.007+.005*u,plf=2.,tlf=4.-5.*u,hpitch=6.-7.*u,cy=.088,upmix=0.,lcp=2.-5*u,rcp=2.-5*u,lce=1.+9*u,rce=1.+9*u)
    P.update(lfk=(8.+6*u,-76.+82*u,166.,20.+30*u),rfk=(8.+6*u,-76.+82*u,166.,20.+30*u),lb=(.9,.1-.3*u,.1+.8*u),rb=(-.9,.1-.3*u,.1+.8*u)); return P
def pose(t): return resoutl(raw(t))
