from hook import *
ts=np.arange(0,END+1e-6,.01); O=[pose(t)[1] for t in ts]; F=np.array([o['fistL'] for o in O]); v=np.linalg.norm(np.gradient(F,.01,axis=0),axis=1)
P=[raw(t) for t in ts]; g=lambda n:np.gradient([p[n] for p in P],.01)
print('pics (s): pied',ts[np.argmax(g('lfa'))],'bassin',ts[np.argmax(g('pel'))],'thorax',ts[np.argmax(g('tho'))],'poing',ts[np.argmax(v)],'vmax',v.max().round(1))
for i in range(0,len(ts),5): print(f"{ts[i]:.2f} v={v[i]:.1f} poing {(F[i]*[-1,-1,1]).round(2)} coude {O[i]['elbL']:.0f} tete {(O[i]['head']*[-1,-1,1]).round(2)}")
h=np.array([o['head'] for o in O]); hr=np.array([o['fistR'] for o in O]); print('poing gauche-tete min',np.linalg.norm(F-h,axis=1).min().round(3),'gant-gant min',np.linalg.norm(F-hr,axis=1).min().round(3), ts[np.argmin(np.linalg.norm(F-hr,axis=1))],'latence jambe',max(max(o['overL'],o['overR']) for o in O))
