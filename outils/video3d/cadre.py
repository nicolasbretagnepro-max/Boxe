"""Contrôle du cadrage : cadre.py <gestes...>. Tout le corps doit rester dans les trois vues, à chaque instant. SANS_IMAGE=1 : la mesure seule. Image témoin au moment clé : w/cadre_<geste>.png"""
import os; os.makedirs('w',exist_ok=True)
import sys,subprocess,os
if len(sys.argv)>2:
    for c in sys.argv[1:]: subprocess.run([sys.executable,'-W','ignore','cadre.py',c])
    sys.exit()
c=sys.argv[1]; os.makedirs(f'out/F_{c}',exist_ok=True); sauv=None
import importlib,functools; clip=importlib.import_module(c)   # mêmes instants demandés plusieurs fois : une position n'est calculée qu'une fois
memo=lambda f:functools.wraps(f)((lambda g:lambda t:g(round(float(t),6)))(functools.lru_cache(None)(f)))
clip.pose=memo(clip.pose)
if getattr(clip,'adv',None): clip.adv=memo(clip.adv)
from filmF import *; from PIL import ImageDraw
al=0; PZ=[clip.pose(t)[1] for t in np.arange(0,END+.001,.03)]; PA=[ADV(t) for t in np.arange(0,END+.001,.03)] if ADV else [None]*len(PZ)
for v,(w,h) in dict(corps=(720,816),pieds=(357,458),dessus=(357,458)).items():
    if v=='corps' and V['corps'] is None: continue
    if v=='pieds' and getattr(clip,'MAINS',0): continue   # cette petite vue montre un poing, pas les pieds
    cam_=V[v] if v!='dessus' else (V[v][0],(V[v][0][0],V[v][0][1],0),V[v][1]); B=[]
    for o,a_ in zip(PZ,PA):
        X=corps_(o)
        if getattr(clip,'HAUT',0) and v!='dessus': X=haut_(o); q=proj(cam_,w,h,X); B.append([q[:,0].min(),q[:,1].min(),q[:,0].max(),q[:,1].max()]); continue
        if a_ is not None and v=='corps': X=np.concatenate([X,corps_(a_)])
        if a_ is not None and v=='dessus': X=np.concatenate([X,[a_['fistL'],a_['fistR']]])
        if v=='pieds': X=np.array([o['pos'][k] for k in o['pos'] if k.startswith(('foot','toe'))]) if getattr(clip,'SOL',0) else X[X[:,2]<.13]
        q=proj(cam_,w,h,X); B.append([q[:,0].min(),q[:,1].min(),q[:,0].max(),q[:,1].max()])
    B=np.array(B); m=(B[:,0].min(),B[:,1].min(),w-B[:,2].max(),h-B[:,3].max()); r=.045*h; ok=min(m)>r; al+=not ok
    print('OK    ' if ok else 'ALERTE',c,v,'marges mini gauche, haut, droite, bas (px) :',[int(x) for x in m],'minimum',int(r),'RECALE' if v in RECALE else '')
if V['corps'] is not None and not any(getattr(clip,k,0) for k in('MAINS','HAUT','SOL')):   # pieds qui se déplacent : le même pied à gauche dans la grande vue et dans la petite
    Q=np.array([[o['ballL'],o['ballR']] for o in PZ]); e_=lambda v,w,h:np.array([(lambda q:(q[0,0]-q[1,0])*357/w)(proj(V[v],w,h,q)) for q in Q]); a_,b_=e_('corps',720,816),e_('pieds',357,458); g_=(abs(a_)>8)&(abs(b_)>8)
    inv=np.linalg.norm(Q-Q[:1],axis=2).max()>.10 and g_.any() and (np.sign(a_[g_])==np.sign(a_[g_][0])).all() and (np.sign(a_[g_])!=np.sign(b_[g_])).any(); al+=bool(inv)
    if inv: print('ALERTE',c,'pieds : gauche et droite inversées par rapport à la grande vue')
if os.environ.get('SANS_IMAGE'): sys.exit(al>0)   # SANS_IMAGE=1 : seulement la mesure, sans image témoin (calcul.sh s'arrête sur une alerte)
sc=reset(); sc.render.engine='BLENDER_WORKBENCH'; sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='MATERIAL'; sh.show_cavity=True
M=dict(body=flat('b',(.55,.56,.6)),eye=flat('e',(.9,.9,.9)),boots=flat('bt',(.08,.08,.1)),sole=flat('so',(.95,.95,.95)),shorts=flat('s',(.1,.12,.2)),gloveL=flat('gl',(.85,.25,.02)),gloveR=flat('gr',(.05,.2,.7)),cuff=flat('c',(.9,.9,.9)),strap=flat('st',(.1,.1,.1)))
F=Fighter(M,sub=0); mesh('sol',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],flat('g',(.3,.31,.33)))
c1=cam(sc,(0,-5,1),(0,0,1),80); c2=cam(sc,*V['pieds']); c3=cam(sc,(0,0,1),(0,0,0),80); c3.location=V['dessus'][0]; c3.rotation_euler=(0,0,np.pi); c3.data.lens=V['dessus'][1]
if ADV:
    N=dict(body=flat('b2',(.26,.20,.36)),eye=flat('e2',(.9,.9,.9)),boots=flat('bt2',(.05,.05,.08)),sole=flat('so2',(.5,.5,.6)),shorts=flat('s2',(.05,.05,.10)),gloveL=flat('gl2',(.9,.1,.5)),gloveR=flat('gr2',(.9,.1,.5)),cuff=flat('c2',(.5,.5,.6)),strap=flat('st2',(.1,.1,.1))); F2=Fighter(N,sub=0)
OB=None
if hasattr(clip,'objet'): from objets import objets; OB=objets(sc,clip)
A=activation2(clip,np.arange(0,END+.001,.02)); T_=[float(x) for x in os.environ['TT'].split(',')] if 'TT' in os.environ else [0]+[float(x) for x in np.linspace(max(0,clip.IMP-.28),clip.IMP,4)]+[min(END,clip.IMP+.25)]; S_=Image.new('RGB',(len(T_)*360,640))
for j,t in enumerate(T_):
    F.set(clip.pose(t)[1]); OB and OB(clip.pose(t)[1],t); ADV and F2.set(ADV(t)); im=Image.new('RGB',(720,1280),(20,20,30)); p,l,z=V['corps'] or orbite(0); aim(c1,p,l); c1.data.lens=z
    for q,(w,h),pos in((c1,(720,816),(0,0)),(c2,(357,458),(0,822)),(c3,(357,458),(363,822))):
        if ADV:
            for ob in [*F2.o.values(),*F2.g.values()]: ob.hide_render=q is c2
        sc.camera=q; sc.render.resolution_x,sc.render.resolution_y=w,h; sc.render.filepath=f'/tmp/cd_{c}{os.getpid()}.png'; bpy.ops.render.render(write_still=True); im.paste(Image.open(f'/tmp/cd_{c}{os.getpid()}.png').convert('RGB'),pos)
    S_.paste(im.resize((360,640)),(j*360,0)); a=A[int(round(t/.02))]; ImageDraw.Draw(S_).text((j*360+8,8),f'{c} t={t:.2f} '+' '.join(n for n,x in zip(CAN,a) if x>.4),fill=(180,255,80))
S_.save(f'w/cadre_{c}'+os.environ.get('SUF','')+'.png'); print(c,'images du plan :',len(set(plan)),'| durée',round(len(plan)/24,1),'s')
