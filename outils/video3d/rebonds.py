"""Rebonds en garde : petits sauts sur la plante, un en avant, un en arrière, un à gauche, un à droite. Les pieds gardent leur écart."""
from depl import *
import gym
T=10/24; END=4*T; CYCLE=END; TOURS=1; RALENTI=3; LENTS=1; COUPS=[]; MAIN='L'; IMP=T; AZ=-48; z_=gym.rebond(T,.120,None); TA=z_.appui; D_=.13
KP=gym.KP; f=lambda d:KP(d,END); G0={n:v for n,v in GARDE.items()}
def pas(d):   # valeur tenue pendant l'appui k (centré sur k*T), change pendant l'envol
    q={}; 
    for k,v in enumerate(d): q[(k*T-TA)%END if k else END-TA]=v; q[k*T+TA]=v
    return f(q)
Y=pas([0,-D_,0,0]); X=pas([0,0,0,D_])   # avant, retour, à sa gauche, retour
FH=lambda b,p:(lambda u:b+p*u)
u_=KP({0:0.,TA*.6:.35,TA:1.,T/2:.8,T-TA:.55,T-TA*.5:.12},T); fz_=KP({0:0,TA:0,T/2:.026,T-TA:0},T)
VERT=[(TA*.2,TA+.02,('piedR','cuisseR')),(T+TA*.2,T+TA+.02,('piedL','cuisseL')),(2*T+TA*.2,2*T+TA+.02,('piedR','cuisseR')),(3*T+TA*.2,3*T+TA+.02,('piedL','cuisseL'))]
def raw(t):
    P=dict(G0); u=u_(t); air=TA<t%T<T-TA; z=fz_(t) if air else 0.; x,y=X(t),Y(t)
    P.update(lfx=.165+x,rfx=-.165+x,lfy=-.25+y,rfy=.30+y,lfz=max(z,0),rfz=max(z,0),lfh=.020+.050*u,rfh=.050+.045*u,pz=G0['pz']+.012+.80*z_(t),w=.5+.05*np.sin(2*np.pi*t/(2*T))); return P
def pose(t): P=raw(t); P.update(px=0,py=0,upmix=.6); return balanced(P)
