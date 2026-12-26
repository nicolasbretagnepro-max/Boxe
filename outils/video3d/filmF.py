"""Vidéo finale d'un geste, au format de l'app : 720x1280, trois vues synchronisées, style futuriste.
filmF.py <geste> [images...]  -> out/F_<geste>/ (reprise possible). ECH=n : échantillons."""
import sys,os,time,importlib,json
os.environ['LIEN']='2' if sys.argv[1]=='garde' or __import__('re').search(r'(?m)^(from|import) (gym|appui|squat)\b|\bSOL_SOMBRE=1',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),sys.argv[1]+'.py')).read()) else '1'   # 2 : aucun reflet de lampe au sol
from lookD import *; from PIL import Image
c=sys.argv[1]; clip=importlib.import_module(c); FPS=24; END=clip.END; D=os.path.abspath(f'out/F_{c}')+'/'; os.makedirs(D,exist_ok=True)
def ral(a,b,k): n=int(round((b-a)*FPS*k)); return [a+(b-a)*i/n for i in range(n)]
PO=getattr(clip,'POUSSE',[]); BC=getattr(clip,'BOUCLE',True)
if c=='garde': TS=ral(0,END,1)
else:
    CP=clip.COUPS or [(q[0],q[1]) for q in(PO or clip.VERT)]; a=max(0,CP[0][0]-.06); z=max(q[1] for q in CP)+(.10 if clip.COUPS else .16); a,z=getattr(clip,'FENETRE',(a,z)); k=getattr(clip,'RALENTI',4.6 if z-a<.9 else 3.4)
    TS=[0]*4+ral(0,END,1)+[END]*5+ral(0,a,1.5)+ral(a,z,k)+ral(z,END,2.1 if k>4 else 1.5)+[END]*6
if getattr(clip,'CYCLE',0):   # geste répété : TOURS cycles à vitesse réelle, puis LENTS cycles au ralenti, sans temps d'arrêt ; les images des cycles sont les mêmes
    k=getattr(clip,'RALENTI',6); N=int(round(clip.CYCLE*FPS*k)); TS=[clip.CYCLE*((i*k)%N)/N for i in range(getattr(clip,'TOURS',5)*N//k)]+[clip.CYCLE*(i%N)/N for i in range(getattr(clip,'LENTS',2)*N)]
TS=[round(float(t),5) for t in TS]; first={}; plan=[]
for i,t in enumerate(TS): k=(t,i) if c=='garde' else t; first.setdefault(k,i); plan.append(first[k])
# geste qui ne revient pas à sa place (pivot) : fondu court au lieu d'un saut
json.dump(dict(plan=plan,step=[0]*len(TS),t=TS,fondu=[] if BC else [i for i in range(1,len(TS)+1) if TS[i-1]==END and TS[i%len(TS)]==0]),open(D+'plan.json','w'))
# caméras : (position, visée, focale)
droite=dict(corps=((-3.75,-3.45,1.35),(-.02,-.20,.91),80),pieds=((-1.62,-2.02,.66),(.015,-.05,.135),70),dessus=((0,-.34,6),101))
gauche=dict(corps=((3.75,-3.45,1.33),(.02,-.17,.905),80),pieds=((2.72,-.95,.60),(.0,-.04,.125),84),dessus=None)
CAM=dict(garde=dict(corps=None,pieds=((1.75,-2.15,.62),(.02,.0,.12),92),dessus=((.0,-.06,6),140)),
 pas=dict(corps=((-4.3,-2.7,1.30),(0,-.07,.905),81),pieds=((-2.0,-1.75,.62),(.0,-.07,.125),74),dessus=((0,-.12,6),138)),
 lateral=dict(corps=((-1.2,-5.0,1.32),(.07,-.05,.905),80),pieds=((-.75,-2.65,.70),(.08,-.05,.125),74),dessus=((.07,-.06,6),134)),
 pivot=dict(corps=((1.9,-4.75,1.32),(.08,-.05,.905),80),pieds=((1.35,-2.5,.80),(.10,-.02,.115),74),dessus=((.08,-.08,6),134)),
 uppercut5=gauche,corps3=gauche,hook=dict(corps=((.95,-5.,1.3),(-.03,-.02,.915),84),pieds=gauche['pieds'],dessus=None))
FIXE=('jab','direct','undeux','garde')   # cadrages déjà validés
def cadre_dessus():
    """vue de dessus calée sur la course réelle du geste, sans jamais grossir plus que le crochet validé (140)"""
    B=[]
    for t in np.arange(0,END+.001,.03):
        o=clip.pose(t)[1]; X=np.array(list(o['pos'].values())+[o['fistL'],o['fistR']]+([ADV(t)[k] for k in('fistL','fistR','ER','EL')]+[ADV(t)['pos']['head']] if ADV else [])); Q_=[] if ADV else [q for q in tenus(o,t) if len(q)<30]; X=np.concatenate([X]+Q_); k=6/(6-X[:,2]); B+=[(X[:,0]*k).min(),(X[:,0]*k).max()],[(X[:,1]*k).min(),(X[:,1]*k).max()]
    B=np.array(B).reshape(-1,2,2); a,b=B[:,:,0].min(0),B[:,:,1].max(0); m=(a+b)/2; d=b-a+(.48 if ADV or getattr(clip,'SOL',0) or getattr(clip,'LIBRE',0) else .36); m[1]+=(.08 if ADV else .045)+getattr(clip,'RECULE',0)   # .32 : gants et épaisseur du corps ; décalage : le dos dépasse des articulations ; RECULE dans un geste : quelques centimètres de plus derrière
    return (float(m[0]),float(m[1]),6),float(min(140,6*36/max(d[0]*458/357,d[1])))
ADV=getattr(clip,'adv',None)
def cadre_duo(cote):
    """les deux boxeurs entiers dans l'image, pendant tout le geste ; caméra du côté où sort la tête"""
    s=1 if cote=='gauche' else -1; X=[]
    for t in np.arange(0,END+.001,.05):
        o=clip.pose(t)[1]; A=ADV(t)
        for q in(o,A): X+=list(q['pos'].values())+[q['fistL'],q['fistR'],q['pos']['head']+np.array([0,0,.20])]
    X=np.array(X); m=(X.min(0)+X.max(0))/2; L=np.array([m[0],m[1],.90]); a=np.radians(float(os.environ.get('AZ') or getattr(clip,'AZ',54))); P=L+np.array([s*np.sin(a)*5.6,-np.cos(a)*5.6,.42])
    for _ in range(3):
        d=(L-P)/np.linalg.norm(L-P); rx=np.cross(d,[0,0,1]); rx/=np.linalg.norm(rx); q=X-P; z=q@d; u,v=q@rx/z,q@np.cross(rx,d)/z
        L=L+rx*(u.max()+u.min())/2*np.linalg.norm(L-P)+np.array([0,0,(v.max()+v.min())/2*np.linalg.norm(L-P)]); 
    return tuple(P),tuple(L),float(min(86,36/max((u.max()-u.min()+.050)*816/720,v.max()-v.min()+.040)))
def ajuste(P,L,X,w,h,mx,my,maxi=95):
    """vise et cadre pour que tous les points tiennent dans l'image (mx, my : marges en part de l'image)"""
    P,L=np.array(P,float),np.array(L,float)
    for _ in range(4):
        d=(L-P)/np.linalg.norm(L-P); rx=np.cross(d,[0,0,1]); rx/=np.linalg.norm(rx); q=X-P; z=q@d; u,v=q@rx/z,q@np.cross(rx,d)/z; D_=np.linalg.norm(L-P); L=L+rx*(u.max()+u.min())/2*D_+np.cross(rx,d)*(v.max()+v.min())/2*D_
    return tuple(P),tuple(L),float(min(maxi,36/max((u.max()-u.min())/(1-2*mx)*h/w,(v.max()-v.min())/(1-2*my))))
def haut_(o):
    """tête, épaules, bras et mains : les points à garder dans un plan rapproché"""
    if clip.HAUT==2: return np.array([o['pos'][k] for k in o['pos'] if k.startswith(('spine02','spine01','neck','head','clavicle','shoulder','upperarm'))]+[o['EL'],o['ER'],o['pos']['head']+np.array([0,0,.20])])   # HAUT=2 : la tête et les épaules seulement
    return np.array([o['pos'][k] for k in o['pos'] if k.startswith(('spine03','spine02','spine01','neck','head','clavicle','shoulder','upperarm','lowerarm','wrist'))]+[o['fistL'],o['fistR'],o['WL']+(o['fistL']-o['WL'])*1.45,o['WR']+(o['fistR']-o['WR'])*1.45,o['pos']['head']+np.array([0,0,.20])])
def cadre_haut(az):
    """HAUT=1 : les jambes ne bougent pas, l'image se rapproche de la taille à la tête ; la petite vue de gauche montre le même geste de profil"""
    X=np.concatenate([haut_(clip.pose(t)[1]) for t in np.arange(0,END+.001,.05)]); X=np.concatenate([X,X+[0,0,-.04]]); m=(X.min(0)+X.max(0))/2; q=lambda a:np.array([np.sin(np.radians(a)),-np.cos(np.radians(a)),.05]); p=getattr(clip,'PROFIL',az-68)
    return dict(corps=ajuste(m+q(az)*5.2,m,X,720,816,.075,.10,170),pieds=ajuste(m+q(p)*4.2,m,X,357,458,.08,.08,170),dessus=None)
def tenus(o,t):
    """points des objets à garder dans l'image : corde, haltères, chaise"""
    q=clip.objet(o,t) if hasattr(clip,'objet') else {}; R=[q['corde']] if 'corde' in q else []
    for m,a in q.get('halteres',[]): R.append(np.array([np.array(m)+np.array(a)*k for k in(-.12,.12)]))
    if 'chaise' in q: x,y,h,l=q['chaise'][:4]; av=len(q['chaise'])>4; R.append(np.array([[x+i*l/2,y+j*l/2,z] for i in(-1,1) for j in(-1,1) for z in(0,h)]+([[x+i*l/2,y-(1 if q['chaise'][4]>0 else -1)*l/2,h+.40] for i in(-1,1)] if av else [[x+l/2,y+j*l/2,h+.40] for j in(-1,1)])))
    return R
def cadre_libre(az):
    """échauffement et renfo : corps entier (et objet tenu) de trois quarts, pieds au ras du sol, du même côté"""
    X,Y=[],[]
    for t in np.arange(0,END+.001,.03):
        o=clip.pose(t)[1]; B=np.array(list(o['pos'].values())+[o['fistL'],o['fistR'],o['pos']['head']+np.array([0,0,.20])]); X+=[B]+[np.asarray(q) for q in tenus(o,t)]+[np.asarray(q)+[[0,0,.13]] for q in tenus(o,t) if len(q)>30]; Y.append(np.concatenate([np.array([o[k+S] for S in 'LR' for k in('ball','heel','an')]),[[o['ball'+S][0],o['ball'+S][1]-.09,0] for S in 'LR']]))
    X,Y=np.concatenate(X),np.concatenate(Y); Y=np.concatenate([Y,[[Y[:,0].mean(),Y[:,1].mean(),z] for z in(0,.42)]]); Y=Y[Y[:,2]<.45]
    if getattr(clip,'BASSIN',0): Y=np.concatenate([np.array([o[k+S] for S in 'LR' for k in('ball','heel','kn','hip')[:5-clip.BASSIN]]) for o in (clip.pose(t)[1] for t in np.arange(0,END+.001,.03))]); Y=np.concatenate([Y,Y.max(0)[None]+[[0,0,.10]]])   # genoux et pieds posés : la petite vue montre les jambes et la bascule du bassin (BASSIN=1) ou les jambes jusqu'aux genoux (BASSIN=2)
    a=np.radians(az); s_=np.array([np.sin(a),-np.cos(a),0]); m=(X.min(0)+X.max(0))/2; n=(Y.min(0)+Y.max(0))/2
    return dict(corps=ajuste(np.array([m[0],m[1],1.32])+s_*5.4,[m[0],m[1],.95],X,720,816,.07,.055),pieds=ajuste(np.array([n[0],n[1],.62])+s_*2.7,[n[0],n[1],.15],Y,357,458,*([getattr(clip,'MPIEDS',.10)]*2)),dessus=None)
V=dict(getattr(clip,'CAM',None) or (dict(corps=cadre_duo(clip.COTE),pieds=getattr(clip,'CPIEDS',None) or (gauche if clip.COTE=='gauche' else droite)['pieds'],dessus=None) if ADV else cadre_haut(getattr(clip,'AZ',-25)) if getattr(clip,'HAUT',0) else cadre_libre(getattr(clip,'AZ',-35)) if getattr(clip,'CYCLE',0) or getattr(clip,'LIBRE',0) else CAM.get(c,droite)))
nz=lambda v:v/np.linalg.norm(v)
def proj(cam_,w,h,X):
    """place des points X dans l'image w x h d'une caméra (position, visée, focale)"""
    p,l,z=cam_; p=np.array(p,float); d=nz(np.array(l,float)-p)
    if abs(d[2])>.999: R=np.array([[-1,0,0],[0,-1,0],[0,0,-1.]])   # vue de dessus, tournée de 180°
    else: rx=nz(np.cross(d,[0,0,1])); R=np.array([rx,np.cross(rx,d),d])
    q=(X-p)@R.T; f=z/36*h; return np.c_[w/2+q[:,0]/q[:,2]*f,h/2-q[:,1]/q[:,2]*f]
def cadre_pieds(cam_):
    """petite vue des pieds : si un pied sort du cadre pendant un déplacement, la caméra vise plus large, sans jamais se rapprocher. Boxeur filmé de derrière (AZ > 110) et qui se déplace : même côté que la grande vue, pour qu'il parte dans le même sens dans les deux images"""
    O=[clip.pose(t)[1] for t in np.arange(0,END+.001,.03)]; X=np.concatenate([np.array(list(o['pos'].values())) for o in O]); X=X[X[:,2]<.13]; B=np.array([[o['ball'+S] for S in 'LR'] for o in O])[:,:,:2]
    q=proj(cam_,357,458,X); dos=ADV and getattr(clip,'AZ',54)>110 and np.linalg.norm(B-B[:1],axis=2).max()>.10
    if not dos and min(q[:,0].min(),q[:,1].min(),357-q[:,0].max(),458-q[:,1].max())>.05*458: return cam_
    X=np.concatenate([X+[0,0,z] for z in(-.02,.02)]); m=(X.min(0)+X.max(0))/2; X=np.concatenate([X,[[m[0],m[1],z] for z in(0,.46)]]); v=np.array(cam_[0],float)-np.array(cam_[1],float)
    if dos:   # derrière lui, l'angle où les deux pieds restent le mieux séparés à l'écran, du début à la fin : le pied part du même côté que dans la grande vue, et si la grande vue garde le même pied à gauche tout du long, la petite aussi
        r=lambda a:np.array([np.cos(np.radians(a)),np.sin(np.radians(a))]); A=int(clip.AZ if clip.COTE=='gauche' else -clip.AZ); e=lambda a:(B[:,0]-B[:,1])@r(a); d=np.linalg.norm(B-B[:1],axis=2); i,j=np.unravel_index(d.argmax(),d.shape); D=B[i,j]-B[0,j]; k=D@r(A); g=np.sign(e(A)); fixe=(g==g[0]).all()
        a=max([a for a in range(A-70,A+71,5) if D@r(a)*np.sign(k)>=.6*abs(k)],key=lambda a:(e(a)*g[0]).min() if fixe else np.abs(e(a)).min()); v=np.array([np.sin(np.radians(a))*2.56,-np.cos(np.radians(a))*2.56,.62])
    return ajuste(np.array([m[0],m[1],.135])+v,[m[0],m[1],.135],X,357,458,.10,.08,cam_[2])
def corps_(o): return np.concatenate([np.array([o['fist'+S] for S in 'LR']),np.array([o['pos'][k] for k in o['pos']]),[o['pos']['head']+np.array([0,0,.20])]])
def elargit(v,cam_,w,h):
    """vues du corps et de dessus : si un gant ou la tête frôle le bord, la focale se raccourcit juste ce qu'il faut (mêmes points et même marge que cadre.py)"""
    X=[]
    for t in np.arange(0,END+.001,.03): X.append(corps_(clip.pose(t)[1])); A_=ADV(t) if ADV else None; X+=[] if A_ is None else [corps_(A_)] if v=='corps' else [np.array([A_['fistL'],A_['fistR']])]
    X=np.concatenate(X); p,l,z=cam_
    while (lambda q:min(q[:,0].min(),q[:,1].min(),w-q[:,0].max(),h-q[:,1].max()))(proj((p,l,z),w,h,X))<.0475*h: z*=.99
    return p,l,z
if getattr(clip,'MAINS',0):   # les pieds ne bougent pas et tout se passe dans les mains : la petite vue de gauche montre un poing et son poignet en gros plan, sur le fond noir
    O_=[clip.pose(t)[1] for t in np.arange(0,END+.001,.03)]; X_=np.concatenate([np.array([o['fistL'],o['WL'],o['WL']*.55+o['EL']*.45]) for o in O_]); X_=np.concatenate([X_+[0,0,z] for z in(-.05,.05)]); m_=(X_.min(0)+X_.max(0))/2; a_=np.radians(clip.MAINS); V['pieds']=ajuste(m_+np.array([np.sin(a_),-np.cos(a_),.18])*2.4,m_,X_,357,458,.17,.10,260)
if c not in FIXE: V['dessus']=cadre_dessus()
RECALE=set()   # vues recalées sur ce geste, pour cadre.py
if not any(getattr(clip,k,0) for k in('CYCLE','LIBRE','HAUT','MAINS','SOL','CAM')) and c not in FIXE:
    q_=(V['corps'],V['dessus'],V['pieds']); V['corps']=elargit('corps',V['corps'],720,816); x_,y_=V['dessus'][0][:2]; V['dessus']=(V['dessus'][0],elargit('dessus',(V['dessus'][0],(x_,y_,0),V['dessus'][1]),357,458)[2]); V['pieds']=cadre_pieds(V['pieds'])
    RECALE={n for n,a_,b_ in zip(('corps','dessus','pieds'),q_,(V['corps'],V['dessus'],V['pieds'])) if repr(a_)!=repr(b_)}
def adverse(sc,adv):
    """l'adversaire : même corps, plus sombre, gants roses. Son short vient de la simulation de son geste."""
    import subprocess; from lookW import nacre; from lookA import FighterSim; n=dict(crochet_haut='hook').get(adv.nom,adv.nom); propre=getattr(clip,'ADVSIM',0)
    if propre:   # il fait un pas ou deux coups : son short est simulé sur son mouvement entier, dans le temps du geste
        n='adv_'+c; open(n+'.py','w').write(f'"""L’adversaire de {c}, dans le temps du geste (écrit par filmF.py), pour simuler son short."""\nimport {c} as m\nEND=m.END\ndef pose(t): return {{}},m.adv.brut(m.adv.temps(t),t)\n')
    if not os.path.exists(f'sim_{n}.pkl'): subprocess.run([sys.executable,'-W','ignore','sim.py',n],check=True)
    b=(.115,.085,.20); nu=(.012,.010,.034); g=(.62,.035,.30); M=dict(body=nacre('advC',b,.36,.45),eye=nacre('advO',b),boots=nacre('advB',nu,.25,.5),sole=nacre('advS',(.20,.17,.34),.4),shorts=nacre('advH',nu,.38,.5),gloveL=nacre('advG',g,.28,.5),gloveR=nacre('advD',g,.28,.5),cuff=nacre('advM',(.20,.17,.34),.3),strap=nacre('advT',nu,.3))
    avant=set(sc.objects); E=FighterSim(M,n); neufs=[q for q in sc.objects if q not in avant]; co=bpy.data.collections.get('mannequin')
    for q in neufs:
        if co and q.name not in co.objects: co.objects.link(q)
    X=np.eye(4); X[:3,:3]=Rz(180); X[:3,3]=adv.T; X=mathutils.Matrix(X.tolist()); gants=set(E.g.values())
    def place_(t):
        u=adv.temps(t); E.set(adv.brut(u,t),t if propre else u)
        for q in neufs: q.matrix_world=X@q.matrix_world if q in gants else X
    def cache(x):
        for q in neufs: q.hide_render=x
    place_.cache=cache; return place_
def orbite(i): a=np.radians(-38+360*i/len(TS)); return ((5.15*np.sin(a),-5.15*np.cos(a),1.32),(-.02,-.0,.905),84)
if __name__=='__main__':
    todo=[int(x) for x in sys.argv[2:]] or sorted(set(plan)); sc=reset(); cycles(sc,8,720,1280); F=buildW(sc,c,clip,'F'); sc.cycles.samples=int(os.environ.get('ECH',10))
    G2=adverse(sc,ADV) if ADV else None; OB=None
    if hasattr(clip,'objet'): from objets import objets; OB=objets(sc,clip)
    gd=bpy.data.materials.get('gantD'); installe(F,gd); A=activation2(clip,TS)
    if os.environ.get('REFAIRE')=='boucle':   # geste répété : seulement les images de la jonction
        todo=[i for i in sorted(set(plan)) if TS[i]<.09 or TS[i]>END-.09]; print('à refaire :',len(todo),flush=True)
    elif os.environ.get('REFAIRE')=='gant':   # seulement les images où la main de garde avance (motion.COUDE_MIN), chez l'un ou l'autre boxeur ; reprise possible
        import motion as M_; vu=D+'refait_gant.txt'; deja=set(open(vu).read().split()) if os.path.exists(vu) else set(); C_=M_.COUDE_MIN; todo=[]
        for i in sorted(set(plan)):
            q=[]
            for v_ in(C_,0.): M_.COUDE_MIN=v_; q.append([o[n+s] for o in [clip.pose(TS[i])[1]]+([ADV(TS[i])] if ADV else []) for n in('E','fist') for s in 'LR'])
            r_=getattr(clip,'REFAIT',(9,0)); r_[0]<=TS[i]<=r_[1] or max(np.linalg.norm(a-b) for a,b in zip(*q))>.003 or q.clear(); q and todo.append(i)   # REFAIT : intervalle où autre chose a changé (le bras adverse)
        M_.COUDE_MIN=C_; todo=[i for i in todo if str(i) not in deja]; print('à refaire :',len(todo),'sur',len(set(plan)),flush=True)
        if os.environ.get('COMPTE'): sys.exit()
    elif os.environ.get('REFAIRE'):   # REFAIRE=buste : recalcule seulement les images où cette zone est allumée (reprise possible)
        k=CAN.index(os.environ['REFAIRE']); vu=D+'refait_'+os.environ['REFAIRE']+'.txt'; deja=set(open(vu).read().split()) if os.path.exists(vu) else set()
        todo=[i for i in sorted(set(plan)) if A[i,k]>.03 and str(i) not in deja]; print('à refaire :',len(todo),flush=True)
    c1=cam(sc,(0,-5,1),(0,0,1),80); c2=cam(sc,V['pieds'][0],V['pieds'][1],V['pieds'][2]); c3=cam(sc,(0,0,1),(0,0,0),80); c3.location=V['dessus'][0]; c3.rotation_euler=(0,0,np.pi); c3.data.lens=V['dessus'][1]; last=None
    for i in todo:
        f=f'{D}{i:04d}.png'
        seule=os.environ.get('VUE') in('corps','pieds','dessus')   # VUE=corps, pieds ou dessus : recalcule cette vue sur les images déjà faites, garde les deux autres (reprise possible)
        if seule and (not os.path.exists(f) or os.path.exists(f+'.'+os.environ['VUE'])): continue
        if os.path.exists(f) and not sys.argv[2:] and not os.environ.get('REFAIRE') and not seule: continue
        t=TS[i]; t0=time.time()
        if t!=last: F.set(clip.pose(t)[1],t); G2 and G2(t); OB and OB(clip.pose(t)[1],t); last=t
        allumer(F,A[i]); p,l,z=V['corps'] or orbite(i); aim(c1,p,l); c1.data.lens=z; im=Image.open(f).convert('RGB') if seule else Image.new('RGB',(720,1280),DIV['F'])
        for q,(w,h),pos in((c1,(720,816),(0,0)),(c2,(357,458),(0,822)),(c3,(357,458),(363,822))):
            if seule and q is not dict(corps=c1,pieds=c2,dessus=c3)[os.environ['VUE']]: continue
            if G2: G2.cache(q is c2)   # vue des pieds : le boxeur seul
            sc.camera=q; sc.render.resolution_x=w; sc.render.resolution_y=h; g=f'/tmp/bF_{c}.png'; sc.render.filepath=g; bpy.ops.render.render(write_still=True); im.paste(Image.open(g).convert('RGB'),pos)
        im.save(f+'.tmp.png'); os.rename(f+'.tmp.png',f); seule and open(f+'.'+os.environ['VUE'],'w').close(); os.environ.get('REFAIRE','boucle')!='boucle' and open(vu,'a').write(f'{i}\n'); print(i,t,round(time.time()-t0,1),flush=True)
