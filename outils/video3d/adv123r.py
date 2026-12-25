"""L'adversaire de « 1-2-3, puis rouler » : mains basses sous la série, puis un crochet arrière qui passe au-dessus et l'emporte."""
import crochet4_haut
from combo import *
DR=1.20; END=3.00; IMP=.74+DR; MAIN='R'; COUPS=[]
A2=rejoue('crochet arrière manqué 2',crochet4_haut,{0:0,.12+DR:0,.82+DR:.70,1.08+DR:.76,1.24+DR:.86,1.50+DR:1.12,END:1.16})
T=enchaine([(A2,0,dict(jusque=1.40+DR,fondu=.36,ajout=dict(rw={0:(0,0,0),.44+DR:(0,0,0),.64+DR:(0,0,.045),.76+DR:(.10,0,.05),.88+DR:(.18,-.07,.04),.98+DR:(.14,-.09,.03),1.09+DR:(.13,-.10,.02),1.34+DR:(0,0,0)},
 tho={0:0.,.72+DR:0.,.92+DR:-26.,1.09+DR:-26.,1.39+DR:0.},pel={0:0.,.70+DR:0.,.90+DR:-10.,1.09+DR:-10.,1.39+DR:0.},hyaw={0:0.,.72+DR:0.,.92+DR:-10.,1.09+DR:-10.,1.39+DR:0.})))],END)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
