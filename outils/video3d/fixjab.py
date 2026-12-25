import re,numpy as np
s=open('jab.py').read()
s=re.sub(r'G=\(.*?\)',"G=(.157,.296,-.174)",s,1)
def build(X):
    A=np.array([.157,.296,-.174]); B=np.array([.020,X,-.092]); f=lambda u:tuple((A+(B-A)*u).round(4))
    # part de la course accomplie : accélération jusqu'à l'impact, retour par la même ligne
    pr=[(.36,.10),(.42,.34),(.48,.68),(.53,.95),(.55,1),(.59,.995),(.66,.72),(.74,.34),(.81,.08)]
    return ' lw=k({0:G,.30:G,'+','.join(f'{t}:{f(u)}' for t,u in pr)+',.88:G,END:G}),\n'
import sys,importlib
def put(X):
    a=s.index(' lw=k('); b=s.index(' # coude :'); open('jab.py','w').write(s[:a]+build(X)+s[b:])
lo,hi=.55,1.0
for _ in range(14):
    X=(lo+hi)/2; put(X); sys.modules.pop('jab',None); importlib.invalidate_caches(); ns={}; exec(open('jab.py').read(),ns); e=ns['pose'](.55)[1]['elbL']
    e=180-(180-e); lo,hi=(X,hi) if e<168 else (lo,X)
print('allonge poignet',round(X,3),'coude',round(e,1))
