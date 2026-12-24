"""Boxeur : maillage (MakeHuman CC0), squelette, peau, gants, short, chaussures -> char.npz. Repère Blender : z haut, le boxeur regarde vers -y, sa gauche = +x."""
import numpy as np, gzip, json, pickle
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
M=__import__('os').environ.get('MPFB2','sources/mpfb2')
def load_obj(p):
    v=[];vt=[];groups={};cur=None
    for l in open(p):
        s=l.split()
        if not s: continue
        if s[0]=='v': v.append([float(x) for x in s[1:4]])
        elif s[0]=='vt': vt.append([float(x) for x in s[1:3]])
        elif s[0]=='g': cur=s[1]; groups.setdefault(cur,[])
        elif s[0]=='f':
            groups[cur].append([[int(a)-1 for a in q.split('/')[:2]] for q in s[1:]])
    return np.array(v),np.array(vt),groups
V,VT,G=load_obj(M+'/3dobjs/base.obj')
def tgt(name,w):
    if not w: return
    for l in gzip.open(f'{M}/targets/{name}.target.gz','rt'):
        if l[0]=='#' or not l.strip(): continue
        a=l.split(); V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
mus=.86
for _t,_w in(('torso/torso-muscle-pectoral-incr',.45),('torso/torso-muscle-dorsi-incr',.5),('torso/torso-vshape-incr',.35),('stomach/stomach-tone-incr',.9)): tgt(_t,_w)
tgt('macrodetails/caucasian-male-young',1)
A='macrodetails/universal-male-young-'
tgt(A+'maxmuscle-averageweight',mus*.72); tgt(A+'averagemuscle-averageweight',(1-mus)*.72)
tgt(A+'maxmuscle-minweight',mus*.28); tgt(A+'averagemuscle-minweight',(1-mus)*.28)
tgt('macrodetails/height/male-young-maxmuscle-averageweight-maxheight',.18)
tgt('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',.75)
for s in 'lr':
    tgt(f'arms/{s}-upperarm-shoulder-muscle-incr',.35); tgt(f'arms/{s}-lowerarm-muscle-incr',.35)
    tgt(f'legs/{s}-lowerleg-muscle-incr',.4)
V=np.stack([V[:,0],-V[:,2],V[:,1]],1)*.1
rj=json.load(open(M+'/rigs/standard/rig.default.json')); rb=rj.get('bones',rj)
cube={k:np.unique([a[0] for f in fs for a in f]) for k,fs in G.items() if k.startswith('joint')}
def pt(d):
    s=d['strategy']
    if s=='CUBE': return V[cube[d['cube_name']]].mean(0)
    if s=='VERTEX': return V[d['vertex_index']].copy()
    return V[d['vertex_indices']].mean(0)
names=[]
def add(n):
    if n in names: return
    p=rb[n]['parent']
    if p: add(p)
    names.append(n)
for n in rb: add(n)
ix={n:i for i,n in enumerate(names)}
head=np.array([pt(rb[n]['head']) for n in names]); tail=np.array([pt(rb[n]['tail']) for n in names])
par=np.array([ix[rb[n]['parent']] if rb[n]['parent'] else -1 for n in names])
W=np.zeros((len(V),len(names)))
for n,l in json.load(open(M+'/rigs/standard/weights.default.json'))['weights'].items():
    for i,w in l: W[i,ix[n]]=w
W/=np.maximum(W.sum(1,keepdims=True),1e-9)
floor=V[:13380,2].min()
print('taille',V[:13380,2].max()-floor)
parts={}
def compact(faces,name,uv=True):
    ids=np.unique([a[0] for f in faces for a in f]); m={i:k for k,i in enumerate(ids)}
    parts[name]=dict(v=V[ids].copy(),f=[[m[a[0]] for a in f] for f in faces],w=W[ids].copy(),uv=[[VT[a[1]] for a in f] for f in faces],ids=ids)
wr={s:head[ix['wrist.'+s]] for s in 'LR'}; ank={s:head[ix['foot.'+s]] for s in 'LR'}
body=G['body']
hand=W[:,[ix[n] for n in names if n[:-2] in('wrist',) or 'finger' in n or 'metacarpal' in n]].sum(1)
foot=W[:,[ix[n] for n in names if n.startswith('foot') or n.startswith('toe')]].sum(1)
keep=[f for f in body if np.mean([hand[a[0]] for a in f])<.5 and np.mean([foot[a[0]] for a in f])<.9]
compact(keep,'body')
compact(G['helper-l-eye'],'eyeL'); compact(G['helper-r-eye'],'eyeR')
# --- chaussures montantes : collant des helpers (pied lisse), du sol au bas du mollet
def normals(v,f):
    n=np.zeros_like(v)
    for q in f:
        a=np.cross(v[q[1]]-v[q[0]],v[q[2]]-v[q[0]])
        for i in q: n[i]+=a
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
tig=G['helper-tights']
topz=ank['L'][2]+.105
boot=[f for f in tig if np.mean([V[a[0],2] for a in f])<topz and max(abs(V[a[0],0]) for a in f)<.45]
compact(boot,'boots')
sk=[f for f in tig if head[ix['upperleg02.L']][2]-.21<np.mean([V[a[0],2] for a in f])<V[cube['joint-spine-3'],2].mean()-.012 and abs(np.mean([V[a[0],0] for a in f]))<.3]
compact(sk,'shorts')
def inflate(p,fn):
    q=parts[p]; n=normals(q['v'],q['f']); q['v']+=n*fn(q['v'])[:,None]; return n
inflate('boots',lambda v:np.full(len(v),.006))

def bords(p):
    from collections import Counter
    e=Counter(tuple(sorted((q[i],q[(i+1)%len(q)]))) for q in parts[p]['f'] for i in range(len(q)))
    return np.unique([i for k,c in e.items() if c==1 for i in k])
def lisse(p,mask,it,lam=.5):
    q=parts[p]; nb=[set() for _ in q['v']]
    for f in q['f']:
        for i in range(len(f)): nb[f[i]].add(f[(i+1)%len(f)]); nb[f[(i+1)%len(f)]].add(f[i])
    for _ in range(it):
        m=np.array([q['v'][list(s)].mean(0) if s else q['v'][i] for i,s in enumerate(nb)]); q['v']+=(lam*mask)[:,None]*(m-q['v'])
bv=parts['boots']['v']; bz=bords('boots'); bz=bz[bv[bz,2]>ank['L'][2]+.04]; bv[bz,2]=topz
lisse('boots',np.interp(bv[:,1],[-.16,-.08],[1,.0])*(bv[:,2]<ank['L'][2]),14)
lisse('boots',np.where(np.isin(np.arange(len(bv)),bz),0,.35),2)
b=parts['boots']['v']; zmin=b[:,2].min()
b[:,2]=np.maximum(b[:,2],zmin+.014)   # dessous plat, posé sur la semelle
# semelle : contour convexe-lissé de chaque pied, extrudé
from scipy.spatial import ConvexHull
sv=[];sf=[];sw=[]
for s in 'LR':
    sel=np.where((np.sign(b[:,0])==(1 if s=='L' else -1))&(b[:,2]<zmin+.035))[0]; P2=b[sel,:2]; c=P2.mean(0)
    # rayon par direction (non convexe : garde la cambrure)
    ys=np.linspace(P2[:,1].min(),P2[:,1].max(),40); lo=[];hi=[]
    for y in ys:
        w=np.exp(-((P2[:,1]-y)/.012)**2); near=np.abs(P2[:,1]-y)<.022; lo.append(P2[near,0].min());hi.append(P2[near,0].max())
    lo=gaussian_filter(np.array(lo),1.6);hi=gaussian_filter(np.array(hi),1.6); mid=(lo+hi)/2
    t=np.linspace(-1,1,40); cap_=np.minimum(1,np.sqrt(np.maximum(0,1-((np.abs(t)-.8)/.2).clip(0,1)**2))); ho=(hi-lo)/2*cap_+.004
    ny=9; xs=np.linspace(-1,1,ny); base=len(sv) and sum(len(a) for a in sv); base=int(base)
    G2=np.array([[mid[i]+ho[i]*x,ys[i]+np.sign(t[i])*.004] for i in range(40) for x in xs])
    for z in(zmin,zmin+.017): sv.append(np.c_[G2,np.full(len(G2),z)])
    n=len(G2); idf=lambda i,j,l: base+l*n+i*ny+j
    for i in range(39):
        for j in range(ny-1):
            sf.append([idf(i,j,0),idf(i+1,j,0),idf(i+1,j+1,0),idf(i,j+1,0)]); sf.append([idf(i,j,1),idf(i,j+1,1),idf(i+1,j+1,1),idf(i+1,j,1)])
    ring=[(i,0) for i in range(40)]+[(39,j) for j in range(1,ny)]+[(i,ny-1) for i in range(38,-1,-1)]+[(0,j) for j in range(ny-2,0,-1)]
    for a_,b_ in zip(ring,ring[1:]+ring[:1]): sf.append([idf(*a_,0),idf(*a_,1),idf(*b_,1),idf(*b_,0)])
sv=np.concatenate(sv); tr=cKDTree(b); _,nn=tr.query(sv,k=4); sw=parts['boots']['w'][nn].mean(1)
parts['sole']=dict(v=sv,f=sf,w=sw,uv=[[(0,0)]*len(f) for f in sf],ids=None)
floor=zmin
sv_=parts['shorts']['v']; bs=bords('shorts'); hi_=bs[sv_[bs,2]>0.05]; lo_=np.setdiff1d(bs,hi_); sv_[hi_,2]=sv_[hi_,2].mean(); sv_[lo_,2]=sv_[lo_,2].mean()
# --- short : évasement vers le bas
q=parts['shorts']; zt=q['v'][:,2].max(); zb=q['v'][:,2].min(); hip=head[ix['upperleg01.L']]
h=np.clip((zt-q['v'][:,2])/(zt-zb),0,1)
c=np.stack([np.sign(q['v'][:,0])*np.interp(h,[0,.35,1],[0,.095,.115]),np.full(len(h),-.012)],1)
d=q['v'][:,:2]-c; r=np.maximum(np.linalg.norm(d,axis=1),1e-6)
flare=np.interp(h,[0,.12,.4,1],[.008,.012,.026,.05])
outer=np.where(np.sign(q['v'][:,0])*d[:,0]<0,.35,1.)   # moins de tissu à l'entrejambe
q['v'][:,:2]+=d/r[:,None]*(flare*outer)[:,None]
q['h']=h
# --- gants : volume implicite (union lisse), repère local : +z = vers les phalanges, +y = dos de la main, +x = côté pouce
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
n=110; ax=[np.linspace(-.1,.1,n),np.linspace(-.1,.1,n),np.linspace(-.13,.16,int(n*1.45))]
X,Y,Z=np.meshgrid(*ax,indexing='ij')
def ell(c,r): 
    k=np.sqrt(((X-c[0])/r[0])**2+((Y-c[1])/r[1])**2+((Z-c[2])/r[2])**2); return (k-1)*min(r)
def cap(a,b,r0,r1):
    a=np.array(a);b=np.array(b);ab=b-a; t=np.clip(((X-a[0])*ab[0]+(Y-a[1])*ab[1]+(Z-a[2])*ab[2])/ab.dot(ab),0,1)
    return np.sqrt((X-a[0]-t*ab[0])**2+(Y-a[1]-t*ab[1])**2+(Z-a[2]-t*ab[2])**2)-(r0+(r1-r0)*t)
fist=smin(ell((0,.012,.065),(.057,.05,.062)),ell((-.004,-.012,.082),(.054,.046,.05)),.03)
fist=smin(fist,cap((0,.006,-.01),(0,.01,.05),.04,.05),.03)
fist=smin(fist,ell((0,-.03,.045),(.045,.028,.04)),.02)
th=smin(cap((.045,-.006,.008),(.062,-.03,.055),.022,.021),ell((.055,-.036,.066),(.021,.021,.026)),.015)
crease=.006*np.exp(-((Z-.05+.4*Y)/.006)**2)*(Y<-.02)
glove=np.minimum(smin(fist,th,.007),9)+crease
cuff=np.maximum(np.sqrt((X/1.06)**2+(Y/.94)**2)-np.interp(Z,[-.105,-.095,-.05,-.005],[.045,.048,.043,.04]),np.abs(Z+.052)-.055)
strap=np.maximum(np.sqrt((X/1.06)**2+(Y/.94)**2)-.0485,np.abs(Z+.048)-.021)
cuff=np.minimum(cuff,9); 
def mc(F,sm=.8):
    F=gaussian_filter(F,sm); v,f,_,_=marching_cubes(F,0); 
    v=np.stack([np.interp(v[:,i],np.arange(len(ax[i])),ax[i]) for i in range(3)],1); f=np.asarray(f)
    vol=np.einsum('ij,ij->i',v[f[:,0]],np.cross(v[f[:,1]],v[f[:,2]])).sum(); return v,(f if vol>0 else f[:,::-1])
gl={k:mc(F,s) for k,F,s in(('glove',glove,1.),('cuff',cuff,1.2),('strap',strap,1.))}
pickle.dump(dict(names=names,ix=ix,par=par,head=head,tail=tail,parts=parts,gl=gl,floor=floor),__import__('gzip').open('char.pkl.gz','wb'))
print({k:(len(p['v']),len(p['f'])) for k,p in parts.items()},{k:len(v[0]) for k,v in gl.items()},'sol',floor)
for n in ['upperarm01.L','lowerarm01.L','wrist.L','upperleg01.L','lowerleg01.L','foot.L','toe2-1.L']: print(n,head[ix[n]].round(3))
