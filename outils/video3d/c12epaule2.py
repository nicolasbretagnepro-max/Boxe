"""1-2, touche épaule, direct : le 1-2 touche, il répond d'un direct qui glisse sur l'épaule, et le direct repart aussitôt."""
import jab,direct,epaule
from combo import *; from duo import *
DE=.78; D2=.54+DE; IMP=.95; END=3.05; MAIN='R'; EPAULE=1; T_EPAULE=.74+DE; COUPS=[(.28,.55,'L'),(.62,.95,'R'),(.30+D2,.60+D2,'R')]; COTE='droite'; AZ=80; DESCENTE=.10; ADVSIM=1; SOL_SOMBRE=1; FENETRE=(.22,2.08); RALENTI=3.2
T=enchaine([(jab,0,{}),(direct,.35,dict(signe=-1,signew=0)),(epaule,DE,dict(jusque=.96+DE,fondu=.34)),(direct,D2,dict(signe=-1,signew=1))],END)
ligne(T,'R',.34+D2,.60+D2)
VERT=[(.38+DE,.64+DE,('piedR','cuisseR')),(.43+DE,.71+DE,('centre','buste')),(.48+DE,.86+DE,('epauleL',))]
LW_={0:(0,0,0),.66:(0,0,0),.90:(.075,-.05,-.13),1.12:(.075,-.05,-.13),1.25:(0,0,0)}
_mk=lambda d:adversaire('direct',.14+DE,VISAGE,.60,'R',recul=.065,retouche=dict(rw=d,lw=LW_),temps={0:0,**{a+DE:b for a,b in{.14:0,.20:.06,.40:.26,.60:.46,.70:.56,.78:.64,.86:.72,1.14:1.04,1.55:1.20,2.00:1.25}.items()},END:1.25},
 reel=dict(lfy={0:.03,.68:.03,.86:0,2.48:0,2.66:.03,9:.03},rfy={0:.03,.58:.03,.76:0,2.64:0,2.82:.03,9:.03},lfz={0:0,.68:0,.77:.010,.86:0,2.48:0,2.57:.010,2.66:0,9:0},rfz={0:0,.58:0,.67:.010,.76:0,2.64:0,2.73:.010,2.82:0,9:0},lw={0:(0,0,0),.22:(0,0,0),.42:(.105,-.05,-.18),1.00:(.080,-.05,-.15),1.26:(0,0,0),9:(0,0,0)},rw={0:(0,0,0),.60:(0,0,0),.82:(-.05,.02,-.15),1.02:(-.05,.02,-.15),1.22:(0,0,0),9:(0,0,0)},w={0:0.,.54:0.,.74:-.09,.98:-.09,1.22:0.,9:0.},tlf={0:0.,.54:0.,.70:-3.,.98:-3.,1.22:0.,9:0.}))
def _devie(tours=5,r=.123):
    E_={t:np.zeros(3) for t in epaule.CIBLE}; mk=lambda:{0:(0,0,0),.505:(0,0,0),**{t-.14:tuple(v) for t,v in E_.items()},.80:tuple(E_[.775]*.45),1.02:(0,0,0),1.25:(0,0,0)}
    for _ in range(tours):
        A_=_mk(mk())
        for t,u in epaule.CIBLE.items():
            e=resout(T,t+DE)[1]['SL']+r*np.array(u)/np.linalg.norm(u)-A_(t+DE)['fistR']; E_[t]=E_[t]+[-e[0],e[1],e[2]]
    return mk()
adv=_mk(_devie())
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
