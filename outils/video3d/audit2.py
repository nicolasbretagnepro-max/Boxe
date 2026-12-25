import sys,importlib; from motion import *
m=importlib.import_module(sys.argv[1]); ts=np.arange(0,m.END+1e-6,.01); R=[m.pose(t) for t in ts]; O=[o for _,o in R]
for s in 'LR':
    F=np.array([o['fist'+s] for o in O]); v=np.linalg.norm(np.gradient(F,.01,axis=0),axis=1); h=np.array([o['head'] for o in O])
    print(s,'vmax',v.max().round(1),'a',ts[v.argmax()].round(2),'| gant-tete min',np.linalg.norm(F-h,axis=1).min().round(3),'| coude max',max(o['elb'+s] for o in O).round(0),'min',min(o['elb'+s] for o in O).round(0),'| allonge',np.max(-F[:,1]).round(2),'a',ts[np.argmax(-F[:,1])].round(2))
h=np.array([o['head'] for o in O]); print('tete: avance',(-h[:,1]).round(3).min(),(-h[:,1]).max().round(3),'haut',h[:,2].min().round(3),h[:,2].max().round(3),'| jambe tendue',max(max(o['overL'],o['overR']) for o in O).round(3))
print('  t  talAR bassin thorax poids genAV genAR coudeL  poingL(droite,avant,haut) epaule-poing ')
for t in sorted({0,.24,.36,.42,.48,m.IMP,.6,.7,.8,m.END}):
    P,o=m.pose(t); S=getattr(m,"MAIN","L"); f=o["fist"+S]; print(f"{t:4.2f} {P['rfh']*100:5.1f} {P['pel']-40:+5.0f} {P['tho']-42:+5.0f} {o['w']*100:5.0f} {o['kneeL']:5.0f} {o['kneeR']:5.0f} {o["elb"+S]:5.0f}   ({-f[0]:+.2f},{-f[1]:+.2f},{f[2]:.2f}) tete ({-o['head'][0]:+.2f},{-o['head'][1]:+.2f},{o['head'][2]:.2f}) ep {o["S"+S][2]:.2f}")
