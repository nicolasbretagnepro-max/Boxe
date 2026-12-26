"""1-1-2 : deux petits pas avec les jabs, puis le direct quand le pied arrière est posé."""
import djabav as djab,direct
from combo import *
IMP=1.28; END=2.35; MAIN='R'; PAS=.18; COURT=[0]; COUPS=[(.28,.48,'L'),(.62,.86,'L'),(.95,1.28,'R')]
T=enchaine([(djab,0,dict(jusque=1.18,fondu=.22)),(direct,.68,dict(signe=-1,signew=0))],END,[('l',.28,.43,0,.09),('r',.44,.58,0,.09),('l',.61,.78,0,.09),('r',.86,1.00,0,.09),('r',1.72,1.90,0,-.18),('l',1.87,2.06,0,-.18)])
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
