"""icone.py : l'icône de l'app, le boxeur en garde vu de face. Écrit public/ (site) et android/ (APK).
Le rendu est plus large que l'icône : chaque format y découpe son cadre. SEUL=1 : redécoupe sans recalculer."""
from lookW import *
from PIL import Image,ImageDraw
R=os.path.abspath('../..'); BRUT=os.path.abspath('w/icone.png'); T=1664; FOC=125.; os.makedirs('w',exist_ok=True)
def rendu():
    import garde
    sc=reset(); cycles(sc,90,T,T); sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=-.15; sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'
    def verni(n,c,r,mt,em=0):
        m,nt,b=pbr(n,c,r); b.inputs['Metallic'].default_value=mt; b.inputs['Coat Weight'].default_value=.7; b.inputs['Coat Roughness'].default_value=.10
        if em: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=em
        return m
    vert=verni('vert',lin('#b2ea14'),.30,0,.24); nuit=verni('nuit',(.020,.015,.055),.3,.4); corps=nacre('corps',(.085,.07,.19),.36,.6); world(sc,(.03,.025,.07),1.)
    F=Fighter(dict(body=corps,eye=corps,boots=nuit,sole=nuit,shorts=nuit,gloveL=vert,gloveR=vert,cuff=nuit,strap=verni('blanc',(.75,.74,.9),.3,.25))); o=garde.pose(0)[1]; F.set(o)
    L=(np.array(o['pos']['head'])+np.array(o['fistL'])+np.array(o['fistR']))/3+np.array([0,0,-.012]); sc.camera=cam(sc,tuple(L+np.array([0,-2.6,-.10])),tuple(L),FOC)
    for p,t,w,c in(((-1.,-1.6,1.3),.9,26,(1,1,1)),((1.3,.9,.3),.8,150,(.95,.14,.85)),((-1.3,.9,.4),.8,150,(.12,.6,1))): l=area(tuple(L+np.array(p)),tuple(L),t,w,c); l.data.shape='DISK'; l.visible_camera=False
    sc.render.filepath=BRUT; bpy.ops.render.render(write_still=True)
def fond(n):
    """halo violet au centre, nuit au bord : le fond de l'app"""
    y,x=np.mgrid[0:n,0:n]/n; d=np.hypot((x-.5)/.71,(y-.40)/.85); c=np.array([[43,33,112],[18,13,51],[7,6,15]],float); return Image.fromarray(np.stack([np.interp(d,[0,.5,1],c[:,i]) for i in range(3)],-1).round().astype(np.uint8)).convert('RGBA')
def boxeur(n,foc,dy=0.):
    """le boxeur découpé comme avec une focale foc ; dy : décalage du cadre, en part de l'icône"""
    k=T*FOC/foc; a=(T-k)/2; return Image.open(BRUT).crop((round(a),round(a+dy*k),round(a+k),round(a+dy*k+k))).resize((n,n),Image.LANCZOS)
def icone(n,foc=208,dy=0.,coins=0.):
    q=Image.alpha_composite(fond(n),boxeur(n,foc,dy))
    if coins: m=Image.new('L',(n*4,n*4),0); ImageDraw.Draw(m).rounded_rectangle((0,0,n*4-1,n*4-1),n*4*coins,fill=255); q.putalpha(m.resize((n,n),Image.LANCZOS))
    else: q=q.convert('RGB')
    return q
if __name__=='__main__':
    if not os.environ.get('SEUL'): rendu()
    P=R+'/public/'
    for n in(192,512): icone(n,coins=.22).save(f'{P}garde-{n}.png',optimize=True)
    icone(512,188).save(P+'garde-plein-512.png',optimize=True)      # Android découpe la forme lui-même : le sujet tient dans son cercle
    icone(180).save(P+'garde-180.png',optimize=True)                # iPhone : carré plein, il arrondit lui-même
    icone(96,250,-.03,.22).save(P+'garde-onglet.png',optimize=True)   # onglet : cadre plus serré, tête et gants
    A=R+'/android/app/src/main/res/'
    for d,k in dict(mdpi=1,hdpi=1.5,xhdpi=2,xxhdpi=3,xxxhdpi=4).items():
        # icône adaptative : seuls les deux tiers du centre se voient
        icone(int(48*k),coins=.22).save(f'{A}mipmap-{d}/ic_launcher.png',optimize=True); boxeur(int(108*k),188*2/3).save(f'{A}mipmap-{d}/ic_avant.png',optimize=True)
        f=int(108*k); y=Image.new('RGBA',(f,f),(7,6,15,255)); b=int(72*k); y.paste(fond(b),((f-b)//2,)*2); y.convert('RGB').save(f'{A}mipmap-{d}/ic_fond.png',optimize=True)
    icone(512,coins=.22).save(A+'drawable-nodpi/demarrage.png',optimize=True)
