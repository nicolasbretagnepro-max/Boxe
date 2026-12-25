"""Blocage des deux côtés : le gant droit arrête son crochet avant, puis le gant gauche arrête son crochet arrière. Chaque fois le gant se colle à la tempe, coude serré."""
import blocage
from combo import *; from duo import *
D2=.80; IMP=.74; END=2.45; MAIN='R'; CONTACT=1; COUPS=[]; DEF=1; COTE='droite'; AZ=98; SOL_SOMBRE=1; ADVSIM=1; FENETRE=(.36,1.80); DESCENTE=.09
GD=np.array(jab.T['rw'](0),float); a,b,c,d=.42+D2,.66+D2,.90+D2,1.24+D2
q=lambda y,p=.55:tenue((0,0,0),y,a,b,c,d,END,part=p); z=lambda y:tenue(0.,y,a,b,c,d,END)
choc=lambda y,w_:{0:0.,.50+D2:0.,.70+D2:y,.76+D2:w_,.90+D2:y,1.24+D2:0.,END:0.}
T=enchaine([(blocage,0,dict(jusque=1.10,fondu=.36))],END)
AJ=dict(lw=q(tuple(np.array([.165,.015,-.045])-G)),le=q((.0,.45,0)),lb=q((.2,-.45,0)),pz=choc(-.030,-.040),w=choc(-.03,-.06),tho=choc(8,14),pel=choc(4,8),tll=choc(-3,-6),tlf=z(3),hyaw=choc(-2,-3),lcp=z(8),lce=z(9))
for n,v in AJ.items():
    f,g=T[n],K(v); T[n]=(lambda f,g:lambda t:np.asarray(f(t),float)+np.asarray(g(t),float) if np.ndim(f(t)) else float(f(t))+float(g(t)))(f,g)
VERT=[(.42,.88,('brasR','epauleR')),(.62,.88,('buste',)),(.42+D2,.88+D2,('brasL','epauleL')),(.62+D2,.88+D2,('buste',))]
_o=resout(T,.74)[1]; CO,RE=.08,.10
def _adv(e,f): return adversaire('adv34',0,_o['fistR'],.74,'L',recul=RE,cote=CO,retouche=dict(lw={0:(0,0,0),.44:(0,0,0),.66:tuple(e),.90:tuple(e),1.24:(0,0,0),2.45:(0,0,0)},rw={0:(0,0,0),1.22:(0,0,0),1.46:tuple(f),1.70:tuple(f),2.04:(0,0,0),2.45:(0,0,0)}))
E1,E2=np.zeros(3),np.zeros(3)
for _ in range(7):   # chaque gant s'arrête contre le mien, du côté extérieur
    for S,X,t,E_,sx in(('L','R',.78,E1,-1),('R','L',1.58,E2,1)):
        d=Rz(180)@(resout(T,t)[1]['fist'+X]+.146*nz(np.array([.80*sx,-.60,-.05]))-_adv(E1,E2)(t)['fist'+S]); E_+=np.array([d[0],-d[1],d[2]])
adv=_adv(E1,E2)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
