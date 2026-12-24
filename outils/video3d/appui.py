"""Exercices au sol : corps droit des épaules aux chevilles, pieds sur les orteils, mains à plat ou avant-bras posés."""
from gym import *
from scipy.optimize import least_squares
YB=1.42   # avant-pied, derrière (les épaules sont vers y=0)
LJ=float(np.linalg.norm(J('lowerleg01.L')-J('upperleg01.L'))+np.linalg.norm(J('foot.L')-J('lowerleg01.L')))
def main_plat(sg,ouvre=6.):
    """repère d'une main posée à plat, doigts vers l'avant, un peu ouverts vers l'extérieur"""
    z=Rz(-sg*ouvre)@np.array([0,-1.,0]); y=np.array([0,0,1.]); return np.stack([np.cross(y,z),y,z],1)
def base(**p):
    d=dict(DEB,lfx=.085,rfx=-.085,lfy=YB,rfy=YB,lfa=0.,rfa=0.,lfp=66.,rfp=66.,lfz=.025,rfz=.025,lkd=np.array([0,0,-1.]),rkd=np.array([0,0,-1.]),lcp=4.,rcp=4.,lce=0.,rce=0.,px=0.,py=.62,pz=.42,tlf=76.,plf=76.,hpitch=68.); d.update(p); return d
def droit(P,sz,yb=None,sy=None,fleche=0.,plie=.004,pied=0):
    """corps droit : jambes tendues, hanches sur la ligne épaules-chevilles (fleche > 0 : bassin plus haut).
    yb donné : pieds fixes, l'épaule descend à la hauteur sz ; sy donné : place les pieds pour que l'épaule soit en (sy, sz)"""
    def pose_(v): Q=dict(P,py=v[0],pz=v[1],tlf=v[2],plf=v[2]); y=v[3] if yb is None else yb; Q['lfy']=Q['rfy']=y; return Q
    def f(v):
        o=solve(pose_(v)); S=(o['SL']+o['SR'])/2; H=(o['hipL']+o['hipR'])/2; A=(o['anL']+o['anR'])/2; u=nz((S-A)[1:]); d=(H-A)[1:]; h=d[1]*u[0]-d[0]*u[1]; e=[S[2]-sz,o['overL']+plie,abs(h)*0+(-h)-fleche]
        return e+([S[1]-sy] if yb is None else [])
    v=least_squares(f,[P['py'],P['pz'],P['tlf']]+([P['lfy']] if yb is None else []),x_scale=[.1,.1,10]+([.1] if yb is None else []),xtol=1e-7).x; return pose_(v)
def pistes(cles,fait,n=('py','pz','tlf','plf')):
    """résout quelques positions clés, puis interpole : fait(u) -> pose ; cles = {u}"""
    Q={u:fait(u) for u in cles}; f=PchipInterpolator(sorted(Q),np.array([[Q[u][k] for k in n] for u in sorted(Q)])); return lambda u:dict(zip(n,map(float,f(u))))
def bascule(o,A,T):
    """tourne et déplace tout le corps déjà calculé : D, positions, points"""
    T=np.asarray(T,float); q=dict(o); q['D']={n:A@D for n,D in o['D'].items()}; q['pos']={n:A@p+T for n,p in o['pos'].items()}
    for k,v in o.items():
        if k in('D','pos'): continue
        if k in('GL','GR'): q[k]=(A@v[0]+T,A@v[1])
        elif isinstance(v,np.ndarray) and v.shape==(3,): q[k]=A@v+T
    return q
