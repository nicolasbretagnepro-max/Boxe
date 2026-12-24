"""Balancements de jambe : la jambe part de la hanche, devant puis derrière, comme un pendule. Une main au mur, buste droit."""
from gym import *; mains('_droite')
T=1.6; END=T; CYCLE=T; TOURS=2; RALENTI=2; LENTS=1; COUPS=[]; MAIN='L'; IMP=.4; AZ=62; CONTACT=1; VERT=[(0.,T,('cuisseL','centre'))]
L1=float(np.linalg.norm(J('lowerleg01.L')-J('upperleg01.L'))); L2=float(np.linalg.norm(J('foot.L')-J('lowerleg01.L'))); XM=-.62
def raw(t):
    a=2*np.pi*t/T; s=np.sin(a); th=13+37*s; kn=(9.+10*(1-s)*.5)+47.*np.exp(-((th-1.)/19.)**2)        # angle de la cuisse, flexion du genou (fouet retardé)
    P=dict(DEB,rfx=-.075,rfy=0.,rfa=6.,rfh=.004,px=-.058,py=-.028+.010*s,pz=Z0-.012,plf=3.-6*s,pll=-5.,tll=1.5,tlf=3.+2*s,pel=0.,tho=-4*s,hpitch=3.,lfa=-4.,lka=-2.,lcp=2.,rcp=0.)
    P.update(rww=np.array([XM+.028,-.10,1.36]),rgh=repere((0,-.35,1),(1,0,0)),re=(-.6,-.6,-1),rb=(1,0,0)); P=hanches_G(P)
    o=solve(P); h=o['hipL']; f=lambda q:np.array([0,-np.sin(np.radians(q)),-np.cos(np.radians(q))]); k=h+f(th)*L1; an=k+f(th-kn)*L2+np.array([.03,0,0]); ext(P,'l',an,-(th-kn)*.55+4-6*s); return P
def hanches_G(P):
    r_={k:P[k] for k in('rww','rgh','re')}; P=hanches_(P,solve(P)); P.update(r_); return P
def pose(t): P=raw(t); return P,solve(P)
def objet(o,t): return dict(mur=(XM,-.05,1.5,1.72))
