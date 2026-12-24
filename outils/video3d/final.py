"""Assemble un geste rendu par filmF.py : mp4 720x1280 + affiche jpg. final.py <geste> <nom dans l'app> <temps de l'affiche> <dossier>"""
import sys,json,subprocess,os,tempfile; from PIL import Image
c,nom,ta,dst=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4]; D=f'out/F_{c}/'; p=json.load(open(D+'plan.json'))
manque=[k for k in sorted(set(p['plan'])) if not os.path.exists(f'{D}{k:04d}.png')]; assert not manque,f'images manquantes : {manque}'
with tempfile.TemporaryDirectory() as T:
    P=p['plan']; n_=0; ouvre=lambda k:Image.open(f'{D}{k:04d}.png').convert('RGB')
    for i,k in enumerate(P):
        im=ouvre(k); assert im.size==(720,1280); im.save(f'{T}/{n_:04d}.png'); n_+=1
        if i+1 in p.get('fondu',[]):   # retour au départ en fondu (0,3 s)
            for q in range(1,8): Image.blend(im,ouvre(P[(i+1)%len(P)]),q/8).save(f'{T}/{n_:04d}.png'); n_+=1
    mp4=f'{dst}/{nom}.mp4'; subprocess.run(['ffmpeg','-y','-v','error','-framerate','24','-i',T+'/%04d.png','-c:v','libx264','-crf','21','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',mp4],check=True)
n=len(p['t']); k=min(range(n//4 if c!='garde' else 0,n),key=lambda i:abs(p['t'][i]-ta)); Image.open(f'{D}{p["plan"][k]:04d}.png').convert('RGB').resize((360,640),Image.LANCZOS).save(f'{dst}/{nom}.jpg',quality=84)
print(nom,round(os.path.getsize(mp4)/1e6,2),'Mo',round(n_/24,1),'s')
