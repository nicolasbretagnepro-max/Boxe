"""Pas chassés en garde : trois à gauche, trois à droite. Le pied du côté où l'on va s'écarte, l'autre le rejoint sans jamais le croiser ; on reste sur la plante des pieds, à la même hauteur."""
from depl import *
import gym
T=11/24; END=6*T; CYCLE=END; LIBRE=1; TOURS=2; RALENTI=2; LENTS=1; COUPS=[]; MAIN='L'; IMP=.3*T; AZ=-14; D_=.21; KP=gym.KP; G0={n:v for n,v in GARDE.items()}
a0,a1,b0,b1=.10*T,.56*T,.42*T,.90*T     # pied qui mène, pied qui suit ; un court instant sans appui entre les deux
def piste(mene):
    """position en x et hauteur d'un pied. mene : il mène vers sa gauche (pied gauche) ou vers sa droite (pied droit)"""
    X,Z={},{}; x=0.
    for k in range(6):
        g=k<3; m=(mene=='l')==g; u,v=(a0,a1) if m else (b0,b1); X[k*T+u]=x; Z[k*T+u]=0.; Z[k*T+(u+v)/2]=.030 if m else .034; x+=D_ if g else -D_; X[k*T+v]=x; Z[k*T+v]=0.
    return KP(X,END),KP(Z,END)
(LX,LZ),(RX,RZ)=piste('l'),piste('r'); BZ=KP({0:0.,.22*T:-.006,.50*T:.012,.78*T:-.004},T)
W_=KP({0:.5,**{k*T+.30*T:(.45 if k<3 else .55) for k in range(6)},**{k*T+.72*T:(.55 if k<3 else .45) for k in range(6)}},END)
VERT=[(k*T+.02,k*T+.46*T,('piedR','cuisseR') if k<3 else ('piedL','cuisseL')) for k in range(6)]
def raw(t):
    P=dict(G0); lz,rz=max(LZ(t),0),max(RZ(t),0); P.update(lfx=.165+LX(t),rfx=-.165+RX(t),lfz=lz,rfz=rz,lfh=.034+.5*lz,rfh=.062+.5*rz,pz=G0['pz']-.012+BZ(t),w=W_(t),pll=1.5*np.sin(2*np.pi*t/END)); return P
def pose(t): P=raw(t); P.update(px=0,py=0,upmix=.6); return balanced(P)
