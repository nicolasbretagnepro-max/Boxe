import numpy as np
s=open('direct.py').read(); A=np.array([-.143,.118,-.125])
def put(X):
    B=np.array([-.085,X,-.060]); f=lambda u:tuple(float(z) for z in (A+(B-A)*u).round(4))
    pr=[(.42,.05),(.48,.26),(.54,.64),(.58,.93),(.60,1),(.64,.995),(.72,.72),(.80,.36),(.88,.10)]
    a=s.index(' rw=k('); b=s.index(' re=k('); q=s[:a]+' rw=k({0:G,.35:G,'+','.join(f'{t}:{f(u)}' for t,u in pr)+',.96:G,END:G}),\n'+s[b:]; open('direct.py','w').write(q); return q
lo,hi=.45,1.0
for _ in range(14):
    X=(lo+hi)/2; ns={}; exec(put(X),ns); e=ns['pose'](.60)[1]['elbR']; lo,hi=(X,hi) if e<168 else (lo,X)
print('allonge',round(X,3),'coude',round(e,1))
