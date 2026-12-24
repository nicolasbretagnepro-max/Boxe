"""Touche épaule (shoulder roll), contre son direct : le buste tourne vers la droite, l'épaule gauche monte au menton, son poing glisse dessus. Les pieds ne bougent pas."""
from duo import *
IMP=.74; END=1.50; MAIN='L'; COUPS=[]; EPAULE=1; DEF=1; COTE='droite'; AZ=80
a,b,c,d=.38,.68,.88,1.24; q=lambda x,y,p=.55:tenue(x,y,a,b,c,d,END,part=p); GD=np.array(jab.T['rw'](0),float)
T=defense(END,tho=q(42,67),pel=q(40,53),w=q(.5,.40),pz=q(.985,.955),plf=q(5,3),tlf=q(8,3),tll=q(0,-3),lce=q(7,27),lcp=q(12,20),hpitch=q(19,25),hyaw=q(8,8),
 rfh=q(.045,.022),lfh=q(.004,.014),lw=q(tuple(G),(.05,.30,-.33)),rw=q(tuple(GD),tuple(GD+[.012,.012,.0])))
VERT=[(a,b-.04,('piedR','cuisseR')),(a+.05,b+.03,('centre','buste')),(a+.10,c-.02,('epauleL',))]
T0_,T1_=.705,.775   # contact, fin de la glissade
adv0=adversaire('direct',.14,VISAGE,.60,'R',recul=.065)
CIBLE={.705:(.22,-.86,.46),.725:(.36,-.74,.57),.750:(.52,-.56,.64),.775:(.64,-.42,.64)}   # où se trouve son gant autour de mon épaule
def _devie(tours=5,r=.123):
    """retouche de son poignet pour que le gant glisse sur l'avant puis le dessus de l'épaule"""
    E_={t:np.zeros(3) for t in CIBLE}; mk=lambda:{0:(0,0,0),T0_-.14-.06:(0,0,0),**{t-.14:tuple(v) for t,v in E_.items()},.80:tuple(E_[.775]*.45),1.02:(0,0,0),1.5:(0,0,0)}
    for _ in range(tours):
        A_=adversaire('direct',.14,VISAGE,.60,'R',recul=.065,retouche=dict(rw=mk()))
        for t,u in CIBLE.items():
            o=resout(T,t)[1]; e=o['SL']+r*np.array(u)/np.linalg.norm(u)-A_(t)['fistR']; E_[t]=E_[t]+[-e[0],-(-e[1]),e[2]]
    return mk()
DEVIE=_devie()
adv=adversaire('direct',.14,VISAGE,.60,'R',recul=.065,retouche=dict(rw=DEVIE))
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
