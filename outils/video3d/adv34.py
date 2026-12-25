"""Deux crochets de l'adversaire arrêtés sur des gants, à hauteur de tempe : le crochet avant, puis le crochet arrière. Chaque poing revient par le même chemin."""
import crochet_haut,crochet4_haut
from combo import *
END=2.45; IMP=.74; MAIN='L'; COUPS=[]
A1=rejoue('crochet avant arrêté',crochet_haut,{0:0,.14:0,.68:.54,.74:.592,.84:.594,1.00:.46,1.20:.22,1.42:0,END:0})
A2=rejoue('crochet arrière arrêté',crochet4_haut,{0:0,.92:0,1.46:.54,1.54:.612,1.64:.614,1.82:.46,2.04:.22,2.28:0,END:0})
T=enchaine([(A1,0,{}),(A2,0,{})],END)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
