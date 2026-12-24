"""Pompe lente : trois secondes pour descendre, corps droit ; en bas on pose les genoux, on remonte sur les genoux, puis on les relève."""
import pompes as p_
from appui import *
END=5.8; LIBRE=1; TENDUS=[(0,'LR'),(5.6,'LR')]; SOL=1; BASSIN=2; CONTACT=1; COUPS=[]; MAIN='R'; IMP=3.2; AZ=-62; RALENTI=1.; FENETRE=(0,END); Y0=p_.Y0
U=K({0:0,.15:0,3.15:1,3.70:1,4.75:0,END:0}); C_=K({0:0,3.20:0,3.62:1,4.85:1,5.45:0,END:0})      # C : genoux au sol
VERT=[(.20,3.15,('buste','epauleL','epauleR','centre')),(3.72,4.70,('buste','brasL','brasR'))]
ZG=.058; n_=('py','pz','tlf','plf')
def genoux(u):
    """appui sur les genoux : hanches sur la ligne épaules-genoux ; on descend les genoux par petites étapes depuis la pompe normale"""
    b=dict(p_.P_(u),lfy=Y0,rfy=Y0,lfp=66.,rfp=66.); q=p_._f(u); x=np.array([q['py'],q['pz'],q['tlf']])
    def P(v): return dict(b,py=v[0],pz=v[1],tlf=v[2],plf=v[2])
    kn=lambda o:(o['pos']['lowerleg01.L']+o['pos']['lowerleg01.R'])/2
    z0=float(kn(solve(dict(P(x),plf=q['plf'])))[2])
    for zg in np.linspace(z0,ZG,6)[1:]:
        def f(v):
            o=solve(P(v)); S=(o['SL']+o['SR'])/2; H=(o['hipL']+o['hipR'])/2; G=kn(o); w=nz((S-G)[1:]); d=(H-G)[1:]
            return [S[2]-(.633-.364*u),G[2]-zg,d[1]*w[0]-d[0]*w[1]]
        r=least_squares(f,x,x_scale=[.1,.1,10],xtol=1e-7,bounds=(x-[.12,.12,14],x+[.12,.12,14])); x=r.x
    if r.cost>1e-6: print('genoux',u,'écart',r.cost)
    return np.array([x[0],x[1],x[2],x[2]])
_u=(0,.25,.5,.75,1.); _g=PchipInterpolator(_u,np.array([genoux(u) for u in _u]))
def raw(t):
    u,c=float(U(t)),float(C_(t)); P=p_.P_(u); a=p_._f(u); a=np.array([a[k] for k in n_]); v=a*(1-c)+_g(u)*c; fp=p_.fp(u)*(1-c)+66.*c
    P.update(dict(zip(n_,map(float,v))),lfy=Y0,rfy=Y0,lfp=fp,rfp=fp); return P
def pose(t): P=raw(t); return P,solve(P)
