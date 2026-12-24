"""Woodchop : l'haltère descend en diagonale, de l'épaule droite à la hanche gauche. Tout tourne ensemble : pied arrière, bassin, buste."""
from gym import *; mains('_ouvertes')
END=2.8; LIBRE=1; CONTACT=1; COUPS=[]; MAIN='R'; IMP=1.0; AZ=-22; RALENTI=1.; FENETRE=(0,END)
U=K({0:0,.20:0,1.0:1,1.20:1,2.35:0,END:0}); VERT=[(.20,.80,('piedR','cuisseR')),(.30,1.10,('centre','buste')),(1.30,2.30,('centre','buste'))]
def raw(t):
    u=float(U(t)); g=lambda a,b:a+(b-a)*u
    return dict(DEB,lfx=.225,rfx=-.225,lfa=g(2.,-14.),rfa=g(20.,-30.),rfh=g(.004,.085),lfh=g(.045,.004),pz=g(Z0-.060,Z0-.135),plf=g(3,13),tlf=g(3,24),tll=g(3,-5),pel=g(22,-34),tho=g(42,-52),hyaw=g(28,-40),hpitch=g(-2,18),cx=g(-.055,.060),cy=g(-.045,-.055),lcp=8.,rcp=8.,lce=g(10,0),rce=g(10,0),_u=u)
_M=lambda u:(np.array([-.235,-.30,1.595])*(1-u)+np.array([.285,-.215,.850])*u+np.array([.03,-.20,.02])*np.sin(np.pi*u))
def pose(t):
    P=raw(t); u=P.pop('_u'); c=_M(u); a=np.radians(-34+80*u)      # axe de l'haltère : suit les épaules
    ax=nz(np.array([np.cos(a),np.sin(a),.0])); d=nz(np.array([-.32+.55*u,-.80,.70-1.35*u])); d=nz(d-ax*(d@ax))
    GL=repere(d,ax); GR=repere(d,-ax)
    for k,G,sg in(('l',GL,1),('r',GR,-1)): P[k+'gh']=G; P[k+'ww']=c+ax*sg*.123-G[:,2]*.085+G[:,1]*.022
    P.update(le=(.5,-.1,-1),re=(-.5,-.1,-1),lb=(1,0,0),rb=(-1,0,0)); P,o=resoutl(P); o['halt']=(c,ax); return P,o
def objet(o,t): return dict(halteres=[o['halt']])
