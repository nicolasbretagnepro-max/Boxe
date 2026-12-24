"""Déplacements : trajets des pieds, et rotation de tout le corps autour d'un appui."""
import jab
from motion import *
G=np.array(jab.G,float); GARDE={n:f(0) for n,f in jab.T.items()}
def trajet(pas,END,lever=.012):
    """pas : [(pied, début, fin, dx vers sa gauche, dy vers l'avant)]. Le pied rase le sol, l'autre ne bouge pas."""
    T={}
    for s,x0,y0 in(('l',.165,-.25),('r',-.165,.30)):
        X,Y,Z={0:x0},{0:y0},{0:0.}; x,y=x0,y0
        for p,a,b,dx,dy in sorted(pas,key=lambda q:q[1]):
            if p!=s: continue
            X[a]=x;Y[a]=y;Z[a]=0.; x+=dx;y-=dy; X[b]=x;Y[b]=y;Z[b]=0.; Z[(a+b)/2]=lever
        X[END]=x;Y[END]=y;Z[END]=0.; T.update({s+'fx':K(X),s+'fy':K(Y),s+'fz':K(Z)})
    return T
def corps(T,END):
    """garde complète, remplacée par les pistes données"""
    D={n:K({0:v,END:v}) for n,v in GARDE.items()}; D.update(T); return D
def tourne(o,a,c):
    """tourne tout le corps de a degrés (sens horaire vu de dessus) autour du point c"""
    R=Rz(a); c=np.array([c[0],c[1],0.]); v=lambda p:R@(p-c)+c; q=dict(o)
    q['D']={n:R@M for n,M in o['D'].items()}; q['pos']={n:v(p) for n,p in o['pos'].items()}
    for n,x in o.items():
        if n in('GL','GR'): q[n]=(v(x[0]),R@x[1])
        elif isinstance(x,np.ndarray) and x.shape==(3,): q[n]=v(x)
    q['mf']={s:v(p) for s,p in o['mf'].items()}; return q
def resout(T,t):
    P={n:f(t) for n,f in T.items()}; P.update(px=0,py=0,upmix=.6); return balanced(P)
