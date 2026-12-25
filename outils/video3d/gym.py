"""Échauffement, corde, renfo : corps libre (pas en garde), pieds de face, sauts, mains nues. Tout est périodique."""
import pickle
from motion import *
import motion
def mains(ouv=''):
    """mains nues, poings fermés, à la place des gants. '_ouvertes' : mains à plat ; '_gauche' : main gauche à plat, poing droit fermé"""
    lit=lambda n:pickle.load(open(f'mains{n}.pkl','rb'))
    p=lit('' if ouv in('_gauche','_droite') else ouv)
    if ouv in('_gauche','_droite'): q=lit('_ouvertes'); g=(p['v'][:,0]>0)==(ouv=='_gauche'); p['v']=np.where(g[:,None],q['v'],p['v'])
    p['v']=p['v']-[0,0,fl]; C['parts']['body']=p
    if not C.get('nues'): C['nues']=True; C['gl']={k:(v*1e-4,f) for k,(v,f) in C['gl'].items()}
class KP:
    """piste périodique : {temps: valeur}, période T"""
    def __init__(s,d,T):
        t=sorted(d); v=[np.atleast_1d(np.asarray(d[k],float)) for k in t]; tt=[x+T*n for n in(-2,-1,0,1,2) for x in t]; s.T=T; s.f=PchipInterpolator(tt,np.array(v*5)); s.n=len(v[0])
    def __call__(s,t): x=s.f(t%s.T); return x if s.n>1 else float(x[0])
def dec(f,d): return lambda t:f(t-d)      # même piste, décalée
Z0=float(J('spine05')[2])   # hauteur du bassin debout, jambes tendues, pieds à plat
DEB=dict(lfx=.10,rfx=-.10,lfy=0.,rfy=0.,lfz=0.,rfz=0.,lfa=-8.,rfa=8.,lfh=.004,rfh=.004,pel=0.,tho=0.,plf=2.,pll=0.,tlf=3.,tll=0.,hyaw=0.,hpitch=4.,hroll=0.,pz=Z0-.002,
 lcp=2.,lce=2.,rcp=2.,rce=2.,lw=(.30,.02,-.80),rw=(-.30,.02,-.80),le=(.5,-1,-.2),re=(-.5,-1,-.2),lb=(1,.1,0),rb=(-1,.1,0),cx=0.,cy=.085)
def ext(P,s,an,pit):
    """pied en l'air : cheville placée en an (x,y,z), pied incliné de pit degrés"""
    Df=Rz(P[s+'fa'])@Rx(pit); b=np.asarray(an,float)-Df@(J('foot.'+s.upper())-ball[s.upper()]); P[s+'fx'],P[s+'fy'],P[s+'fz']=b; P[s+'fp']=pit; P[s+'fh']=0.
def resoutl(P,tours=5):
    """place le bassin pour que le centre de gravité soit à (cx, cy)"""
    P=dict(DEB,**P) if 'pz' not in P or 'plf' not in P else {**DEB,**P}; P.setdefault('px',P['cx']); P.setdefault('py',P['cy'])
    for _ in range(tours):
        o=solve(P); d=np.array([P['cx'],P['cy']])-o['com'][:2]; P['px']+=d[0]; P['py']+=d[1]
        if abs(d).max()<2e-5: break
    return P,solve(P)
G_=9.81
def rebond(T,tf,A):
    """hauteur du bassin sur un rebond : appui (0 au milieu), envol de durée tf. Vitesse continue au départ et à la réception."""
    ts=T-tf; h=G_*tf*tf/8; v=G_*tf/2; w=np.pi/ts; a=v/w
    def z(t):
        u=(t+T/2)%T-T/2
        if abs(u)<=ts/2: return -a*np.cos(w*u)
        q=abs(u)-ts/2; return v*q-G_*q*q/2
    z.appui=ts/2; z.h=h; z.a=a; return z
# ---------------- corde : tourne autour de l'axe des mains, frôle le sol, suit avec un léger retard au milieu
def bouts(o,L=.105):
    """extrémité de chaque poignée : elle sort du poing côté pouce"""
    r_={}
    for S,sg in(('L',-1),('R',1)):
        c,Gf=o['G'+S]; p=c+Gf[:,2]*.075-Gf[:,1]*.022; d=nz(sg*Gf[:,0]); r_[S]=(p-d*.045,p+d*L,d)
    return r_
def corde(o,phi,n=61,sol=.005,fin=.08):
    """points de la corde ; phi en tours : 0 = sous les pieds, .5 = au-dessus de la tête"""
    b=bouts(o); a,c=b['L'][1],b['R'][1]; m=(a+c)/2; x=nz(a-c); half=np.linalg.norm(a-c)/2; R=m[2]-sol+.055; s=np.linspace(0,np.pi,n); e1=nz(np.array([0,1.,0])-x*x[1]); e2=np.cross(x,e1); e2=e2 if e2[2]<0 else -e2   # e2 vers le bas, e1 vers l'arrière
    f=2*np.pi*phi+fin*2*np.pi*(1-np.sin(s))*np.sign(1); X=half*np.cos(s)*(1+.22*np.sin(s)**2); r_=R*np.maximum(np.sin(s),0)**.55
    P_=m+X[:,None]*x+(r_*np.sin(f))[:,None]*e1+(r_*np.cos(f))[:,None]*e2; P_[:,2]=np.maximum(P_[:,2],sol); return P_
def paume(o,s):
    """centre de la paume et repère de la main ouverte"""
    G=o['G'+s][1]; return o['W'+s]+G[:,2]*.085-G[:,1]*.022,G
def mix(A,B,u):
    """passe d'une orientation de main à une autre"""
    from scipy.spatial.transform import Rotation as R_,Slerp; return Slerp([0,1],R_.from_matrix([A,B]))(float(np.clip(u,0,1))).as_matrix()
def repere(doigts,dos):
    z=nz(np.array(doigts,float)); y=np.array(dos,float); y=nz(y-z*(y@z)); return np.stack([np.cross(y,z),y,z],1)
def hanches_(P,o,d=(.0,.0,.0)):
    """poings posés sur les hanches, coudes ouverts"""
    for s,sg in(('l',1),('r',-1)):
        h=o['hip'+s.upper()]; D_=o['D']['pelvis.'+s.upper()]; P[s+'ww']=h+D_@np.array([sg*(.112+d[0]),.015+d[1],.150+d[2]]); P[s+'gh']=D_@repere((-sg*.55,-.62,-.55),(sg*.75,-.62,.10)); P[s+'e']=(sg*1.,-.45,.0)
    return P

def quitte(fx,fy,fh,fa,S='L'):
    """cheville et inclinaison du pied encore posé, talon levé de fh : pour raccorder l'appui et l'envol"""
    pit=float(np.degrees(np.arcsin(np.clip(fh/.215,0,.9)))); z=float(np.interp(fh,[.09,.12,.17,.19],[0,.005,.0165,.022])); return tuple(np.array([fx,fy,z])+Rz(fa)@Rx(pit)@(J('foot.'+S)-ball[S])),pit
LJ=float(np.linalg.norm(J('lowerleg01.L')-J('upperleg01.L'))+np.linalg.norm(J('foot.L')-J('lowerleg01.L')))
def plafond(P,S,marge=.006,doux=.004):
    """abaisse le bassin juste assez pour que la jambe S ne soit jamais plus longue que nature"""
    for _ in range(4):
        P,o=resoutl(P); h,a=o['hip'+S],o['an'+S]; zm=a[2]+np.sqrt(max((LJ-marge)**2-((h-a)[:2]**2).sum(),.01)); e=h[2]-zm; P['pz']-=doux*np.logaddexp(0,e/doux)
    return resoutl(P)
def colle(raw,AN,PI,TA,T2,duree=.10):
    """raccorde la trajectoire du pied en l'air à sa position exacte au moment où il quitte le sol et où il s'y repose (sinon il saute de plusieurs centimètres, visible au ralenti).
    À appeler après raw : AN,PI=colle(raw,AN,PI,TA,T2). Pied gauche : appui centré sur 0, en l'air entre TA et T2-TA."""
    E=[]
    for u in(TA-1e-6,T2-TA+1e-6):
        P,o=resoutl(raw(u)); D=Rz(-P['lfa'])@o['D']['foot.L']; E.append((o['anL']-AN(u),np.degrees(np.arctan2(D[2,1],D[1,1]))-PI(u)))
    s=lambda x:(lambda y:1-y*y*(3-2*y))(np.clip(x/duree,0,1)); a=lambda u:s(u%T2-TA); b=lambda u:s(T2-TA-u%T2)
    return (lambda u:AN(u)+E[0][0]*a(u)+E[1][0]*b(u)),(lambda u:PI(u)+E[0][1]*a(u)+E[1][1]*b(u))
