"""Amplitude de l'épaule, bras dans le repère du buste. python amplitude.py <gestes...>
arrière : angle du bras derrière le plan des épaules (bras à hauteur d'épaule : 35° au plus ; bras le long du corps : 55°).
rotation : de combien le bras tourne sur son axe pour que le coude plie dans ce sens (0 = avant-bras devant soi ; + vers l'intérieur, - vers l'extérieur ; au-delà de 100 d'un côté ou de l'autre, impossible)."""
import sys,importlib; from motion import *
def mesure(o):
    S=(o['SL'],o['SR']); X=S[0]-S[1]; X=X/np.linalg.norm(X); U=(S[0]+S[1])/2-(o['hipL']+o['hipR'])/2; U=U-X*(U@X); U/=np.linalg.norm(U); A=np.cross(X,U); r={}   # avant = -y quand le corps est de face
    for c,s in (('L',1),('R',-1)):
        h=o['E'+c]-o['S'+c]; h=h/np.linalg.norm(h); f=o['W'+c]-o['E'+c]; f/=np.linalg.norm(f); coude=180-np.degrees(np.arccos(np.clip(f@h,-1,1))); p=f-h*(f@h); p/=max(np.linalg.norm(p),1e-9)
        k=np.cross(-U,h); co=(-U)@h; f0=A+np.cross(k,A)+np.cross(k,np.cross(k,A))/(1+co) if co>-.97 else None   # sens du pli au repos, amené par le chemin le plus court
        rot=None if f0 is None or coude>164 else s*float(np.degrees(np.arctan2(np.cross(f0,p)@h,f0@p)))*-1
        r[c]=dict(haut=float(np.degrees(np.arcsin(np.clip(h@U,-1,1)))),arriere=float(np.degrees(np.arcsin(np.clip(-(h@A),-1,1)))),dehors=float(s*(h@X)),coude=float(coude),rot=rot)
    return r
def pires(m,N=60):
    w={}
    for t in np.linspace(0,m.END,N):
        for c,q in mesure(m.pose(float(t))[1]).items():
            lim=35+20*float(np.clip((-q['haut']-25)/35,0,1)); a=('arriere',q['arriere']-lim,round(q['arriere']),t,c); b=('rot',abs(q['rot'] or 0),round(q['rot'] or 0),t,c)
            for x in(a,b):
                if x[0] not in w or x[1]>w[x[0]][1]: w[x[0]]=x
    return w
if __name__=='__main__':
    for g in sys.argv[1:]:
        w=pires(importlib.import_module(g)); a,b=w['arriere'],w['rot']; print(f"{g:14s} arrière {a[2]:4d}° ({'dépasse' if a[1]>0 else 'ok'}, {a[3]:.2f} s {a[4]})   rotation {b[2]:4d}° ({'IMPOSSIBLE' if b[1]>105 else 'limite' if b[1]>90 else 'ok'}, {b[3]:.2f} s {b[4]})")
