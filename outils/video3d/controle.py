from hook import *; from scipy.spatial import cKDTree
ts=np.arange(0,END+1e-6,.01); O=[pose(t)[1] for t in ts]
sol=[skin(o,'sole') for o in O]
print('semelle sous le sol, max cm', -100*min(s[:,2].min() for s in sol), '| avant-pied au-dessus du sol max cm', 100*max(min(s[:720][:,2].min(),9) for s in sol), 100*max(s[720:][:,2].min() for s in sol))
for S in 'LR': b=np.array([o['ball'+S] for o in O]); print('glissement avant-pied',S,np.ptp(b,axis=0).max()*100,'cm')
hv=[i for i in range(len(C['parts']['body']['v'])) if C['parts']['body']['w'][i,ix['head']]>.5]
for S in 'LR':
    gv,_=C['gl']['glove']; g=gv[::20].copy(); g[:,0]*=(-1 if S=='L' else 1); m=[]
    for o in O[::4]:
        c,G=o['G'+S]; w=g@G.T+c+G[:,2]*.045; h=skin(o,'body')[hv]; ctr=h.mean(0); d,i=cKDTree(h).query(w); ins=(np.linalg.norm(w-ctr,axis=1)<np.linalg.norm(h[i]-ctr,axis=1)); m.append((-d[ins].max() if ins.any() else d.min())*100)
    print('gant',S,'/ tete (cm, negatif = pénètre) :',np.round(min(m),1),np.round(m,1))
for n in('EL','fistL','head','knL','hipL'):
    p=np.array([o[n] for o in O]); a=np.linalg.norm(np.gradient(np.gradient(p,.01,axis=0),.01,axis=0),axis=1); print(n,'accélération max m/s2',a.max().round(0),'à',ts[a.argmax()].round(2))
