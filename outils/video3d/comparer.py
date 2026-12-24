from hook import *
ts=np.arange(0,END+1e-6,.01); R=[pose(t) for t in ts]; th=np.array([P['tho'] for P,_ in R]); F=np.array([o['fistL'] for _,o in R]); g=np.linalg.norm(F-F[0],axis=1); v=np.linalg.norm(np.gradient(F,.01,axis=0),axis=1)
i=int(round(IMP*100)); a=[k for k in range(i) if v[k]<1.0][-1]; b=[k for k in range(i,len(ts)) if g[k]<.05][0]
print('depart du bras -> impact',round(ts[i]-ts[a],2),'s | impact -> garde',round(ts[b]-ts[i],2),'s'); print('buste charge->impact',(th[i]-th[:i].min()).round(0),'charge->fin',(th.max()-th[:i].min()).round(0))
for n,t in(('charge',.38),('impact',IMP),('apres',.76)): P,o=pose(t); print(n,'coude',round(o['elbL']),'coude/epaule cm',round((o['EL'][2]-o['SL'][2])*100,1),'talon AR cm',round(P['rfh']*100,1),'talon AV cm',round(P['lfh']*100,1),'poids avant %',round(o['w']*100))
