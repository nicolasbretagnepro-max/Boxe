"""1-2 : jab puis direct, impacts à 0.55 et 0.95 (0,40 s d'écart, relevé filmé). Assemblé à partir des deux gestes seuls."""
import jab,direct
from motion import *
D=.35; IMP=direct.IMP+D; IMP1=jab.IMP; END=direct.END+D; MAIN='R'
FIN=dict(lw=.78,le=.76,lb=.80,lcp=.64,lce=.64)       # le bras avant finit son retour ; tout le reste enchaîne dès l'impact du jab
DEB=dict(lw=.94,le=.94,lb=.94,lcp=.95,lce=.95,rw=0,re=0,rb=0,rcp=0,rce=0,w=.90)
def suite(n):
    a,b=jab.T[n],direct.T[n]; fa=FIN.get(n,.62); db=DEB.get(n,.72); d={}
    if n not in('rw','re','rb','rcp','rce'): d={t:tuple(v) for t,v in zip(a.t,a.v) if 0<=t<=fa}
    else: d={0:tuple(b.v[1])}
    d.update({round(t+D,3):tuple(v) for t,v in zip(b.t,b.v) if t+D>=db and 0<t<=direct.END}); return K(d)
T={n:suite(n) for n in jab.T}
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t):
    P=raw(t); P.update(px=0,py=0,upmix=.6); return balanced(P)
