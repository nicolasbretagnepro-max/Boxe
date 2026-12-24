"""Crochet avant de l'adversaire, à hauteur de tempe (le crochet de l'app, poing 6 cm plus haut)."""
import hook
from combo import *
END=1.2; COUPS=hook.COUPS; MAIN='L'; IMP=hook.IMP; DESCENTE=hook.DESCENTE; PIEDP='l'
T=enchaine([(hook,0,dict(ajout=dict(lw={0:(0,0,0),.30:(0,0,.012),.50:(0,0,.06),.80:(0,0,.06),1.05:(0,0,0)})))],END)
def raw(t): return {n:f(t) for n,f in T.items()}
def pose(t): return resout(T,t)
