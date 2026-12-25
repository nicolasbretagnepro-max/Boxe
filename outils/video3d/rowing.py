"""Rowing à un bras : genou et main sur une chaise, dos plat, le coude monte le long du corps, l'haltère vient à la hanche."""
from gym import *; from appui import main_plat; mains('_gauche')
END=2.6; LIBRE=1; EMPREINTES='R'; TENDUS=[(0,'L'),(.6,'L'),(1.2,'L')]; SOL=1; CONTACT=1; COUPS=[]; MAIN='R'; IMP=1.05; AZ=-62; RALENTI=1.; FENETRE=(0,END); HA=.45; CH=(.135,-.065,HA,.50)
U=K({0:0,.20:0,.95:1,1.20:1,2.25:0,END:0}); VERT=[(.20,1.20,('brasR','epauleR','buste')),(1.25,2.20,('brasR','buste'))]
HM=.078; FD=Rx(128.); GM=Rz(28.)@main_plat(1); S0=None
def raw(t):
    global S0; u=float(U(t)); P=dict(DEB,rfx=-.215,rfy=.12,rfa=14.,rka=8.,rfh=.004,px=0.,py=.235,pz=.952,plf=67.,tlf=73.8+1.7*u,tll=0.,pel=0.,tho=-3.*u,hyaw=0.,hpitch=52.,lcp=4.,rcp=5.-15.*u,lce=0.,rce=0.,le=(1,-.2,-.6),lb=(0,0,1),rbl=0)
    ank=np.array([.120,.560,HA+.055]); b=ank-FD@(J('foot.L')-ball['L']); P.update(lfx=b[0],lfy=b[1],lfz=b[2],lfD=FD,lkd=np.array([0,-.35,-1.]),lgh=GM,lww=np.array([.150,-.160,HA+HM]))
    if S0 is None: Q=dict(P,rw=(-.25,0,-.6),rb=(-1,0,0)); S0=solve(Q)['SR']
    a=S0+np.array([-.02,.02,-.545]); b_=np.array([-.262,.045,.800]); w=a*(1-u)+b_*u+np.array([-.015,.02,0])*np.sin(np.pi*u)
    P.update(rww=w,re=(-.30,-1.,-.25),rb=(-1,0,.0)); return P
def pose(t): P=raw(t); return P,solve(P)
def objet(o,t): c,G=o['G'+'R']; return dict(halteres=[(c+G[:,2]*.078-G[:,1]*.018,G[:,0])],chaise=CH)
