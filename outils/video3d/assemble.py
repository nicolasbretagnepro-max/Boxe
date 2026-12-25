import sys,json,subprocess,os; from PIL import Image,ImageDraw,ImageFont
w,out=sys.argv[1],sys.argv[2]; D=f'out/{w}/'; p=json.load(open(D+'plan.json')); T=f'/tmp/as_{w}/'; os.makedirs(T,exist_ok=True)
F=ImageFont.truetype('/home/user/Boxe/outils/video/Anton-Regular.ttf',54)
def badge(im,k):
    """repères d'étape : 4 pastilles, l'étape en cours porte son numéro"""
    s=3; L=Image.new('RGBA',(720*s,150*s),(0,0,0,0)); d=ImageDraw.Draw(L); x=48
    for i in range(1,5):
        R=40 if i==k else 11; c=(226,59,46,255) if i==k else ((27,26,34,255) if i<k else (27,26,34,70)); d.ellipse([x*s,(75-R)*s,(x+2*R)*s,(75+R)*s],fill=c)
        if i==k: f=F.font_variant(size=46*s); d.text(((x+R)*s,75*s),str(i),font=f,fill=(255,253,246,255),anchor='mm')
        x+=2*R+16
    L=L.resize((720,150),Image.LANCZOS); im.paste(L,(0,30),L)
for i,k in enumerate(p['plan']):
    im=Image.open(f'{D}{k:04d}.png').convert('RGB')
    if w=='C' and p['step'][i]: badge(im,p['step'][i])
    im.save(f'{T}{i:04d}.png')
for f in os.listdir(T):
    if int(f[:4])>=len(p['plan']): os.remove(T+f)
subprocess.run(['ffmpeg','-y','-v','error','-framerate','24','-i',T+'%04d.png','-c:v','libx264','-crf','19','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)
print(out,os.path.getsize(out)/1e6,'Mo',len(p['plan'])/24,'s')
