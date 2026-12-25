"""Étirement du mollet : mains au mur, un pied recule, la jambe se tend et le talon descend au sol. Le bassin avance, corps droit. Puis l'autre jambe."""
from gym import *; mains('_ouvertes')
END=5.4; LIBRE=1; COUPS=[]; MAIN='R'; IMP=2.6; AZ=-106; RALENTI=1.; MIROIR=(2.70,3.40); FENETRE=(0,END); CONTACT=1; YM=-.60; ta,tb,tc,td=.20,.95,4.00,4.80; Y_=.47
RY=K({0:0,ta+.05:0,tb-.03:Y_,tb:Y_,tc:Y_,tc+.05:Y_,td-.05:0,END:0}); RZ_=K({0:0,ta:0,(ta+tb)/2:.055,tb:0,tc:0,(tc+td)/2:.060,td:0,END:0})
RH=K({0:.004,tb-.05:.080,tb:.085,1.35:.075,2.05:.004,3.75:.004,tc:.040,td-.1:.02,td:.004,END:.004}); PZ=K({0:Z0-.020,ta:Z0-.030,tb:Z0-.115,2.05:Z0-.092,2.7:Z0-.104,3.4:Z0-.104,tc:Z0-.105,td:Z0-.030,END:Z0-.020}); CY=K({0:-.045,ta:-.05,tb:.050,2.05:-.020,2.70:-.055,3.40:-.055,tc:.03,td:-.05,END:-.045}); TL=K({0:4,tb:12,2.05:15,2.7:16,3.4:16,tc:13,td:4,END:4})
VERT=[(ta,tb,('piedR','cuisseR')),(1.35,3.55,('piedR',))]
def raw(t):
    P=dict(DEB,lfx=.10,rfx=-.10,lfa=-2.,rfa=1.,lfy=-.10,rfy=-.10+RY(t),rfz=RZ_(t),rfh=RH(t),pz=PZ(t),cx=.0,cy=CY(t)-.02,plf=TL(t)*.8,tlf=TL(t),hpitch=6.,lcp=10.,rcp=10.,lce=4.,rce=4.)
    for s,sg in(('l',1),('r',-1)): P[s+'ww']=np.array([sg*.175,YM+.030,1.33]); P[s+'gh']=repere((0,-.10,1),(0,1,.10)); P[s+'e']=(sg*.6,-.3,-1)
    return P
def pose(t,marge=.0024,d=.005):
    """jambe arrière vraiment tendue (genou sous 10°) : hauteur du bassin où elle atteint sa longueur, puis une seule butée adoucie"""
    P=raw(t); z=P['pz']
    for _ in range(4): P,o=resoutl(P); h,a=o['hipR'],o['anR']; P['pz']-=h[2]-a[2]-np.sqrt(max((LJ-marge)**2-((h-a)[:2]**2).sum(),.01))
    m=P['pz']; P=raw(t); P['pz']=z-d*np.logaddexp(0,(z-m)/d); return resoutl(P)
def objet(o,t): return dict(murF=(0.,YM,1.10,1.75))
