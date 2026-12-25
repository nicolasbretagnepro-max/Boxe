"""Chenille : debout, on pose les mains, elles avancent une par une jusqu'à la planche, puis elles reviennent. Jambes presque tendues."""
from appui import *; mains('_ouvertes')
END=6.7; LIBRE=1; TENDUS=[(1.3,'LR'),(3.35,'LR'),(5.4,'LR')]; SOL=1; RECULE=.14; CONTACT=1; COUPS=[]; MAIN='R'; IMP=3.1; AZ=-66; RALENTI=1.; MIROIR=(3.20,3.48); FENETRE=(0,END)
VERT=[(.25,1.15,('cuisseL','cuisseR')),(1.25,5.40,('centre','buste','epauleL','epauleR')),(5.45,6.4,('cuisseL','cuisseR','centre'))]
HM,MX,FX=.078,.225,.125; S0,S1=.44,1.44; n=['py','pz','tlf','plf','hpitch','lfz','lfp','lcp']
def pied(s): u=np.clip((s-.55)/(S1-.55),0,1); return 66.*u**.8,.025*min(1,u*3)
def cor(v,s):
    u=(s-S0)/(S1-S0); lp,lz=pied(s); return base(lfx=FX,rfx=-FX,lfy=0.,rfy=0.,lfa=-5.*(1-u),rfa=5.*(1-u),lfz=lz,rfz=lz,lfp=lp,rfp=lp,px=0.,py=v[0],pz=v[1],tlf=v[2],plf=v[2]-10*(1-u),hpitch=v[2]-14+4*u,lkd=np.array([0,-1.,-.45]),rkd=np.array([0,-1.,-.45]))
def cale(s):
    def f(v): o=solve(cor(v,s)); S=(o['SL']+o['SR'])/2; return [S[1]+s-.02,S[2]-(.638-.023*min(1,max(0,(s-S0)/.12))*min(1,max(0,(S1-s)/.12))),o['overL']+.030*(S1-s)/(S1-S0)+.004]
    return least_squares(f,[-.1*(s-S0)+.03-.55*max(0,s-.8),.95-.45*(s-S0),115-40*(s-S0)],x_scale=[.1,.1,10],xtol=1e-8).x
_s=np.linspace(S0,S1,7); _f=PchipInterpolator(_s,np.array([cale(s) for s in _s]))
_d=resoutl(dict(DEB,lfx=FX,rfx=-FX,lfa=-5.,rfa=5.,lfp=0.,rfp=0.,cy=.085))[0]
def g(P): return np.array([P[x] for x in n])
_a=cor(_f(S0),S0); D_,A_=g(_d),g(_a); m_=D_*.5+A_*.5; m_[0]=max(D_[0],A_[0])+.07; m_[1]=Z0-.075; m_[2]=52; m_[3]=36; m_[4]=40
t0,t1,te,tf=.25,1.20,5.45,6.50; F=PchipInterpolator([0,t0,(t0+t1)/2,t1,t1+.2],np.array([D_,D_,m_,A_,A_])); G=PchipInterpolator([te-.2,te,(te+tf)/2,tf,END],np.array([A_,A_,m_,D_,D_])); C_=K({0:0,t0+.10:0,t1-.03:1,te+.03:1,tf-.15:0,END:0})
d=.36; A0=1.42; R0=3.50   # pas des mains : (main, départ, arrivée)
PAS_=[('l',A0,.68),('r',A0+d,.92),('l',A0+2*d,1.16),('r',A0+3*d,S1),('l',A0+4*d,S1),('r',R0,1.16),('l',R0+d,.92),('r',R0+2*d,.68),('l',R0+3*d,S0),('r',R0+4*d,S0)]
def main(k,t):
    y=S0; z=0.
    for q,a,b in PAS_:
        if q!=k or t<=a: continue
        u=min(1,(t-a)/(d*.92)); w=u*u*(3-2*u); y,z=y+(b-y)*w,.055*np.sin(np.pi*u)**1.5 if u<1 else 0.
    return y,z
_k=np.arange(t1-.1,te+.11,.02); _m=np.array([(main('l',t)[0]+main('r',t)[0])/2 for t in _k]); from scipy.ndimage import gaussian_filter1d; SM=PchipInterpolator(_k,np.clip(gaussian_filter1d(_m,5,mode='nearest'),S0,S1))
def raw(t):
    P=dict(_d)
    if t<=t1: P.update(zip(n,map(float,F(t)))); P.update(rfz=P['lfz'],rfp=P['lfp'],rcp=P['lcp'])
    elif t>=te: P.update(zip(n,map(float,G(t)))); P.update(rfz=P['lfz'],rfp=P['lfp'],rcp=P['lcp'])
    else: s=float(SM(t)); Q=cor(_f(s),s); [Q.pop(k,0) for k in('lkd','rkd')]; P.update(Q)
    P.update({k:_d[k] for k in('lw','rw','le','re','lb','rb') if k in _d}); [P.pop(k,0) for k in('lww','rww','lgh','rgh')]
    c=float(C_(t)); P['lce']=P['rce']=_d['lce']*(1-c); o=solve(P)   # l'épaule passe en douceur du port debout à l'appui
    if t1<t<te: yl,yr=main('l',t),main('r',t); P['px']=.018*np.tanh(((yr[1]-yl[1]))/.03)
    for s,sg in(('l',1),('r',-1)):
        y,z=main(s,t); W=o['W'+s.upper()]; H=o['G'+s.upper()][1]; P[s+'ww']=W*(1-c)+np.array([sg*MX,-y,HM+z])*c+np.array([sg*.03,-.08,0])*np.sin(np.pi*c); P[s+'gh']=mix(H,main_plat(sg)@Rx(-120*z),c); P[s+'e']=tuple(np.array(_d[s+'e'])*(1-c)+np.array((sg*.8,-.35,-1.))*c)
    return P
def pose(t): P=raw(t); return P,solve(P)
