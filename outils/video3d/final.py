"""Assemble un geste rendu par filmF.py : mp4 720x1280 + affiche jpg, avec le nom du mouvement et ses chiffres. final.py <geste> <nom dans l'app> <temps de l'affiche> <dossier>"""
import sys,json,subprocess,os; from PIL import Image; from titres import Titre; from sansreflet import correcteur; import numpy as np; from raccord import raccord,MAX
c,nom,ta,dst=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4]; D=f'out/F_{c}/'; p=json.load(open(D+'plan.json')); P,TT=p['plan'],p['t']; n=len(P)
U=sorted(set(P)); manque=[k for k in U if not os.path.exists(f'{D}{k:04d}.png')]; assert not manque,f'images manquantes : {manque}'
corrige=correcteur(c); ouvre=lambda k:corrige(Image.open(f'{D}{k:04d}.png').convert('RGB')); TI=Titre(c,[ouvre(k).crop((0,0,720,300)) for k in U])   # toutes les images : un poing qui passe une seule fois sur le titre se voit
mp4=f'{dst}/{nom}.mp4'; tmp=f'{dst}/.{nom}.mp4'
E=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','720x1280','-framerate','24','-i','-','-c:v','libx264','-crf','21','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',tmp],stdin=subprocess.PIPE); n_=0; tampon=[]; debut=None
def ajoute(im):
    global n_,debut; assert im.size==(720,1280); a=np.asarray(im); debut=a if n_==0 else debut; tampon.append(a); n_+=1
    if len(tampon)>MAX: E.stdin.write(tampon.pop(0).tobytes())
for i,k in enumerate(P):
    im=TI.pose(ouvre(k),TT[i]); ajoute(im)
    if 0<i+1<n and TT[i+1]<TT[i] and i+1 not in p.get('fondu',[]): tampon,_=raccord(tampon,np.asarray(TI.pose(ouvre(P[i+1]),TT[i+1])),4)   # même raccord entre le passage rapide et le ralenti
    if i+1 in p.get('fondu',[]):   # retour au départ en fondu (0,3 s)
        s=TI.pose(ouvre(P[(i+1)%n]),TT[(i+1)%n]); [ajoute(Image.blend(im,s,q/8)) for q in range(1,8)]
tampon,rc=raccord(tampon,debut); [E.stdin.write(a.tobytes()) for a in tampon]   # raccord de la boucle : le short retrouve ses plis de départ
E.stdin.close(); assert E.wait()==0,'encodage'; os.replace(tmp,mp4)
k=min(range(n//4 if c!='garde' else 0,n),key=lambda i:abs(TT[i]-ta)); ouvre(P[k]).resize((360,640),Image.LANCZOS).save(f'{dst}/{nom}.jpg',quality=84)
# l'affiche reste sans titre : l'app écrit déjà le nom à côté des vignettes
print(nom,round(os.path.getsize(mp4)/1e6,2),'Mo',round(n_/24,1),'s, raccord sur',rc,'images, titre à','droite' if TI.droite else 'gauche',[round(g,2) for g in TI.gene])
