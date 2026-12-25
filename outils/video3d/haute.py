"""Planche haute, une main touche l'épaule opposée : bras tendus, pieds écartés, les hanches ne bougent pas."""
from appui import *; mains('_ouvertes')
END=3.2; LIBRE=1; TENDUS=[(0,'LR'),(.8,'L'),(2.4,'R')]; SOL=1; CONTACT=1; COUPS=[]; MAIN='R'; IMP=.8; AZ=-62; RALENTI=1.; FENETRE=(0,END)
HM,MX,MY=.078,.235,.02; U=K({0:0,.15:0,.70:1,.95:1,1.50:0,1.60:0}); VERT=[(.15,1.50,('centre','brasL')),(1.75,3.10,('centre','brasR'))]
W0=np.array([-MX,MY,HM]); W1=np.array([.095,.030,.498]); H0=main_plat(-1); H1=repere((.80,.02,.60),(.35,-.15,-1)); HM_=repere((.15,-.10,-1.),(0,-1.,.10)); s_=lambda x:(lambda y:y*y*(3-2*y))(min(1.,max(0.,x)))   # HM_ : main relâchée dans l'axe de l'avant-bras, entre le sol et l'épaule
def P_(u,s):
    """s : bras qui se lève ('r' ou 'l')"""
    Pm=np.array([-1.,1,1]); m=lambda G:np.diag(Pm)@G@np.diag([-1.,1,1])
    arc=W0*(1-u)+W1*u+np.array([-.05,0,.0])*np.sin(np.pi*u); g=mix(mix(H0,HM_,s_(u/.45)),H1,s_((u-.25)/.75)); o_='l' if s=='r' else 'r'
    if s=='l': arc=arc*Pm; g=m(g)
    a=1 if o_=='l' else -1; e={'l':(.8,-.35,-1.),'r':(-.8,-.35,-1.)}
    return base(**{s+'ww':arc,s+'gh':g,o_+'ww':np.array([a*MX,MY,HM]),o_+'gh':main_plat(a),'le':e['l'],'re':e['r'],'lb':(.3,1.,.6),'rb':(-.3,1.,.6),'hpitch':66.,'lfx':.20,'rfx':-.20})
_h=droit(P_(0,'r'),.636,sy=.035); B_={k:_h[k] for k in('py','pz','tlf','plf','lfy','rfy')}
def raw(t): s='r' if t<1.6 else 'l'; u=float(U(t%1.6)) if t<END else 0.; P=P_(u,s); P.update(B_); P['px']=P.get('px',0)+(.022 if s=='r' else -.022)*u; return P
def pose(t): P=raw(t); return P,solve(P)
