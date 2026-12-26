"""Contrôle complet d'un geste : python verif3d.py <geste>. Écrit OK ou ALERTE pour chaque règle."""
import sys,importlib; from motion import *; from scipy.spatial import cKDTree
c=sys.argv[1]; m=importlib.import_module(c); ts=np.round(np.arange(0,m.END+1e-6,.01),3); R=[m.pose(t) for t in ts]; O=[o for _,o in R]; bad=0
def r(nom,val,ok):
    global bad; bad+=not ok; print(f"{'OK    ' if ok else 'ALERTE'} {nom} : {val}")
A=lambda n:np.array([o[n] for o in O]); at=lambda t:int(round(t*100))
sol=[skin(o,'sole') for o in O]; r('semelle sous le sol (cm)',round(-100*min(s[:,2].min() for s in sol),2),min(s[:,2].min() for s in sol)>-.006)
fl=np.array([[s[:720,2].min(),s[720:,2].min()] for s in sol])*100; r('un pied toujours posé (cm)',fl.min(1).max().round(2),fl.min(1).max()<.7)
for i,S in enumerate('LR'):
    b=A('ball'+S); v=np.linalg.norm(np.gradient(b[:,:2],.01,axis=0),axis=1); z=np.array([P.get(S.lower()+'fz',0) for P,_ in R]); r(f'pied {S} : glisse hors des pas (cm/s)',(v[z<1e-4]*100).max().round(1),(v[z<1e-4]).max()<.12)
r('jambe trop tendue (cm)',(max(max(o['overL'],o['overR']) for o in O)*100).round(1),max(max(o['overL'],o['overR']) for o in O)<-.01)
if getattr(m,'BOUCLE',True): r('retour à la position de départ (cm)',round(100*max(np.linalg.norm(O[0][n]-O[-1][n]) for n in('fistL','fistR','head','ballL','ballR')),1),max(np.linalg.norm(O[0][n]-O[-1][n]) for n in('fistL','fistR','head','ballL','ballR'))<.012)
bL,bR=A('ballL'),A('ballR'); d0=np.linalg.norm(bL[0]-bR[0]); dd=np.linalg.norm(bL-bR,axis=1)*100; pas_=100*getattr(m,'PAS',0)+3
r('écart des pieds, mini (cm, garde %.0f)'%(d0*100),dd.min().round(1),dd.min()>d0*100-pas_); r('écart des pieds, fin (cm)',dd[-1].round(1),abs(dd[-1]-d0*100)<1.2)
al=np.radians([p.get('A',0) for p,_ in R]); la=(bL-bR)[:,0]*np.cos(al)-(bL-bR)[:,1]*np.sin(al); r('pieds jamais croisés : écart latéral mini (cm)',(la.min()*100).round(1),la.min()>.12)
B=C['parts']['body']; hv=np.where(B['w'][:,ix['head']]>.5)[0]; tv=np.where(sum(B['w'][:,ix[n]] for n in('spine01','spine02','spine03','spine04','spine05'))>.6)[0]
gv,_=C['gl']['glove']
Bf=np.array([[q[0],q[1],q[2]] for q in B['f']]+[[q[0],q[2],q[3]] for q in B['f'] if len(q)>3])
def dedans(q,V):
    # nombre d'enroulement : la surface vue depuis le point couvre 4 pi s'il est à l'intérieur, 0 sinon
    T_=V[Bf].astype(np.float32); out=[]
    for p in np.asarray(q,np.float32):
        X=T_-p; a,b,c_=X[:,0],X[:,1],X[:,2]; la,lb,lc=np.sqrt(np.einsum('nki,nki->nk',X,X)).T
        n=a[:,0]*(b[:,1]*c_[:,2]-b[:,2]*c_[:,1])+a[:,1]*(b[:,2]*c_[:,0]-b[:,0]*c_[:,2])+a[:,2]*(b[:,0]*c_[:,1]-b[:,1]*c_[:,0])
        dn=la*lb*lc+np.einsum('ni,ni->n',a,b)*lc+np.einsum('ni,ni->n',b,c_)*la+np.einsum('ni,ni->n',c_,a)*lb; out.append(abs(2*np.arctan2(n,dn).sum(dtype=np.float64)/(4*np.pi))>.5)
    return np.array(out,bool)
def pen(S,vs):
    g=gv[::15].copy(); g[:,0]*=(-1 if S=='L' else 1); w_=[]
    for o in O[::4]:
        c_,G=o['G'+S]; w=g@G.T+c_+G[:,2]*.045; V=skin(o,'body'); d,_=cKDTree(V[vs]).query(w); pr=np.argsort(d)[:12]; pr=pr[d[pr]<.03]; z=d.copy()   # les 12 points du gant les plus proches de la peau
        if len(pr): z[pr]=np.where(dedans(w[pr],V),-d[pr],d[pr])
        w_.append(z.min()*100)
    return np.min(w_)
if '--test' in sys.argv:
    V=skin(O[0],'body'); h=V[hv]; ct=h.mean(0); q=np.array([ct,ct+[0,0,.02],ct+[.4,0,0],ct+[0,-.3,0],ct+[0,0,.3],O[0]['pos']['spine03'],O[0]['pos']['spine03']+[0,.4,0],[0,0,3.]]); print('test dedans (attendu oui oui non non non oui non non) :',dedans(q,V)); sys.exit()
for S in 'LR': p=pen(S,hv); r(f'gant {S} contre la tête (cm, négatif = enfoncé)',p.round(1),p>-1.8)
d=np.linalg.norm(A('fistL')-A('fistR'),axis=1); r('écart entre les gants (cm)',(d.min()*100).round(1),d.min()>.14)
hd=-A('head')[:,1]; kn=-A('knL')[:,1]; r('tête en arrière du genou avant (cm)',((kn-hd).min()*100).round(1),(kn-hd).min()>0)
for n,l in(('fistL',420),('fistR',420),('head',45),('hipL',45),('knL',90),('knR',90)):
    p=A(n); a=np.linalg.norm(np.gradient(np.gradient(p,.01,axis=0),.01,axis=0),axis=1)[2:-2]; r(f'à-coup {n} (m/s²)',f"{a.max():.0f} à {ts[2+a.argmax()]:.2f} s",a.max()<l)
hz=A('head')[:,2]; r('la tête reste à la même hauteur (cm)',(np.ptp(hz)*100).round(1),np.ptp(hz)<getattr(m,'DESCENTE',.06))
for i_,(t0,imp,S,*ty) in enumerate(m.COUPS):
    PP=(ty[1] if len(ty)>1 else getattr(m,'PIEDP','r'))+'fh'; ty=ty[0] if ty else 'D'; corps_='B' in ty; ty=ty[0]
    court=i_ in getattr(m,'COURT',[])
    dx_=((O[at(imp)]['ballL']+O[at(imp)]['ballR'])-(O[0]['ballL']+O[0]['ballR']))[0]/2   # pas de côté : l'adversaire imaginaire est toujours en face
    o=O[at(imp)]; P=R[at(imp)][0]; X='R' if S=='L' else 'L'; F=A('fist'+S); v=np.linalg.norm(np.gradient(F,.01,axis=0),axis=1); tag=f"coup {S} à {imp}"
    z=o['fist'+S][2]; e_=o['elb'+S]
    if ty=='D': r(tag+' : bras tendu (°)',round(e_),(100<=e_<=150) if court else 162<=e_<=175); r(tag+' : poing sur la ligne du milieu (cm)',((o['fist'+S][0]-dx_)*100).round(1),abs(o['fist'+S][0]-dx_)<.10)
    else:
        r(tag+' : coude plié (°)',round(e_),(64 if ty=='U' else 70)<=e_<=112); f_=o['W'+S]-o['E'+S]; f_=f_/np.linalg.norm(f_); inc=np.degrees(np.arcsin(f_[2]))
        if ty=='C': r(tag+' : avant-bras à plat (°)',round(inc),abs(inc)<(28 if corps_ else 14)); r(tag+' : coude sous le poing (cm)',((z-o['E'+S][2])*100).round(1),-6<(z-o['E'+S][2])*100<(24 if corps_ else 11))
        else: r(tag+' : avant-bras vertical (°)',round(inc),inc>(32 if corps_ else 50))   # au corps, l'avant-bras monte en biais (Boxing Canada, § 3.10)
    AD=getattr(m,'adv',None)
    if AD and m.COUPS:   # avec un adversaire : le poing touche sa cible (centre du gant au crâne 15 cm, au flanc 23,5 cm), sans traverser un gant
        from duo import tete,degagement; a_=AD(imp); f_=O[at(imp)]['fist'+S]
        if corps_: q_=np.linalg.norm((f_-a_['pos']['spine02'])[:2])*100; r(tag+' : du poing à son flanc (cm)',round(float(q_),1),20<q_<26.5)
        else: q_=np.linalg.norm((f_-tete(a_))[:2])*100; r(tag+' : du poing à son visage (cm)',round(float(q_),1),11<q_<18)
        g_=[degagement(AD(t_),m.pose(t_)[1]) for t_ in np.arange(imp-.12,imp+.061,.02)]; q_=min(min(v['gantG'],v['gantD']) for v in g_); r(tag+' : passe entre ses gants (cm, négatif = contact)',round(float(q_),1),q_>-1)
    if ty!='D':
        if not(AD and m.COUPS): r(tag+' : poing face à la cible (cm)',((o['fist'+S][0]-dx_)*100).round(1),abs(o['fist'+S][0]-dx_)<(.14 if corps_ else .075))
        lar=np.abs(np.array([(Rz(-R[k_][0].get('A',0))@(O[k_]['W'+S]-O[k_]['head']))[0] for k_ in range(at(t0),at(imp)+1)])).max(); r(tag+' : détour du poignet sur le côté (cm)',(lar*100).round(1),lar<.33)
    if ty!='U': r(tag+' : hauteur du poing (m)',z.round(2),(1.00<z<1.26) if corps_ else 1.50<z<1.64)
    else: r(tag+' : hauteur du poing (m)',z.round(2),(1.02<z<1.24) if corps_ else 1.44<z<1.66)
    F=A('fist'+S); v=np.linalg.norm(np.gradient(F,.01,axis=0),axis=1)
    if ty=='D' and corps_: r(tag+" : bras à l'horizontale, épaule-poing (cm)",((o['S'+S][2]-z)*100).round(1),abs(o['S'+S][2]-z)<.10)
    if ty=='U': r(tag+' : montée du poing (cm)',((z-F[at(t0):at(imp)+1,2].min())*100).round(1),z-F[at(t0):at(imp)+1,2].min()>(.13 if corps_ else .18))
    g=np.linalg.norm(o['fist'+X]-o['head']); r(tag+' : autre gant à la joue (cm)',(g*100).round(1),g<.24)
    if ty!='D': e=0
    w=F[at(t0):at(imp)+1]; q=w-w[0]; u=q[-1]/np.linalg.norm(q[-1]); e=np.linalg.norm(q-np.outer(q@u,u),axis=1).max(); 
    if ty=='D': r(tag+' : écart à la ligne droite (cm)',(e*100).round(1),e<(.07 if corps_ else .05)); r(tag+' : recul avant de partir (cm)',((q@u).min()*-100).round(1),(q@u).min()>-.03)
   
    pk=lambda k:ts[at(t0)+np.abs(np.gradient([p[k] for p,_ in R],.01))[at(t0):at(imp)+1].argmax()]; pp=ts[at(t0)+v[at(t0):at(imp)+1].argmax()]; r(tag+' : ordre talon, bassin, buste, poing (s)',(pk(PP),pk('pel'),pk('tho'),pp),pk(PP)<=pk('pel')+.03 and pk('pel')<=pk('tho')+.02 and pk('tho')<=pp+.05)
    print('       ',tag,'talon arrière',round(P['rfh']*100,1),'cm, poids avant',round(o['w']*100),'%, vitesse max',v[at(t0):at(imp)+1].max().round(1),'m/s')
if getattr(m,'adv',None):
    from duo import degagement
    g_=[(degagement(m.adv(t_),o_) if 0 else degagement(o_,m.adv(t_)),t_) for t_,o_ in zip(ts[::2],O[::2])]; k_=min(g_,key=lambda q:q[0]['tete']); r('son coup passe à côté de la tête (cm, instant)',(round(float(k_[0]['tete']),1),float(k_[1])),k_[0]['tete']>1)
    # une esquive n'a de sens que si le coup arrivait : on remet le boxeur en garde, à sa place de départ puis là où ses pieds l'ont porté
    from duo import place; o0_=O[0]; dp=lambda o_:((o_['ballL']+o_['ballR'])-(o0_['ballL']+o0_['ballR']))/2
    s_=min((degagement(place(o0_,0,q_),m.adv(t_))['tete'],t_) for t_,o_ in zip(ts[::2],O[::2]) for q_ in((0,0,0),(*dp(o_)[:2],0.)))
    if __import__('re').search('squive|etrait|oul|assage|blique',m.__doc__ or ''): r('sans la défense, son coup aurait touché (cm, instant)',(round(float(s_[0]),1),float(s_[1])),s_[0]<3)
    # sans ADVSIM, son short vient du geste d'origine : si ses hanches ou ses jambes s'en écartent (un pas en plus), le short reste en arrière
    if not getattr(m,'ADVSIM',0):
        import importlib; n_=dict(crochet_haut='hook').get(m.adv.nom,m.adv.nom); g0=importlib.import_module(n_); J_=[q for q in O[0]['pos'] if 'pelvis' in q or 'leg' in q]; e_=[]
        for t_ in ts[::4]:
            u_=m.adv.temps(t_); a_=m.adv.brut(u_,t_)['pos']; b_=g0.pose(min(u_,g0.END))[1]['pos']; e_.append((max(np.linalg.norm(a_[q]-b_[q]) for q in J_)*100,float(t_)))
        e_=max(e_); r('le short de l’adversaire suit ses hanches (cm, instant), sinon ADVSIM=1',(round(e_[0],1),round(e_[1],2)),e_[0]<6)
    if getattr(m,'EPAULE',0):   # touche épaule : son gant glisse sur l'épaule gauche, sans s'enfoncer
        from motion import skin; g=[(np.linalg.norm(skin(o_,'body')-m.adv(t_)['fistR'],axis=1).min()*100-7.5,t_) for t_,o_ in zip(ts,O) if abs(t_-getattr(m,'T_EPAULE',m.IMP))<.09]; e_=min(g); r('son gant touche mon épaule (cm)',(round(float(e_[0]),1),round(float(e_[1]),2)),-1.5<e_[0]<1); r('durée de la glissade sur mon épaule (s)',round(sum(x<1.8 for x,_ in g)*.01,2),sum(x<1.8 for x,_ in g)>=5)
    ct=getattr(m,'CONTACT',None); k_=min(g_,key=lambda q:min(q[0]['gantG'],q[0]['gantD'])); q_=float(min(k_[0]['gantG'],k_[0]['gantD'])); r('son bras contre mes gants (cm, négatif = contact'+(' voulu' if ct else '')+')',(round(q_,1),float(k_[1])),(-3<q_<2) if ct else q_>-1)
if getattr(m,'TOUCHE',None):   # parade : mon gant touche vraiment le sien, du début à la fin de la tape
    a_,b_,t0_,t1_=m.TOUCHE; g=[np.linalg.norm(o_['fist'+a_]-m.adv(t_)['fist'+b_])*100 for t_,o_ in zip(ts,O) if t0_-1e-6<=t_<=t1_+1e-6]; r('mon gant touche le sien (cm entre les centres, 14 = contact)',(round(min(g),1),round(max(g),1)),12.5<min(g) and max(g)<15.5)
if getattr(m,'COUDE',None):   # blocage du corps : son gant s'arrête sur mon coude ou mon avant-bras (12 cm entre le centre du gant et l'axe du bras = contact), jamais dans les côtes
    from duo import seg; a_,b_,t0_,t1_=m.COUDE; I_=[(t_,o_) for t_,o_ in zip(ts,O) if t0_-.06<=t_<=t1_+1e-6]; g=[seg(m.adv(t_)['fist'+b_],o_['E'+a_],o_['W'+a_])*100 for t_,o_ in I_ if t_>=t0_-1e-6]; r('son gant sur mon coude (cm, 12 = contact)',(round(min(g),1),round(max(g),1)),10.8<min(g) and max(g)<13.5)
    W_=B['w']; tr=np.where(sum(W_[:,i] for i,n in enumerate(names) if n.startswith(('spine','pelvis','breast')))>.6)[0]; p_=min(np.linalg.norm(skin(o_,'body')[tr]-m.adv(t_)['fist'+b_],axis=1).min() for t_,o_ in I_[::2])*100; r('son gant ne touche pas les côtes (cm)',round(float(p_),1),p_>7.5)
print(c,'->',bad,'alerte(s)')
