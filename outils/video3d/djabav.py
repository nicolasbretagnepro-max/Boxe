"""Double jab en avançant : un jab court, le poing revient à mi-chemin, puis un jab complet. Un petit pas à chaque jab."""
import jab
from depl import *
IMP=.86; END=2.35; MAIN='L'; COUPS=[(.28,.48,'L'),(.62,.86,'L')]; COURT=[0]; PAS=.16; POUSSE=[]
B=jab.T['lw'](.55); f=lambda u:tuple(G+(B-G)*u)
J_=jab.T; D=.31   # le deuxième jab est le jab complet, décalé
def suite(n,a):
    """premier jab : une fraction a de l'amplitude ; second : l'amplitude entière"""
    F=J_[n]; v0=np.atleast_1d(F(0)).astype(float); q={0:tuple(v0)}
    for t,v in zip(F.t,F.v):
        if .24<=t<=.58: q[round(.28+(t-.28)*.74,3)]=tuple(v0+(v-v0)*a)
    m=v0+(np.atleast_1d(F(.55))-v0)*a*.45; q[.61]=tuple(m)
    for t,v in zip(F.t,F.v):
        if .38<=t<1.0: q[round(t+D,3)]=tuple(v)
    q[END]=tuple(v0); return K(q)
T=corps(dict({n:suite(n,.55) for n in('lcp','lce','rcp','rce','pel','tho','le','lb','hyaw','hpitch','tlf','rfa')},**trajet([('l',.27,.46,0,PAS),('r',.43,.61,0,PAS),('l',.62,.83,0,PAS),('r',.86,1.06,0,PAS),('r',1.34,1.54,0,-PAS),('l',1.52,1.72,0,-PAS),('r',1.74,1.94,0,-PAS),('l',1.92,2.12,0,-PAS)],END)),END)
T['lw']=K({0:tuple(G),.29:tuple(G),.34:f(.12),.39:f(.36),.44:f(.60),.48:f(.68),.51:f(.67),.56:f(.52),.61:f(.40),.65:f(.41),.71:f(.54),.77:f(.76),.83:f(.96),.86:f(1),.90:f(.995),.97:f(.72),1.05:f(.34),1.12:f(.08),1.19:tuple(G),END:tuple(G)})
T.update(w=K({0:.5,.24:.46,.36:.46,.48:.54,.58:.52,.70:.49,.86:.58,.96:.57,1.15:.5,1.32:.54,1.44:.54,1.58:.47,1.72:.5,END:.5}),
 pz=K({0:.985,.24:.970,.48:.972,.62:.968,.86:.970,1.10:.980,1.32:.970,1.55:.970,1.75:.985,END:.985}),
 rfh=K({0:.045,.24:.038,.38:.064,.46:.066,.58:.052,.68:.066,.80:.082,.88:.085,1.04:.055,1.18:.045,1.40:.052,1.50:.046,END:.045}),lfh=K({0:.004,.28:.012,.43:.002,.61:.010,.78:0,1.10:.004,1.40:.026,1.50:.034,1.66:.008,1.76:.004,END:.004}))
def raw(t): return {n:f_(t) for n,f_ in T.items()}
def pose(t): return resout(T,t)
