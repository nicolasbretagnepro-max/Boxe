"""Deux crochets de l'adversaire qui passent au-dessus : le crochet avant, puis le crochet arrière, dans le temps de « Rouler dans les deux sens »."""
import crochet_haut,crochet4_haut
from combo import *
D2=.86; END=2.60; IMP=.74; MAIN='L'; COUPS=[]
A2=rejoue('crochet arrière manqué',crochet4_haut,{0:0,.98:0,1.68:.70,1.94:.76,2.10:.86,2.36:1.12,END:1.16})   # le poing passe au-dessus, l'emporte de l'autre côté le temps que je remonte, puis revient
T=enchaine([(crochet_haut,.14,{}),(A2,0,dict(jusque=2.26,fondu=.36,ajout=dict(rw={0:(0,0,0),1.30:(0,0,0),1.50:(0,0,.045),1.62:(.10,0,.05),1.74:(.18,-.07,.04),1.84:(.14,-.09,.03),1.95:(.13,-.10,.02),2.20:(0,0,0)},tho={0:0.,1.58:0.,1.78:-26.,1.95:-26.,2.25:0.},pel={0:0.,1.56:0.,1.76:-10.,1.95:-10.,2.25:0.},hyaw={0:0.,1.58:0.,1.78:-10.,1.95:-10.,2.25:0.})))],END)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
