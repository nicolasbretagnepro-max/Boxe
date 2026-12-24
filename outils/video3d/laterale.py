"""Planche latérale : avant-bras au sol, coude sous l'épaule. Les hanches montent jusqu'à la ligne droite, on tient, on redescend."""
from appui import *; mains()
END=3.2; LIBRE=1; SOL=1; CONTACT=1; COUPS=[]; MAIN='R'; IMP=1.4; AZ=16; RALENTI=1.; FENETRE=(0,END)
U=K({0:0,.25:0,1.15:1,2.00:1,2.95:0,END:0}); VERT=[(.25,2.05,('centre','buste','epauleL'))]
ANG=74.0; A=Ry(ANG); dn=A.T@np.array([0,0,-1.]); av=np.array([0,-1.,0]); ZF=Z0-.004
def P_(v,E): px,pz,tl=v; return dict(DEB,lfx=.052,rfx=-.052,lfy=0.,rfy=.0,lfa=0.,rfa=0.,lka=0.,rka=0.,lfh=.004,rfh=.004,px=px,py=.02,pz=pz,plf=0.,tlf=0.,pll=tl,tll=tl,hyaw=0.,hpitch=3.,hroll=0.,lcp=0.,rcp=0.,lce=0.,rce=0.,lww=E+av*.2785-dn*.016,le=(dn[0],0.,dn[2]),lb=(0,0,1.),rw=(-.20,.02,-.62),re=(-1,-.35,.1),rb=(-.9,.5,.1))
_o=solve(P_((0.,ZF,0.),np.array([.5,0,1.4]))); E0=_o['SL']+dn*.280; HAN=.175
def cale(h):
    """h : hanches sous la ligne pieds-épaule, en mètres"""
    def f(v):
        o=solve(P_(v,E0)); S,H,F=o['SL'],o['hipL'],o['anL']; w=nz((S-F)[[0,2]]); d=(H-F)[[0,2]]; h_=d[0]*w[1]-d[1]*w[0]; return [np.linalg.norm(o['SL']-E0)-.280,h_-h_0-h,o['overL']+.002]
    return least_squares(f,[h*1.,ZF-.01,-h*30],x_scale=[.1,.1,10],xtol=1e-8).x
S,H,F=_o['SL'],_o['hipL'],_o['anL']; w_=nz((S-F)[[0,2]]); d_=(H-F)[[0,2]]; h_0=d_[0]*w_[1]-d_[1]*w_[0]
_u=np.array([0,.25,.5,.75,1.]); _f=PchipInterpolator(_u,np.array([cale(HAN*(1-u)-.015*u) for u in _u]))
def raw(t): u=float(U(t)); P=P_(_f(u),E0); P['hroll']=-P['tll']*.6; return P
def han(P):   # poing droit sur la hanche du dessus
    o=solve(P); h=o['hipR']; P['rww']=h+np.array([-.105,-.045,.120]); P['rgh']=repere((.35,-.55,-.75),(-.9,-.45,.0)); return P,solve(P)
T0=None
def pose(t):
    global T0
    P,o=han(raw(t))
    if T0 is None: q=bascule(han(raw(1.5))[1],A,(0,0,0)); T0=np.array([-.55,0,-min(skin(q,'sole')[:,2].min(),skin(q,'boots')[:,2].min())])
    return P,bascule(o,A,T0)
