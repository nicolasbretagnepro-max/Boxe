"""Étirement de l'arrière des cuisses : un talon posé devant, jambe tendue, pointe levée. Le bassin recule, le buste se penche, dos plat, mains sur les hanches. Puis l'autre jambe."""
from gym import *; mains()
END=5.4; LIBRE=1; COUPS=[]; MAIN='R'; IMP=2.8; AZ=-72; RALENTI=1.; MIROIR=(2.60,3.30); FENETRE=(0,END); ta,tb,tc,td=.20,1.00,4.05,4.90; YL=-.20
U=K({0:0,ta:0,tb:1,tc:1,td:0,END:0}); H=K({0:0,tb-.10:0,2.30:1,3.40:1,tc+.05:0,END:0}); L=K({0:0,ta:0,(ta+tb)/2:.055,tb:0,tc:0,(tc+td)/2:.055,td:0,END:0})
VERT=[(tb+.05,3.85,('cuisseL',)),(tb+.05,3.85,('centre',))]
def raw(t):
    u,h=float(U(t)),float(H(t)); P=dict(DEB,lfx=.105,rfx=-.105,lfa=-3.,rfa=10.,pz=Z0-.010-.030*u-.030*h,plf=2.+30.*h,tlf=3.+36.*h,hpitch=4.+22.*h,lcp=2.,rcp=2.,lce=1.,rce=1.,lw=(.30,.02,-.62),rw=(-.30,.02,-.62),cy=.085-.045*u-.015*h)
    an0=J('foot.L'); an=np.array([.105,an0[1]+YL*u,an0[2]+L(t)+.021*u]); ext(P,'l',an,-24.*u); return P
def pose(t):
    P,o=plafond(raw(t),'L',.003,.005); [P.pop(k,0) for k in('lw','rw')]; P=hanches_(P,o); return resoutl(P,3)
