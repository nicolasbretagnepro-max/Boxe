"""Blocage, uppercut avant : le gant droit arrête son crochet à la tempe, la hanche chargée à gauche repart et pousse l'uppercut entre ses gants."""
import blocage,uppercut5,bloc3
from combo import *; from duo import *
D5=.52; IMP=uppercut5.IMP+D5; END=2.05; MAIN='L'; CONTACT=1; COUPS=[(.30+D5,IMP,'L','U','l')]; COTE='gauche'; AZ=66; DESCENTE=.12; PAS=0; FENETRE=(.36,1.36); SOL_SOMBRE=1
T=enchaine([(blocage,0,dict(jusque=1.02,fondu=.30)),(uppercut5,D5,dict(lance=1,signe=1,signew=-1))],END)
VERT=[(.42,.84,('brasR','epauleR')),(.62,.84,('buste',))]
bloc3.RW={0:(0,0,0),.10:(0,0,0),.36:(-.12,.0,-.17),.60:(-.12,.0,-.17)}
ECART=bloc3.ECART; PRES=.035
for _ in range(7):   # un peu plus près de lui, son gant s'arrête toujours contre le mien
    A=bloc3._adv(ECART,PRES)(.78); d=Rz(180-0)@(resout(T,.78)[1]['fistR']+.146*nz(np.array([-.80,-.60,-.05]))-A['fistL']); ECART=ECART+np.array([d[0],-d[1],d[2]])
adv=bloc3._adv(ECART,PRES)   # sa main droite s'écarte pendant qu'il frappe : le poing monte au milieu
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
