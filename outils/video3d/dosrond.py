"""Dos rond, dos creux : à quatre pattes, le dos s'arrondit vers le plafond en soufflant, puis se creuse en inspirant."""
from appui import *; mains('_ouvertes')
T=4.0; END=T; CYCLE=T; TOURS=1; RALENTI=1; LENTS=1; TENDUS=[(0,'LR'),(1,'LR'),(3,'LR')]; SOL=1; BASSIN=1; CONTACT=1; COUPS=[]; MAIN='R'; IMP=1.; AZ=-66; VERT=[(.1,1.9,('centre','buste')),(2.1,3.9,('centre','buste'))]
FD=Rx(166.); KN=.062; YK=.30; HM=.078; YM=-.27
def P_(v,s):   # s : 1 = rond, -1 = creux
    py,pz,m=v; q=(31.*s if s>0 else 19.*s); P=base(hpitch=(86.+34*s if s>0 else 78.+32*s),px=0.,py=py,pz=pz,plf=m-q,tlf=m+q,lcp=6.+10*max(s,0),rcp=6.+10*max(s,0),lce=0.,rce=0.,le=(.75,-.3,-1.),re=(-.75,-.3,-1.),lb=(.3,1.,.6),rb=(-.3,1.,.6))
    P.update(lww=np.array([.20,YM,HM]),rww=np.array([-.20,YM,HM]),lgh=main_plat(1),rgh=main_plat(-1))
    for k,sg in(('l',1),('r',-1)):
        S='L' if sg>0 else 'R'; an=np.array([sg*.112,YK+.468,.056]); b=an-FD@(J('foot.'+S)-ball[S]); P.update({k+'fx':b[0],k+'fy':b[1],k+'fz':b[2],k+'fD':FD,k+'kd':np.array([0,-.25,-1.])})
    return P
def cale(s):
    def f(v): o=solve(P_(v,s)); S=(o['SL']+o['SR'])/2; k=(o['knL']+o['knR'])/2; return [S[1]-(YM+.015),S[2]-(HM+.557),(k[2]-KN)]
    return least_squares(f,[YK+.02,.55,90.],x_scale=[.1,.1,10],xtol=1e-8).x
_s=np.array([-1,-.5,0,.5,1.]); _f=PchipInterpolator(_s,np.array([cale(s) for s in _s]))
def raw(t): s=float(np.sin(2*np.pi*t/T)); s=np.sign(s)*abs(s)**.8; return P_(_f(s),s)
def pose(t): P=raw(t); return P,solve(P)
