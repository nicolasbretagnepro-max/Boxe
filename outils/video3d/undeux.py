"""1-2 puis pas arrière : on entre avec le jab, on sort après le direct, impacts à 0.55 et 0.95 (0,40 s d'écart, relevé filmé). Assemblé à partir des deux gestes seuls."""
import jab,direct
from motion import *
D=.35; IMP=direct.IMP+D; IMP1=jab.IMP; END=1.95; MAIN='R'; PAS=jab.PAS; COUPS=[(.28,.55,'L'),(.62,.95,'R')]
FIN=dict(lw=.78,le=.76,lb=.80,lcp=.64,lce=.64)       # le bras avant finit son retour ; tout le reste enchaîne dès l'impact du jab
DEB=dict(lw=.94,le=.94,lb=.94,lcp=.95,lce=.95,rw=0,re=0,rb=0,rcp=0,rce=0,w=.90)
def suite(n):
    a,b=jab.T[n],direct.T[n]; fa=FIN.get(n,.62); db=DEB.get(n,.72); d={}
    if n not in('rw','re','rb','rcp','rce'): d={t:tuple(v) for t,v in zip(a.t,a.v) if 0<=t<=fa}
    else: d={0:tuple(b.v[1])}
    d.update({round(t+D,3):tuple(v) for t,v in zip(b.t,b.v) if t+D>=db and 0<t<=direct.END}); return K(d)
T={n:suite(n) for n in direct.T}
T.update(lfy=K({0:-.25,.30:-.25,.50:-.25-PAS,1.50:-.25-PAS,1.70:-.25,END:-.25}),lfz=K({0:0,.30:0,.40:.012,.50:0,1.50:0,1.60:.012,1.70:0,END:0}),
 rfy=K({0:.30,.56:.30,.71:.30-PAS,1.34:.30-PAS,1.54:.30,END:.30}),rfz=K({0:0,.56:0,.635:.010,.71:0,1.34:0,1.44:.010,1.54:0,END:0}))
# relance du 2 : le pied pousse, puis le bassin, puis le buste
def relance(n,d): f=T[n]; T[n]=K({**{t:tuple(v) for t,v in zip(f.t,f.v) if 0<=t<=.58 or .96<t<=END},**d})
relance('rfh',{.62:.086,.68:.104,.74:.132,.82:.150,.90:.158,.95:.160})
relance('rfa',{.62:43,.68:38,.76:22,.86:4,.95:-2})
relance('pel',{.64:52,.71:43,.79:20,.88:-4,.95:-13})
relance('tho',{.65:64,.74:52,.82:26,.90:-10,.95:-31})
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t):
    P=raw(t); P.update(px=0,py=0,upmix=.6); return balanced(P)
