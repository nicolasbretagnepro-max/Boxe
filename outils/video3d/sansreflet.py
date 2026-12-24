"""Retire du sol le reflet de la lampe violette (gestes avec adversaire filmés de certains angles). halo.py calcule le sol vide avec et sans cette lampe ; l'écart est enlevé aux seuls pixels du sol."""
import os,re,subprocess,sys; import numpy as np; from PIL import Image, ImageFilter
def correcteur(c):
    if not re.search(r'(?m)(^|;)\s*adv\s*=',open(c+'.py').read()): return lambda im:im
    if 'SOL_SOMBRE=1' in open(c+'.py').read(): return lambda im:im   # calculé sans aucune lampe dans le sol
    f=f'out/F_{c}/halo.npz'
    if not os.path.exists(f) or os.path.getmtime(f)<os.path.getmtime(c+'.py'): subprocess.run([sys.executable,'-W','ignore','halo.py',c],check=True,stdout=subprocess.DEVNULL)
    z=np.load(f); a=z['avec'].astype(np.float32); d=a-z['sans']
    if d.max()<40: return lambda im:im   # rien de visible sous cet angle
    def corrige(im):
        x=np.asarray(im).astype(np.float32).copy(); y=x[:816]; e=np.clip(np.abs(y-a).max(2),0,255).astype(np.uint8)
        e=Image.fromarray(e).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(3)); w=np.clip((34-np.asarray(e).astype(np.float32))/16,0,1)[...,None]   # 1 : c'est bien le sol, tout autour aussi ; 0 : un boxeur passe devant
        x[:816]=np.clip(y-w*d,0,255); return Image.fromarray(x.round().astype(np.uint8))
    return corrige
