"""Futuriste pour n'importe quel geste : chaque côté du corps peut s'allumer, coup par coup."""
from lookW import *
CAN=['piedL','piedR','cuisseL','cuisseR','centre','buste','epauleL','epauleR','brasL','brasR','ventre','cou']   # ventre : la paroi avant seulement, du pubis aux côtes (centre = tout le bassin, fesses comprises)
def canal(n):
    S=n[-1] if n.endswith(('.L','.R')) else ''
    if n.startswith(('foot','toe','lowerleg')): return 'pied'+S
    if n.startswith('upperleg'): return 'cuisse'+S
    if n.startswith(('pelvis','root','spine05','spine04')): return 'centre'
    if n.startswith(('spine03','spine02','spine01','breast')): return 'buste'
    if n.startswith('neck'): return 'cou'
    if n.startswith(('clavicle','shoulder01')): return 'epaule'+S
    if n.startswith(('upperarm','lowerarm','wrist')): return 'bras'+S
def poids(part):
    q=C['parts'][part]; g=np.zeros((len(q['v']),len(CAN)))
    for i,n in enumerate(names):
        c=canal(n)
        if c: g[:,CAN.index(c)]+=q['w'][:,i]
    if part=='body':   # le short reste noir : le bord du vert y était déchiqueté
        v=q['v']; e=lambda x,a,b:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1)); tr=g[:,CAN.index('centre')]+g[:,CAN.index('buste')]+g[:,CAN.index('cuisseL')]+g[:,CAN.index('cuisseR')]
        g[:,CAN.index('ventre')]=np.clip(tr,0,1)*e(v[:,2],J('spine05')[2]-.02,J('spine05')[2]+.05)*e(-v[:,2],-J('spine02')[2]-.08,-J('spine02')[2]+.01)*e(-v[:,1],-.005,.05)
    return g
def activation2(clip,ts):
    """Vague pied -> bassin -> buste -> bras, calculée d'après la course réelle de chaque zone. COUPS=[(départ, impact, main[, type[, pied pousseur]])]"""
    tt=np.arange(0,clip.END+.001,.01); P=[clip.raw(t) for t in tt]; O=[clip.pose(t)[1] for t in tt]; A=np.zeros((len(tt),len(CAN))); PO=getattr(clip,'POUSSE',[])
    der=lambda k:np.abs(np.gradient([p.get(k,0) for p in P],.01)); r=lambda z,s=.010:1/(1+np.exp(-z/s))
    def met(c,x): k=CAN.index(c); A[:,k]=np.maximum(A[:,k],x)
    for q_ in clip.COUPS:
        t0,imp,S=q_[:3]; ty=(q_[3] if len(q_)>3 else 'D')[0]; pp=q_[4] if len(q_)>4 else getattr(clip,'PIEDP','r')
        i0,i1=int(round(t0*100)),int(round(imp*100))+1
        def fen(x,a,b):   # allumé entre a et b de la course réellement parcourue par cette zone
            q=np.cumsum(x[i0:i1]); q=q/max(q[-1],1e-9); u,w=tt[i0+np.searchsorted(q,a)],tt[min(i0+np.searchsorted(q,b),i1,len(tt)-1)]
            return r(tt-u)*r(w-tt)
        pied=fen(der(pp+'fh')/.6+der(pp+'fa')/150,.10,.55); bas=fen(der('pel'),.25,.72); bu=fen(der('tho'),.38,.88)
        if ty=='D': br=fen(np.clip(np.gradient([o['elb'+S] for o in O],.01),0,None),.12,2.)   # direct : quand le coude se déplie, pas quand le corps l'emporte
        else: br=fen(der('tho'),.55,2.)   # crochet, uppercut : le bras reste plié, c'est le buste qui le lance
        z=tt>imp+.035; br[(tt>=imp-.02)&~z]=1; br[z]=np.exp(-((tt[z]-imp-.035)/.05)**2)
        L_=pp.upper(); met('pied'+L_,pied); met('cuisse'+L_,np.maximum(pied,bas*.9)); met('centre',bas); met('buste',bu); met('epaule'+S,np.maximum(bu,br)); met('bras'+S,br)
    for a,b,S in PO:      # déplacements : la jambe qui pousse, pendant qu'elle pousse
        if clip.COUPS and any(a<q_[1]+.05 and b>q_[0]-.05 for q_ in clip.COUPS): continue   # déjà montré par le coup
        x=r(tt-a-.02,.015)*r(b-tt,.020); met('pied'+S,x); met('cuisse'+S,x)
    if not getattr(clip,'CYCLE',0):   # défenses et exercices : zones données, avec leur moment. Deux moments presque collés (moins de 0,12 s) n'en font qu'un : sinon la zone clignote
        W_={}
        for a,b,Z in getattr(clip,'VERT',[]): [W_.setdefault(c_,[]).append([a,b]) for c_ in Z]
        for c_,I in W_.items():
            J=[]
            for a,b in sorted(I):
                if J and a<=J[-1][1]+.12: J[-1][1]=max(J[-1][1],b)
                else: J.append([a,b])
            for a,b in J: met(c_,r(tt-a-.02,.015)*r(b-tt,.020))
    if getattr(clip,'CYCLE',0):   # geste répété : une zone allumée à la fin d'un tour et au début du suivant ne s'éteint pas entre les deux
        N=clip.CYCLE; V_={}
        for a,b,Z in getattr(clip,'VERT',[]): [V_.setdefault(c_,[]).append([a,b]) for c_ in Z]
        for c_,I in V_.items():
            I=sorted(I); J=[I[0]]
            for a,b in I[1:]:
                if a<=J[-1][1]+.04: J[-1][1]=max(J[-1][1],b)
                else: J.append([a,b])
            if J[0][0]<=.04 and J[-1][1]>=N-.04:
                if len(J)==1: met(c_,1.); continue
                J[-1][1]=N+J.pop(0)[1]
            for a,b in J:
                for q in(-N,0,N): met(c_,r(tt+q-a-.02,.015)*r(b-tt-q,.020))
    return np.stack([np.interp(ts,tt,A[:,k]) for k in range(len(CAN))],1)
def short_net(g,v):
    """sur le short, le bassin s'arrête à une ligne horizontale adoucie, sous l'entrejambe : sinon la zone verte dessine un slip"""
    k,l,r=[CAN.index(c) for c in('centre','cuisseL','cuisseR')]; T=g[:,k]+g[:,l]+g[:,r]; m=np.abs(v[:,0])<.012; bas=v[m&(g[:,k]>.05)][:,2].min() if m.any() else v[:,2].mean()
    u=np.clip((v[:,2]-(bas-.035))/.10,0,1); u=u*u*(3-2*u); q=np.clip(v[:,0]/.03+.5,0,1); g=g.copy(); g[:,k]=T*u; g[:,l]=T*(1-u)*q; g[:,r]=T*(1-u)*(1-q); return g
def installe(F,gm2):
    F.gw={p:poids(p) for p in('body','boots','sole')}; from scipy.spatial import cKDTree
    rest=subdiv_rest(C['parts']['shorts']['v'],C['parts']['shorts']['f'],0,0); _,i=cKDTree(C['parts']['shorts']['v']).query(rest,k=3); F.gw['short']=short_net(poids('shorts')[i].mean(1),rest); F.g2=gm2
def allumer(F,a):
    for p,g in F.gw.items():
        ob=F.sh if p=='short' else F.o[p]; x=np.clip(g@a,0,1); ob.data.color_attributes['act'].data.foreach_set('color',np.c_[x,x,x,x*0+1].astype(np.float32).ravel())
    for m,c in((F.cm,'brasL'),(F.g2,'brasR')):
        x=float(np.clip((a[CAN.index(c)]-.22)/.48,0,1)); x=x*x*(3-2*x); n=m.node_tree.nodes['Principled BSDF']; n.inputs['Emission Color'].default_value=(*F.gl,1); n.inputs['Emission Strength'].default_value=x*F.es; n.inputs['Base Color'].default_value=(*(np.array(F.gb)*(1-x)+np.array(F.gl)*x),1)
