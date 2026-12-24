"""Marche active : deux pas en avant, deux en arrière, mains hautes. En avant on pose le talon, en arrière la pointe."""
from gym import *; mains()
COUPS=[]; LIBRE=1; MAIN='R'; AZ=-62; RALENTI=1.; E_=.38; D_=.46; T0=.10     # longueur d'un pas, durée d'un pas
PASR=[('l',0,-E_),('r',0,-2*E_),('l',-E_,-2*E_),('r',-2*E_,-E_),('l',-2*E_,0),('r',-E_,0)]; END=T0*2+D_*6; FENETRE=(0,END); IMP=T0+D_*1.75
def pistes_(s):
    Y,Z,A={0:0.},{0:0.},{0:0.}
    for i,(q,a,b) in enumerate(PASR):
        t0=T0+i*D_; u=lambda k:round(t0+k*D_,4)
        if q!=s: continue
        av=b<a
        if av: Y.update({u(.06):a,u(.90):b}); A.update({u(-.45):0.,u(.06):30.,u(.30):34.,u(.62):6.,u(.90):-9.,u(1.10):0.}); Z.update({u(.06):0.,u(.35):.055,u(.68):.060,u(.90):.036,u(1.10):0.})
        else: Y.update({u(.06):a,u(.88):b}); A.update({u(-.15):0.,u(.06):3.,u(.35):14.,u(.88):24.,u(1.25):0.}); Z.update({u(.06):0.,u(.45):.070,u(.70):.045,u(.88):0.})
    f=lambda d,v:K({**{k:x for k,x in d.items() if 0<=k<END},END:v}); return f(Y,0.),f(Z,0.),f(A,0.)
PI_={s:pistes_(s) for s in 'lr'}; h=lambda k:round(T0+k*D_,4)
CY=K({0:-.05,h(0):-.06,h(1):-.24,h(2):-.60,h(3):-.80,h(3.35):-.79,h(4):-.60,h(5):-.23,h(6):-.05,END:-.05}); CX=K({0:0.,h(.45):-.060,h(1.45):.060,h(2.45):-.060,h(3.45):.060,h(4.45):-.060,h(5.45):.060,h(6.1):0.,END:0.})
VERT=[(h(i)-.02,h(i)+.40,(('cuisse'+q.upper()),('pied'+q.upper()))) for i,(q,_,_) in enumerate(PASR)]; G_=K({0:0.,h(.7):-1.,h(1.7):1.,h(2.6):-.4,h(3.7):1.,h(4.7):-1.,h(5.7):.4,END:0.})
def raw(t):
    g=float(G_(t)); P=dict(DEB,lfa=-6.,rfa=6.,cx=float(CX(t)),cy=float(CY(t)),pz=Z0-.030,plf=1.,tlf=4.,hpitch=7.,pel=5.*g,tho=-4.*g,lcp=12.,rcp=12.,lce=6.,rce=6.,lw=(.125,.215+.010*g,-.130),rw=(-.125,.215-.010*g,-.130),le=(.35,.2,-1),re=(-.35,.2,-1),lb=(.8,.6,.1),rb=(-.8,.6,.1))
    for s,sg in(('l',1),('r',-1)): y,z,a=PI_[s]; P.update({s+'fx':sg*.095,s+'fy':float(y(t)),s+'fz':float(z(t)),s+'fp':float(a(t))})
    return P
def pose(t): P,_=plafond(raw(t),'L',.010,.006); P,_=plafond(P,'R',.010,.006); return resoutl(P,2)
