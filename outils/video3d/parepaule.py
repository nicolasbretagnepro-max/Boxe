"""Parade, puis touche épaule, contre son 1-2 : la main droite dévie son jab, revient à la joue, et son direct glisse sur l'épaule."""
import parade,epaule
from combo import *; from duo import *
DE=.42; IMP=.74+DE; END=2.10; MAIN='L'; CONTACT=1; EPAULE=1; T_EPAULE=.74+DE; COUPS=[]; DEF=1; COTE='droite'; AZ=80; SOL_SOMBRE=1; ADVSIM=1; FENETRE=(.46,1.42); RALENTI=3.6
T=enchaine([(parade,0,{}),(epaule,DE,{})],END)
_l=T['lw']; _el=K({0:(0,0,0),.52:(0,0,0),.70:(.045,-.01,-.02),.78:(.045,-.01,-.02),.98:(0,0,0),9:(0,0,0)}); T['lw']=lambda t:np.asarray(_l(t))+_el(t)   # la main avant s'écarte un peu : son jab dévié passe devant
VERT=[(.54,.80,('brasR','epauleR')),(.38+DE,.68+DE,('piedR','cuisseR')),(.43+DE,.71+DE,('centre','buste')),(.48+DE,.86+DE,('epauleL',))]
D_=.19; CI=epaule.CIBLE
_LW={0:(0,0,0),.30:(0,0,0),.50:(0,-.01,0),.575:(-.080,-.02,-.125),.66:(-.095,-.03,-.150),.72:(-.080,-.03,-.12),.90:(0,0,0),9:(0,0,0)}
_mk=lambda d:adversaire('undeux',D_,VISAGE,.95,'R',recul=.065,retouche=dict(lw=_LW,rw=d))
def _devie(tours=5,r=.123):
    E_={t:np.zeros(3) for t in CI}; mk=lambda:{0:(0,0,0),.705+DE-D_-.06:(0,0,0),**{t+DE-D_:tuple(v) for t,v in E_.items()},.775+DE-D_+.165:tuple(E_[.775]*.45),.775+DE-D_+.385:(0,0,0),9:(0,0,0)}
    for _ in range(tours):
        A_=_mk(mk())
        for t,u in CI.items():
            e=resout(T,t+DE)[1]['SL']+r*np.array(u)/np.linalg.norm(u)-A_(t+DE)['fistR']; E_[t]=E_[t]+[-e[0],e[1],e[2]]
    return mk()
adv=_mk(_devie())
TOUCHE=('R','L',.690,.765)
_ec=K({.665:.015,.690:-.004,.765:-.004,.80:.004})
rejoint(T,adv,'R',[.665,.690,.701,.712,.738,.765],lambda o,A,t:A['fistL']+(2*RG+_ec(t))*nz(np.array([-.72,.18,.66])),.52,.95)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
