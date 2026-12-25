"""Étirement de la poitrine : les mains se rejoignent dans le dos, les bras s'allongent, les épaules reculent et descendent, la poitrine s'ouvre. Le dos ne se cambre pas."""
from gym import *; mains()
T=5.6; END=T; CYCLE=T; TOURS=1; RALENTI=1; LENTS=0; COUPS=[]; MAIN='R'; IMP=2.8; AZ=-42; HAUT=1; PROFIL=-128; CONTACT=1; VERT=[(.95,4.55,('buste','epauleL','epauleR'))]
U=KP({0:0.,.20:0.,1.20:1.,4.20:1.,5.30:0.,5.55:0.},T); V=KP({0:0.,1.20:0.,2.30:1.,3.70:1.,4.30:0.,5.5:0.},T)
def raw(t):
    u,v=float(U(t)),float(V(t)); return dict(DEB,lfx=.13,rfx=-.13,lfa=-9.,rfa=9.,pz=Z0-.002,hpitch=4.-3*v,cy=.088,upmix=0.,tlf=3.-4.*v,plf=2.,lcp=2.-9.*u-7.*v,rcp=2.-9.*u-7.*v,lce=1.-2.*v,rce=1.-2.*v,lfk=(16.,-74.,160.,10.),rfk=(16.,-74.,160.,10.),_u=u,_v=v)
def e0(o,S,P):
    u=o['W'+S]-o['S'+S]; u=u/np.linalg.norm(u); v=o['E'+S]-o['S'+S]; v=v-u*(v@u); v=v/np.linalg.norm(v); Dt=lean(P['tlf'],P.get('tll',0.))@Rz(P['tho']); v=Dt.T@v; return np.array([v[0],-v[1],v[2]])
def pose(t):
    P=raw(t); u,v=P.pop('_u'),P.pop('_v'); P,o=resoutl(P)
    if u>0:
        R=o['pos']['spine05']; c=np.array([R[0],R[1]+.205+.120*v,R[2]+.025+.020*v])     # les mains jointes, derrière le bassin
        for s,sg in(('l',1),('r',-1)):
            S=s.upper(); z=nz(np.array([-sg*.10,.42,-.90])); G1=repere(z,(sg,0,0)); W1=c+np.array([sg*.042,0,0])+G1[:,1]*.0; W0=o['W'+S]
            P[s+'ww']=W0*(1-u)+W1*u+np.array([sg*.13,.05,.0])*4*u*(1-u); P[s+'gh']=mix(o['G'+S][1],G1,u); q=e0(o,S,P); P[s+'e']=tuple(q*(1-u)+np.array([sg*.75,-1.,.1])*u); P.pop(s+'fk',None)
        P,o=resoutl(P)
    return P,o
