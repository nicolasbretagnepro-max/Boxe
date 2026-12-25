"""Burpee sans pompe : mains au sol, les pieds partent en arrière en sautant, corps droit, les pieds reviennent, on se relève."""
from appui import *; mains('_ouvertes')
END=4.0; LIBRE=1; VENTRE=1; TENDUS=[(1.0,'LR'),(1.6,'LR'),(2.4,'LR')]; SOL=1; CONTACT=1; COUPS=[]; MAIN='R'; IMP=1.75; AZ=-64; RALENTI=1.; MIROIR=(1.45,1.85); FENETRE=(0,END)
VERT=[(.15,.80,('cuisseL','cuisseR')),(.95,2.35,('centre','buste')),(2.75,3.80,('cuisseL','cuisseR'))]
HM,MX,MY=.078,.235,-.42; YP=.05   # mains posées devant ; pieds de face, près des mains au retour
FX=.13
def bras_sol(P): P.update(lww=np.array([MX,MY,HM]),rww=np.array([-MX,MY,HM]),lgh=main_plat(1),rgh=main_plat(-1),le=(.8,-.35,-1.),re=(-.8,-.35,-1.),lb=(.3,1.,.6),rb=(-.3,1.,.6)); return P
# planche haute : mains sous les épaules
_pl=droit(bras_sol(base(hpitch=66.,lfx=FX,rfx=-FX,py=.62+MY,lfy=YB+MY,rfy=YB+MY)),.635,sy=MY+.015); YA=_pl['lfy']
# accroupi, mains au sol : talons décollés, dos penché, bras tendus
def acc(v): py,pz,tl=v; return bras_sol(dict(DEB,lfx=FX,rfx=-FX,lfy=YP+.14,rfy=YP+.14,lfa=-8.,rfa=8.,lfz=.018,rfz=.018,lfp=38.,rfp=38.,px=0.,py=py,pz=pz,tlf=tl,plf=tl-12,hpitch=38.,lcp=8.,rcp=8.,lce=0.,rce=0.))
def f_(v): o=solve(acc(v)); S=(o['SL']+o['SR'])/2; return [S[1]-(MY+.04),S[2]-.638,(o['kneeL']-118)/100]
_a=acc(least_squares(f_,[.12,.50,62.],x_scale=[.1,.1,10],xtol=1e-7).x)
_d=resoutl(dict(DEB,lfx=FX,rfx=-FX,lfy=YP+.14,rfy=YP+.14,lfp=0.,rfp=0.,cy=YP+.225))[0]
n=['py','pz','tlf','plf','hpitch','lfy','lfz','lfp','lcp']
g=lambda P,**k:np.array([{**P,**k}[x] for x in n]); M=lambda a,b,u:a*(1-u)+b*u; D_,A_,L_=g(_d),g(_a),g(_pl)
m1=M(D_,A_,.55); m1[n.index('pz')]-=.10; m1[n.index('py')]+=.09; m1[n.index('tlf')]=30; m1[n.index('plf')]=24; m1[n.index('lfp')]=10; m1[n.index('hpitch')]=20
def vol(u,pz,z,pit):   # pieds en l'air : l'épaule reste au-dessus des mains, les hanches portent
    v=M(A_,L_,u); v[n.index('lfz')]=z; v[n.index('lfp')]=pit; v[n.index('pz')]=pz
    def f(x): q=v.copy(); q[n.index('py')],q[n.index('tlf')]=x; q[n.index('plf')]=x[1]-6; Q=bras_sol({**_d,**dict(zip(n,map(float,q)))}); Q.update(rfy=Q['lfy'],rfz=z,rfp=pit); o=solve(Q); S=(o['SL']+o['SR'])/2; return [S[1]-(MY+.06),S[2]-.631]
    x=least_squares(f,[v[0],v[2]],x_scale=[.1,10],xtol=1e-7).x; v[0],v[2],v[3]=x[0],x[1],x[1]-6; return v
v1,v2=vol(.45,.69,.12,58),vol(.50,.71,.13,60); v1b=vol(.80,.60,.075,66)
T_={0:D_,.15:D_,.55:m1,.85:A_,.95:A_,1.12:v1,1.24:v1b,1.36:L_,1.95:L_,2.20:v2,2.40:A_,2.50:A_,2.95:m1,3.70:D_,END:D_}
F=PchipInterpolator(sorted(T_),np.array([T_[t] for t in sorted(T_)])); C_=K({0:0,.35:0,.80:1,2.55:1,3.05:0,END:0})
def raw(t):
    P=dict(_d); P.update(dict(zip(n,map(float,F(t))))); P.update(rfy=P['lfy'],rfz=P['lfz'],rfp=P['lfp'],rcp=P['lcp'],lfa=-8.*(1-min(1,max(0,(P['lfy']-YP-.14)/.6))),px=0.); P['rfa']=-P['lfa']
    c=float(C_(t)); Q=dict(P); Q.pop('lww',0); o=solve(Q); S=bras_sol({})
    for s,sg in(('l',1),('r',-1)):
        W=o['W'+s.upper()]; G=o['G'+s.upper()][1]; P[s+'ww']=W*(1-c)+S[s+'ww']*c+np.array([sg*.03,-.10,0])*np.sin(np.pi*c); P[s+'gh']=mix(G,S[s+'gh'],c); P[s+'e']=tuple(np.array(P[s+'e'])*(1-c)+np.array(S[s+'e'])*c)
    if c>.5: P['lkd']=P['rkd']=None; P.pop('lkd'); P.pop('rkd')
    return P
def pose(t): P=raw(t); return P,solve(P)
