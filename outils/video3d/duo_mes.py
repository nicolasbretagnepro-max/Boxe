import sys,importlib,numpy as np
from duo import *
L=sys.argv[1:]; pas=.06
for c in L:
    m=importlib.import_module(c); h0=tete(m.pose(0)[1]); print('==',c,'T',m.adv.T.round(2)); mi={}
    for t in np.arange(0,m.END+.01,.02):
        o=m.pose(t)[1]; A=m.adv(t); h=tete(o); d=(h-h0)*100; g=degagement(o,A)
        for k,v in g.items(): mi[k]=min(mi.get(k,(99,0)),(round(v,1),round(t,2)))
        if abs(t-m.IMP)<.011 or abs(t-m.IMP+.12)<.011: print(f' t={t:.2f} tête g/d {d[0]:+.0f} av {-d[1]:+.0f} h {d[2]:+.0f} | x(cm) tête {h[0]*100:.0f} gantG {o["fistL"][0]*100:.0f} gantD {o["fistR"][0]*100:.0f} | poing adv G {(A["fistL"]*100).round()} D {(A["fistR"]*100).round()} | y tête {h[1]*100:.0f} z {h[2]*100:.0f} | poids {o["w"]*100:.0f}',{k:round(v,1) for k,v in g.items()})
    print(' espace mini',mi)
    if m.COUPS:   # la riposte : touche-t-elle, et passe-t-elle entre ses gants ?
        for q in m.COUPS:
            r_={t_:degagement(m.adv(t_),m.pose(t_)[1]) for t_ in(q[1]-.10,q[1]-.05,q[1],q[1]+.05)}; o,A=m.pose(q[1])[1],m.adv(q[1]); print('  riposte',q[2],round(q[1],2),'poing',(o['fist'+q[2]]*100).round(),'sa tête',(tete(A)*100).round(),'| de ma main à (tête, gants) :',{round(k,2):{a:round(float(b),1) for a,b in v.items()} for k,v in r_.items()})

