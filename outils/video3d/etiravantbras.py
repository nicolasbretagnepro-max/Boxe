"""Étirement des avant-bras : un bras tendu devant soi, paume vers l'avant, l'autre main ramène doucement les doigts vers soi. Puis l'autre bras."""
from gym import *; mains('_ouvertes')
T=7.0; END=T; CYCLE=T; TOURS=1; RALENTI=1; LENTS=0; COUPS=[]; MAIN='R'; IMP=1.9; AZ=62; HAUT=1; PROFIL=-62; CONTACT=1; VERT=[(.55,2.85,('brasL',)),(4.05,6.35,('brasR',))]
PRISE=(np.array([[.50815,-.02709,.86084],[-.24128,-.96396,.11209],[.82678,-.26466,-.49637]]),np.array([-.04736,-.09149,.17954]))     # place de la main qui tire par rapport à la main tirée, trouvée sur la peau : 1,5 mm d'appui, aucun doigt traversé
A_=KP({0:0.,.20:0.,1.00:1.,2.72:1.,3.42:0.,3.5:0.},T); H_=KP({0:0.,.70:0.,1.45:1.,2.05:1.30,2.35:1.30,2.55:1.,3.10:0.},T)
A=lambda t:float(A_(t)) if t%T<=3.5 else 0.; H=lambda t:float(H_(t)) if t%T<=3.5 else 0.
REP=(16.,-74.,160.,10.)     # bras relâché : azimut, élévation, coude, roulis
def raw(t):
    P=dict(DEB,lfx=.13,rfx=-.13,lfa=-9.,rfa=9.,pz=Z0-.002,hpitch=8.,cy=.088,upmix=0.,lcp=2.,rcp=2.,lce=1.,rce=1.); u,v=A(t),A(t-3.5)
    m=lambda x,q:tuple(np.array(REP)*(1-x)+np.array(q)*x); P['lfk']=m(u,(112.,-14.,160.,4.)); P['rfk']=m(v,(112.,-14.,160.,4.)); h,k=min(H(t),1.),min(H(t-3.5),1.); P['tho']=16.*u*h-16.*v*k; P['pel']=5.*u*h-5.*v*k; P['lcp']=2.+4*u+20*k; P['rcp']=2.+4*v+20*h; P['lb']=(.8*(1-u)+.1,-.3+1.*u,.2+.7*u); P['rb']=(-.8*(1-v)-.1,-.3+1.*v,.2+.7*v)
    return P
def e0(o,S,P):
    u=o['W'+S]-o['S'+S]; u=u/np.linalg.norm(u); v=o['E'+S]-o['S'+S]; v=v-u*(v@u); v=v/np.linalg.norm(v); Dt=lean(P['tlf'],P.get('tll',0.))@Rz(P['tho']); v=Dt.T@v; return np.array([v[0],-v[1],v[2]])
def pose(t):
    P,o=resoutl(raw(t))
    for s,S,g,x,y in(('l','L',1,A(t),H(t)),('r','R',-1,A(t-3.5),H(t-3.5))):      # la main du bras tendu se relève : doigts vers le haut, paume vers l'avant
        if x>0: f=nz(o['W'+S]-o['E'+S]); a=np.radians(52*min(x,1)+17*min(y,1.3)); up=nz(np.array([0,0,1.])-f*f[2]); G1=repere(f*np.cos(a)+up*np.sin(a),up*np.cos(a)-f*np.sin(a)); P[s+'gh']=mix(o['G'+S][1],G1,min(1.,1.6*x))
    P,o=resoutl(P) if A(t)+A(t-3.5)>0 else (P,o)
    for s,S,g,x in(('r','L',-1,H(t)),('l','R',1,H(t-3.5))):      # l'autre main vient devant les doigts et les tire vers soi : paume posée dessus, sans les traverser (place trouvée sur la peau)
        if x>0:
            y=min(x,1.); G=o['G'+S][1]; M_=np.diag((-g*1.,1.,1.)); G1=G@M_@PRISE[0]@M_; W1=o['W'+S]+G@M_@PRISE[1]; W0=o['W'+s.upper()]; G0=o['G'+s.upper()][1]
            P[s+'ww']=W0*(1-y)+W1*y+np.array([0,-.12,-.02])*4*y*(1-y); P[s+'gh']=mix(G0,G1,y); q=e0(o,s.upper(),P); P[s+'e']=tuple(q*(1-y)+np.array([g*(.6),-.1,-1.])*y); P.pop(s+'fk',None)
    return P,solve(P)
