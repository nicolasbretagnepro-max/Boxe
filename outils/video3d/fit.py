"""Ajuste le bras avant pour que le poing suive l'arc voulu, vitesse maximale à l'impact."""
from hook import *; from scipy.optimize import least_squares; import hook,re
KT=[0,.25,.36,.44,.50,.56,.61,.65,.72,.80,.87,.94,1.08]
x0=np.array([(42,-58,46,86),(66,-55,40,96),(56,-50,48,90),(36,-38,60,72),(20,-20,74,46),(8,-5,84,20),(2,2,89,8),(0,5,92,4),(6,5,90,4),(14,0,86,8),(24,-14,76,24),(36,-36,58,60),(42,-58,46,86)],float)
# cibles du poing (droite, avant, haut), poids
TG={0:(-.13,.31,1.60),.25:(-.22,.35,1.59),.36:(-.26,.41,1.59),.44:(-.28,.47,1.585),.50:(-.245,.52,1.58),.56:(-.155,.555,1.575),.61:(-.03,.56,1.57),.65:(.12,.53,1.565),.69:(.19,.49,1.56),.74:(.24,.445,1.56),.80:(.245,.41,1.56),.87:(.17,.37,1.57),.94:(.05,.35,1.585),1.0:(-.05,.33,1.595),1.08:(-.13,.31,1.60)}
base={}
for t in TG:
    P,o=pose(t); base[t]=(o['D']['neck01'],o['D']['spine01'],o['SL'])
l1=np.linalg.norm(J('lowerarm01.L')-J('upperarm01.L')); l2=np.linalg.norm(J('wrist.L')-J('lowerarm01.L'))
def arm(t,a):
    Dt,S=base[t][1],base[t][2]; az,el,be,ro=a; z=np.array([0,0,1.]); lv,fv=Dt@[1,0,0],Dt@[0,-1.,0]
    uv=nz(.6*z+.4*(Dt@z)); lv=nz(lv-uv*(lv@uv)); fv=nz(fv-uv*(fv@uv)-lv*(fv@lv))
    u=np.cos(r(el))*(np.cos(r(az))*lv+np.sin(r(az))*fv)+np.sin(r(el))*uv; hz=nz(-np.sin(r(az))*lv+np.cos(r(az))*fv); up=nz(uv-u*(uv@u))
    q=np.cos(r(ro))*hz+np.sin(r(ro))*up; E=S+u*l1; f=-np.cos(r(be))*u+np.sin(r(be))*q; return E,E+f*(l2+.12)
EH={.44:-.17,.50:-.09,.56:-.03,.61:0,.65:.012,.72:.012,.80:-.01}; AB={.61:34,.65:23,.69:18}; BE={.50:76,.56:84,.61:88,.65:91,.72:90}
def f(x):
    X=x.reshape(-1,4); pc=PchipInterpolator(KT,X); e=[]
    for t,g in TG.items():
        E,F=arm(t,pc(t)); d=(F*[-1,-1,1]-g); e+=list(d*[30,14,30])
        if t in AB: v=F-E; e.append((np.degrees(np.arctan2(-v[1],-v[0]))-AB[t])/2.5)
        if t in EH: e.append((E[2]-base[t][2][2]-EH[t])*25)
    for t,b in BE.items(): e.append((pc(t)[2]-b)/7)
    e+=list(((X-x0)/[40,40,40,60]).ravel()); d2=np.diff(X,axis=0)/np.diff(KT)[:,None]; e+=list((np.diff(d2,axis=0)/2500).ravel()); return e
R=least_squares(f,x0.ravel(),max_nfev=60); X=R.x.reshape(-1,4); X[-1]=X[0]
txt=' lfk=k({'+','.join(f'{t}:({a[0]:.1f},{a[1]:.1f},{a[2]:.1f},{a[3]:.1f})' for t,a in zip(KT,X))+f',END:({X[0][0]:.1f},{X[0][1]:.1f},{X[0][2]:.1f},{X[0][3]:.1f})}}),\n'
s=open('hook.py').read(); a=s.index(' lfk=k('); b=s.index(' lb=k('); open('hook.py','w').write(s[:a]+txt+s[b:]); print(R.cost, txt)
