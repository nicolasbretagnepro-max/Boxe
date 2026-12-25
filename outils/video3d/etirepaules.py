"""Étirement de l'épaule : un bras passe devant la poitrine, l'autre avant-bras le ramène contre soi. Épaule basse, buste de face. Puis l'autre bras."""
from gym import *; mains()
T=7.0; END=T; CYCLE=T; TOURS=1; RALENTI=1; LENTS=1; COUPS=[]; MAIN='R'; IMP=1.9; AZ=-20; CONTACT=1; VERT=[(.45,2.70,('epauleL','brasL')),(3.95,6.20,('epauleR','brasR'))]
A_=KP({0:0.,.25:0.,1.05:1.,2.72:1.,3.45:0.,3.5:0.},T); H_=KP({0:0.,.75:0.,1.45:1.,1.95:1.25,2.30:1.25,2.50:1.,3.05:0.},T)
A=lambda t:float(A_(t)) if t%T<=3.5 else 0.; H=lambda t:float(H_(t)) if t%T<=3.5 else 0.
REP=(16.,-74.,160.,10.)     # bras relâché : azimut, élévation, coude, roulis
def raw(t):
    P=dict(DEB,lfx=.13,rfx=-.13,lfa=-9.,rfa=9.,pz=Z0-.002,hpitch=5.,cy=.088,upmix=0.,lcp=2.,rcp=2.,lce=1.,rce=1.); u,v=A(t),A(t-3.5); h,k=H(t),H(t-3.5)
    P.update(tho=-5.*u+5.*v); m=lambda x,q:tuple(np.array(REP)*(1-x)+np.array(q)*x)
    P['lfk']=m(u,(134.+7*h,-7.,162.,2.)); P['rfk']=m(v,(134.+7*k,-7.,162.,2.)); P['lcp']=2.+16*u; P['rcp']=2.+16*v; P['lb']=(.8*(1-u)+.1,-.3+.9*u,.2+.4*u); P['rb']=(-.8*(1-v)-.1,-.3+.9*v,.2+.4*v)   # dos de la main vers l'avant et le haut une fois le bras tendu
    return P
def e0(o,S,P):   # direction du coude quand le bras est encore relâché, pour partir sans à-coup
    u=o['W'+S]-o['S'+S]; u=u/np.linalg.norm(u); v=o['E'+S]-o['S'+S]; v=v-u*(v@u); v=v/np.linalg.norm(v); Dt=lean(P['tlf'],P.get('tll',0.))@Rz(P['tho']); v=Dt.T@v; return np.array([v[0],-v[1],v[2]])
def pose(t):
    P,o=resoutl(raw(t))
    for s,S,g,x in(('r','L',-1,H(t)),('l','R',1,H(t-3.5))):      # la main qui aide : l'avant-bras monte devant le coude tendu
        if x>0:
            y=min(x,1.); E,W=o['E'+S],o['W'+S]; c=E*.72+W*.28+np.array([g*.035,-.075+.012*(x-1 if x>1 else 0),-.045]); W0=o['W'+s.upper()]; G0=o['G'+s.upper()][1]
            P[s+'ww']=W0*(1-y)+c*y+np.array([0,-.10,-.02])*4*y*(1-y); P[s+'gh']=mix(G0,repere((-g*.35,.10,.93),(-g*.10,-1.,.10)),y); q=e0(o,s.upper(),P); P[s+'e']=tuple(q*(1-y)+np.array([g*(.5+.4*y),-.2,-1.+.45*y])/1.1*y); P.pop(s+'fk',None)
    return P,solve(P)
