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
def pen(S,vs):
    g=gv[::15].copy(); g[:,0]*=(-1 if S=='L' else 1); w_=[]
    for o in O[::3]:
        c_,G=o['G'+S]; w=g@G.T+c_+G[:,2]*.045; h=skin(o,'body')[vs]; ctr=h.mean(0); d,i=cKDTree(h).query(w); ins=np.linalg.norm(w-ctr,axis=1)<np.linalg.norm(h[i]-ctr,axis=1); w_.append((-d[ins].max() if ins.any() else d.min())*100)
    return np.min(w_)
for S in 'LR': p=pen(S,hv); r(f'gant {S} contre la tête (cm, négatif = enfoncé)',p.round(1),p>-1.8)
d=np.linalg.norm(A('fistL')-A('fistR'),axis=1); r('écart entre les gants (cm)',(d.min()*100).round(1),d.min()>.14)
hd=-A('head')[:,1]; kn=-A('knL')[:,1]; r('tête en arrière du genou avant (cm)',((kn-hd).min()*100).round(1),(kn-hd).min()>0)
for n,l in(('fistL',420),('fistR',420),('head',45),('hipL',45),('knL',90),('knR',90)):
    p=A(n); a=np.linalg.norm(np.gradient(np.gradient(p,.01,axis=0),.01,axis=0),axis=1)[2:-2]; r(f'à-coup {n} (m/s²)',f"{a.max():.0f} à {ts[2+a.argmax()]:.2f} s",a.max()<l)
hz=A('head')[:,2]; r('la tête reste à la même hauteur (cm)',(np.ptp(hz)*100).round(1),np.ptp(hz)<.06)
for i_,(t0,imp,S) in enumerate(m.COUPS):
    PP=getattr(m,'PIEDP','r')+'fh'; court=i_ in getattr(m,'COURT',[])
    o=O[at(imp)]; P=R[at(imp)][0]; X='R' if S=='L' else 'L'; F=A('fist'+S); v=np.linalg.norm(np.gradient(F,.01,axis=0),axis=1); tag=f"coup {S} à {imp}"
    r(tag+' : bras tendu (°)',round(o['elb'+S]),(100<=o['elb'+S]<=150) if court else 162<=o['elb'+S]<=175); r(tag+' : poing à hauteur de menton (m)',o['fist'+S][2].round(2),1.50<o['fist'+S][2]<1.64); r(tag+' : poing sur la ligne du milieu (cm)',(o['fist'+S][0]*100).round(1),abs(o['fist'+S][0])<.10)
    g=np.linalg.norm(o['fist'+X]-o['head']); r(tag+' : autre gant à la joue (cm)',(g*100).round(1),g<.24)
    w=F[at(t0):at(imp)+1]; q=w-w[0]; u=q[-1]/np.linalg.norm(q[-1]); e=np.linalg.norm(q-np.outer(q@u,u),axis=1).max(); r(tag+' : écart à la ligne droite (cm)',(e*100).round(1),e<.05); r(tag+' : recul avant de partir (cm)',((q@u).min()*-100).round(1),(q@u).min()>-.03)
    pk=lambda k:ts[at(t0)+np.abs(np.gradient([p[k] for p,_ in R],.01))[at(t0):at(imp)+1].argmax()]; pp=ts[at(t0)+v[at(t0):at(imp)+1].argmax()]; r(tag+' : ordre talon, bassin, buste, poing (s)',(pk(PP),pk('pel'),pk('tho'),pp),pk(PP)<=pk('pel')+.03 and pk('pel')<=pk('tho')+.02 and pk('tho')<=pp+.05)
    print('       ',tag,'talon arrière',round(P['rfh']*100,1),'cm, poids avant',round(o['w']*100),'%, vitesse max',v[at(t0):at(imp)+1].max().round(1),'m/s')
print(c,'->',bad,'alerte(s)')
