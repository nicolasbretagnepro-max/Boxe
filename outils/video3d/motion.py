"""Mouvement corps entier : cinématique calculée, tout en numpy. Unités m, s, degrés. Angles 'cw' = sens horaire vu de dessus, 0 = vers l'adversaire (-y)."""
import numpy as np, pickle
from scipy.interpolate import PchipInterpolator
from scipy.spatial.transform import Rotation as Rt
C=pickle.load(open('char.pkl','rb'))
ix,par,names=C['ix'],C['par'],C['names']; fl=C['floor']
H0=C['head']-[0,0,fl]; T0=C['tail']-[0,0,fl]
for p in C['parts'].values(): p['v']=p['v']-[0,0,fl]
r=np.radians
from math import sin,cos,sqrt,atan2,pi
def Rz(cw): a=-r(cw); c,s=cos(a),sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def Rx(a): a=r(a); c,s=cos(a),sin(a); return np.array([[1.,0,0],[0,c,-s],[0,s,c]])
def Ry(a): a=r(a); c,s=cos(a),sin(a); return np.array([[c,0,s],[0,1.,0],[-s,0,c]])
def expo(x,y,z):
    """matrice de rotation d'un vecteur rotation (Rodrigues)"""
    t=sqrt(x*x+y*y+z*z)
    if t<1e-12: return np.array([[1,-z,y],[z,1,-x],[-y,x,1.]])
    x,y,z=x/t,y/t,z/t; c,s=cos(t),sin(t); C1=1-c
    return np.array([[c+x*x*C1,x*y*C1-z*s,x*z*C1+y*s],[y*x*C1+z*s,c+y*y*C1,y*z*C1-x*s],[z*x*C1-y*s,z*y*C1+x*s,c+z*z*C1]])
def logo(M):
    """vecteur rotation d'une matrice, par quaternion (stable jusqu'à 180°)"""
    m=M.tolist(); tr=m[0][0]+m[1][1]+m[2][2]; k=max((tr,3),(m[0][0],0),(m[1][1],1),(m[2][2],2))[1]
    if k==3: q=[m[2][1]-m[1][2],m[0][2]-m[2][0],m[1][0]-m[0][1],1+tr]
    else:
        i=k; j=(i+1)%3; l=(j+1)%3; q=[0,0,0,0]; q[i]=1-tr+2*m[i][i]; q[j]=m[j][i]+m[i][j]; q[l]=m[l][i]+m[i][l]; q[3]=m[l][j]-m[j][l]
    n=sqrt(sum(a*a for a in q)); q=[a/n for a in q]
    if q[3]<0: q=[-a for a in q]
    v=sqrt(q[0]**2+q[1]**2+q[2]**2); f=2*atan2(v,q[3])/v if v>1e-12 else 2.; return q[0]*f,q[1]*f,q[2]*f
def lean(f,l): return expo(r(f),r(l),0.)      # f vers l'adversaire, l vers sa gauche
def cross3(a,b): a0,a1,a2=a; b0,b1,b2=b; return np.array([a1*b2-a2*b1,a2*b0-a0*b2,a0*b1-a1*b0])
def nz(v): return v/np.linalg.norm(v)
def basis(d,p):
    x=nz(d); y=nz(p-x*np.dot(p,x)); return np.stack([x,y,cross3(x,y)],1)
def slerp(A,B,s): x,y,z=logo(A.T@B); return A@expo(s*x,s*y,s*z)
def J(n): return H0[ix[n]]
SC0=(J('upperarm01.L')+J('upperarm01.R'))/2
ball={s:np.array([*J(f'toe2-1.{s}')[:2],.0]) for s in 'LR'}
SPF=dict(spine05=.12,spine04=.34,spine03=.6,spine02=.86,spine01=1.); NKF=dict(neck01=.25,neck02=.5,neck03=.75,head=1.)
class K:
    """piste : {temps: valeur}"""
    def __init__(s,d): 
        d=dict(d); a,b=min(d),max(d); d[a-.12]=d[a]; d[b+.12]=d[b]
        t=sorted(d); s.t=t; v=np.array([np.atleast_1d(d[k]).astype(float) for k in t]); s.v=v; s.f=PchipInterpolator(t,v) if len(t)>1 else None
    def __call__(s,t):
        x=s.v[0] if s.f is None else s.f(np.clip(t,s.t[0],s.t[-1])); return x if len(x)>1 else float(x[0])
def swing(D,u0,u):
    a=nz(D@u0); b=nz(u); c=cross3(a,b); n=np.linalg.norm(c)
    return D if n<1e-8 else expo(*(c/n*np.arctan2(n,a@b)))@D
MASS=[('neck03','head',.0694,.6),('trunk',None,.4346,0)]
def solve(P,com=None):
    """P : pose (dict). Retourne rotations monde D[os], positions pos[os], repères des gants, mesures."""
    D={};pos={}
    Dp=lean(P['plf'],P['pll'])@Rz(P['pel']); Dt=lean(P['tlf'],P['tll'])@Rz(P['tho']); Dh=Rz(P['hyaw'])@Rx(P['hpitch'])@Ry(P.get('hroll',0))
    pel=np.array([P['px'],P['py'],P['pz']]); pivot0=J('spine05')
    D['root']=Dp; pos['root']=pel+Dp@(H0[ix['root']]-pivot0)
    def child(n,Dn): 
        q=names[par[ix[n]]]; pos[n]=pos[q]+D[q]@(H0[ix[n]]-H0[ix[q]]); D[n]=Dn
    for n,f in SPF.items(): child(n,slerp(Dp,Dt,f))
    for n,f in NKF.items(): child(n,slerp(Dt,Dh,f))
    out={}
    # jambes
    for s in 'LR':
        k=s.lower(); th,hh=P[k+'fa'],P[k+'fh']; b=np.array([P[k+'fx'],P[k+'fy'],P.get(k+'fz',0.)+np.interp(P[k+'fh'],[.09,.12,.17,.19],[0,.005,.0165,.022])])   # talon très haut : on roule vers les orteils, la semelle ne traverse pas le sol
        Ld=.215; pit=np.degrees(np.arcsin(np.clip(hh/Ld,0,.9))); pit=P.get(k+'fp',pit); Df=P.get(k+'fD',Rz(th)@Rx(pit))   # fD : pied posé autrement (sur la tranche, orteils tendus)
        # pivot sur l'avant-pied : le point sous les métatarses reste au sol
        an=b+Df@(J('foot.'+s)-ball[s])
        child('pelvis.'+s,Dp); hipj='upperleg01.'+s; hp=pos['pelvis.'+s]+Dp@(H0[ix[hipj]]-H0[ix['pelvis.'+s]])
        l1=np.linalg.norm(J('lowerleg01.'+s)-J(hipj)); l2=np.linalg.norm(J('foot.'+s)-J('lowerleg01.'+s))
        d=an-hp; L=np.linalg.norm(d); Lc=min(L,(l1+l2)*.9995); u=d/L
        kd=Rz(P.get(k+'ka', .65*th+.35*P['pel']))@np.array([0,-1.,0]); kd=P.get(k+'kd',kd); kd=nz(kd-u*(kd@u))
        a=(l1*l1-l2*l2+Lc*Lc)/(2*Lc); h=np.sqrt(max(l1*l1-a*a,0)); kn=hp+u*a+kd*h
        fw=np.array([0,-1.,0])
        Du=basis(kn-hp,kd)@basis(J('lowerleg01.'+s)-J(hipj),fw).T; Ds=basis(an-kn,kd)@basis(J('foot.'+s)-J('lowerleg01.'+s),fw).T
        Sw=swing(Dp,J('lowerleg01.'+s)-J(hipj),kn-hp)
        child(hipj,slerp(Sw,Du,.55)); child('upperleg02.'+s,Du); child('lowerleg01.'+s,Ds); child('lowerleg02.'+s,slerp(Ds,swing(Df,J('foot.'+s)-J('lowerleg02.'+s),an-kn),.5)); child('foot.'+s,Df)
        Dtoe=P.get(k+'fD',Rz(th))
        if k+'fD' not in P and P.get(k+'fz',0.)>.03: q_=min((P[k+'fz']-.03)/.05,1.); Dtoe=slerp(Dtoe,Df,q_*q_*(3-2*q_))   # pied en l'air : les orteils suivent le pied, au lieu de rester à plat (la pointe de la chaussure se recourbait en crochet)
        for n in names:
            if n.startswith('toe') and n.endswith(s): child(n,Dtoe)
        out['knee'+s]=180-np.degrees(np.arccos(np.clip((l1*l1+l2*l2-Lc*Lc)/(2*l1*l2),-1,1))); out['over'+s]=L-(l1+l2)
        out['hip'+s]=hp;out['kn'+s]=kn;out['an'+s]=an;out['ball'+s]=b;out['heel'+s]=b+Df@np.array([0,.2,.0])
        out['hiprot'+s]=(th-P['pel'])
    # bras
    for s,sg in(('L',1),('R',-1)):
        k=s.lower(); Dc=Dt@Rz(sg*P[k+'cp'])@Ry(-sg*P[k+'ce']); child('clavicle.'+s,Dc); child('shoulder01.'+s,Dt@Rz(sg*P[k+'cp']*1.3)@Ry(-sg*P[k+'ce']*1.3))
        e0,w0=J('lowerarm01.'+s),J('wrist.'+s); s0=J('upperarm01.'+s); S=pos['shoulder01.'+s]+D['shoulder01.'+s]@(s0-J('shoulder01.'+s))
        l1=np.linalg.norm(e0-s0); l2=np.linalg.norm(w0-e0)
        if k+'fk' in P:
            az,el,be,ro=P[k+'fk']   # azimut du bras (0 = ligne d'épaules, + vers l'avant), élévation, angle du coude, roulis de l'avant-bras (0 = horizontal vers l'avant, 90 = vers le haut)
            a=Dt@Rt.from_euler('y',0).as_matrix(); lv,fv,uv=Dt@np.array([sg,0,0.]),Dt@np.array([0,-1.,0]),np.array([0,0,1.])
            uv=nz(P.get('upmix',.6)*uv+(1-P.get('upmix',.6))*(Dt@np.array([0,0,1.]))); lv=nz(lv-uv*(lv@uv)); fv=nz(fv-uv*(fv@uv)-lv*(fv@lv))
            u=np.cos(r(el))*(np.cos(r(az))*lv+np.sin(r(az))*fv)+np.sin(r(el))*uv
            # direction perpendiculaire au bras dans laquelle l'avant-bras plie
            hz=nz(-np.sin(r(az))*lv+np.cos(r(az))*fv); up=nz(uv-u*(uv@u)) if abs(uv@u)<.999 else -lv
            q=np.cos(r(ro))*hz+np.sin(r(ro))*up; E=S+u*l1; f=-np.cos(r(be))*u+np.sin(r(be))*q; Wp=E+f*l2; bend=q
        else:
            ref=pos['head']+Dh@(np.array([0,-.0,0])); Hy=Rz(P['hyaw'])
            tl,tf,tu=P[k+'w']; Wp=P[k+'ww'] if k+'ww' in P else ref+Hy@np.array([tl,-tf,tu]); Wp=gant_devant(Wp,S,l1,l2,Hy,P.get(k+'gd')) if k+'ww' not in P else Wp; d=Wp-S; L=np.linalg.norm(d); Lc=np.clip(L,abs(l1-l2)+.02,(l1+l2)*.999); u=d/L; Wp=S+u*Lc
            pl=P[k+'e']; q=Dt@np.array([pl[0],-pl[1],pl[2]]); q=nz(q-u*(q@u)); a=(l1*l1-l2*l2+Lc*Lc)/(2*Lc); E=S+u*a+q*np.sqrt(max(l1*l1-a*a,0)); f=nz(Wp-E)
        ua=nz(E-S); f=nz(Wp-E); n=nz(np.cross(ua,f)); n0=nz(np.cross(e0-s0,w0-e0))
        Du=basis(ua,n)@basis(e0-s0,n0).T; Dfa=basis(f,n)@basis(w0-e0,n0).T
        Sw=swing(D['shoulder01.'+s],e0-s0,ua)
        child('upperarm01.'+s,slerp(Sw,Du,.5)); child('upperarm02.'+s,Du); child('lowerarm01.'+s,Dfa)
        bk=np.array(P[k+'b']); bk=Dt@np.array([bk[0],-bk[1],bk[2]]) if P.get(k+'bl') else np.array([bk[0],-bk[1],bk[2]]); bk=P[k+'gh'][:,1] if k+'gh' in P else bk; y=nz(bk-f*(bk@f)); x=np.cross(y,f); Gf=np.stack([x,y,f],1)
        # torsion de l'avant-bras : repère du gant au repos ~ dos de la main vers l'extérieur
        z0=nz(w0-e0); y0=np.array([sg*.75,.0,.66]); y0=nz(y0-z0*(y0@z0)); Dw=Gf@np.stack([np.cross(y0,z0),y0,z0],1).T
        child('lowerarm02.'+s,slerp(Dfa,Dw,.55)); child('wrist.'+s,P[k+'gh']@np.stack([np.cross(y0,z0),y0,z0],1).T if k+'gh' in P else Dw)   # gh : main posée au sol, orientation donnée
        out['S'+s]=S;out['E'+s]=E;out['W'+s]=Wp;out['G'+s]=(Wp+f*.0,P.get(k+'gh',Gf));out['fist'+s]=Wp+P[k+'gh'][:,2]*.10 if k+'gh' in P else Wp+f*.12; out['elb'+s]=np.degrees(np.arccos(np.clip(-ua@f,-1,1)))
    for i,n in enumerate(names):
        if n not in D: child(n,D[names[par[i]]])
    tr=.5*pos['spine05']+.5*pos['neck01']; Hd=pos['head']+Dh@np.array([0,-.02,.08])
    segs=[(Hd,.0694),(tr,.4346)]
    for s in 'LR': segs+=[(.42*out['E'+s]+.58*out['S'+s],.0271),(.46*out['W'+s]+.54*out['E'+s],.0162),(out['fist'+s],.011),(.41*out['kn'+s]+.59*out['hip'+s],.1416),(.44*out['an'+s]+.56*out['kn'+s],.0433),(.5*out['an'+s]+.5*out['ball'+s],.0137)]
    m=sum(a for _,a in segs); com_=sum(p*a for p,a in segs)/m
    out['com']=com_; mf={s:.55*out['ball'+s]+.45*out['an'+s]*[1,1,0] for s in 'LR'}; ax=(mf['L']-mf['R'])[:2]
    out['w']=float((com_[:2]-mf['R'][:2])@ax/(ax@ax)); out['lat']=float(np.cross(np.append(ax/np.linalg.norm(ax),0),np.append(com_[:2]-mf['R'][:2],0))[2]); out['mf']=mf
    out['head']=Hd; out['D']=D; out['pos']=pos
    return out
COUDE_MIN=32.   # un coude plié ne se ferme pas plus (angle entre le bras et l'avant-bras)
def gant_devant(W,S,l1,l2,Hy,D=None):   # D : direction (dehors, devant, haut) où le gant s'écarte ; droit devant par défaut
    """la main de garde suit la tête ; si l'épaule vient trop près, le gant avance au lieu d'écraser l'avant-bras contre le bras et de lever le coude"""
    d=W-S; L=np.linalg.norm(d); m=np.sqrt(l1*l1+l2*l2-2*l1*l2*np.cos(np.radians(COUDE_MIN))); e=.007
    if not COUDE_MIN or L>m+4*e: return W
    g=m+e*(np.log1p(np.exp((L-m)/e))-np.log1p(np.exp(4.))+4.); F=Hy@np.array([0,-1.,0]) if D is None else Hy@nz(np.array([D[0],-D[1],D[2]],float)); q=d@F   # passage doux, sans à-coup ; égal à L à m+4e
    return W if g<=L else W+F*(-q+np.sqrt(max(q*q+g*g-L*L,0)))
def balanced(P):
    """place le bassin pour que le centre de gravité donne la répartition de poids voulue"""
    P=dict(P)
    for _ in range(6):
        o=solve(P); a=(o['mf']['L']-o['mf']['R'])[:2]; n=np.array([-a[1],a[0]])/np.linalg.norm(a)
        d=a*(P['w']-o['w'])+n*(P.get('lat',0)-o['lat']); P['px']+=d[0];P['py']+=d[1]
    return P,solve(P)
def skin(o,part):
    p=C['parts'][part]; W=p['w']; use=np.where(W.sum(0)>1e-6)[0]; v=np.zeros_like(p['v'])
    for i in use:
        n=names[i]; w=W[:,i]; m=w>0; v[m]+=w[m,None]*((p['v'][m]-H0[i])@o['D'][n].T+o['pos'][n])
    return v
