"""Nom du mouvement dans l'image, et chiffres des coups qui s'allument quand le coup part. Ajouté au montage : rien à recalculer."""
import os,importlib,numpy as np; from PIL import Image,ImageDraw,ImageFont,ImageFilter
ICI=os.path.dirname(os.path.abspath(__file__)); LARGE=478; VERT_=(186,234,45); BLANC=(240,242,250)
TITRES={'garde':('Garde',''),'pas':('Pas avant,|pas arrière',''),'lateral':('Pas latéral',''),'pivot':('Pivot',''),
 'jab':('Jab','1'),'direct':('Direct','2'),'hook':('Crochet|avant','3'),'crochet4':('Crochet|arrière','4'),'uppercut5':('Uppercut|avant','5'),'uppercut':('Uppercut|arrière','6'),
 'jabrec':('Jab en|reculant','1'),'djab':('Double jab','11'),'jabcorps':('Jab au corps','1'),'corps3':('Crochet avant|au corps','3'),
 'undeux':('Jab, direct','12'),'c112':('Jab, jab, direct','112'),'c121':('Jab, direct, jab','121'),'c123':('Jab, direct, crochet','123'),'c1632':('Jab, uppercut,|crochet, direct','1632'),
 'undeuxav':('Jab, direct|en avançant','12'),'djabav':('Double jab|en avançant','11'),'jabcorpsav':('Jab au corps|en avançant','1'),'c12pas':('Jab, direct,|pas arrière','12'),
 'directav':('Un pas,|un direct','2'),'jabpas2':('Jab, un pas,|direct','12'),'recdir':('Un pas arrière,|puis direct','2'),'hookav':('Un pas,|un crochet','3'),'hook4av':('Un pas,|crochet arrière','4'),'body3av':('Un pas, crochet|au corps','3'),'c123av':('1-2-3|en avançant','123'),'djabcote':('Double jab,|pas de côté','11'),'jabsors':('Jab,|puis recule','1'),'jabatt':('Jab, pause,|direct','12'),'c63':('Uppercut,|puis crochet','63'),'recpivot':('Deux pas arrière,|puis pivot',''),'reccote':('Deux pas arrière,|puis côté',''),'c32piv':('Crochet, direct,|puis pivot','32'),'poids':('Le poids,|d’un pied à l’autre',''),'bloc1':('Blocage,|puis jab','1'),'blocpiv':('Blocage,|puis pivot',''),'bloc3piv':('Blocage, crochet,|pivot','3'),'rollpas':('Rouler avec|un pas de côté',''),'par1cote':('Parade, jab,|pas de côté','1'),'contre2av':('Esquive, direct|en avançant','2'),'intav':('Esquive intérieure|en avançant',''),'feinte12':('Feinte,|puis 1-2','12'),'jabint3':('Jab, esquive,|crochet','13'),'c12epaule2':('1-2, épaule,|direct','122'),'epaule23':('Épaule, direct,|crochet','23'),'parepaule':('Parade, puis|touche épaule',''),
 'jabpivot':('Jab,|puis pivot','1'),'c12piv':('Jab, direct,|puis pivot','12'),
 'esquive':('Esquive|à gauche',''),'esquive_droite':('Esquive|à droite',''),'retrait':('Retrait',''),'blocage':('Blocage',''),'parade':('Parade',''),'rouler':('Rouler',''),'epaule':('Touche épaule',''),
 'bloccorps':('Blocage|au corps',''),'flexion':('Flexion',''),'oblique':('Pas en|diagonale',''),'c12cote':('Jab, direct,|pas de côté','12'),'shadow':('Shadow',''),
 'c34':('Crochet avant,|crochet arrière','34'),'c1234':('Jab, direct,|deux crochets','1234'),'c1232':('Jab, direct,|crochet, direct','1232'),'c232':('Direct, crochet,|direct','232'),'c632':('Uppercut, crochet,|direct','632'),
 'c12c':('Jab, direct|au corps','12'),'c33':('Crochet au corps,|puis tête','33'),'c123c':('Jab, direct,|crochet au corps','123'),'c13':('Jab, crochet|même main','13'),'jabav':('Jab en|avançant','1'),
 'corps4':('Crochet arrière|au corps','4'),'corps6':('Uppercut arrière|au corps','6'),
 'bloc3':('Blocage,|puis crochet','3'),'retrait2':('Retrait,|puis direct','2'),'epaule2':('Touche épaule,|puis direct','2'),'int3':('Esquive intérieure,|crochet','3'),'parade1':('Parade,|puis jab','1'),
 'parade2':('Parade,|puis direct','2'),'feinte2':('Feinte,|puis direct','2'),'rouler32':('Rouler, puis|crochet, direct','32'),'esq21':('Esquive, pivot,|crochet au corps','4'),
 'jabct':('Jab au corps,|jab au visage','11'),'jabc2':('Jab au corps,|direct au visage','12'),'c23b':('Direct au corps,|puis crochet','23'),'bloc3c':('Blocage, puis|crochet au corps','3'),'bloc5':('Blocage,|puis uppercut','5'),'int3c':('Esquive, crochet au corps','3'),'roll4':('Rouler, puis|crochet arrière','4'),'roll6':('Rouler, puis|uppercut arrière','6'),
 'recpiv':('Jab en reculant,|puis pivot','1'),'c3piv':('Crochet,|puis pivot','3'),'c54':('Uppercut avant,|crochet arrière','54'),'c16':('Jab,|uppercut arrière','16'),'cb12':('Jab au corps,|puis 1-2','112'),'c12b1':('Jab, direct,|jab au corps','121'),
 'par12':('Parade,|puis 1-2','12'),'par11':('Parade,|double jab','11'),'par1c':('Parade,|jab au corps','1'),'bloc12':('Blocage,|puis 1-2','12'),'blocdeux':('Blocage|des deux côtés',''),'c12esq':('1-2,|puis esquive','12'),'rouldeux':('Rouler|des deux côtés',''),'bloc123':('Blocage,|puis 1-2-3','123'),'c123b':('1-2-3,|puis blocage','123'),'c12bloc':('1-2, blocage,|puis jab','121'),'c123r':('1-2-3,|puis rouler','123'),
 'corde':('Corde :|rebond simple',''),'skip':('Boxer skip',''),'genoux':('Montées|de genoux',''),'talons':('Talons-fesses',''),'rebonds':('Rebonds|en garde',''),
 'chevilles':('Chevilles',''),'hanches':('Cercles|de hanches',''),'bras':('Cercles de bras',''),'buste':('Rotations|du buste',''),'squat':('Squat',''),'chenille':('Chenille',''),'fenterot':('Fente|et rotation',''),'dosrond':('Dos rond,|dos creux',''),'balance':('Balancements|de jambe',''),
 'trot':('Petit trot',''),'squatjabs':('Squat,|deux jabs','11'),'sautsjabs':('Jumping|jacks','11'),'pasjabs':('Pas de côté,|deux jabs',''),'assisjabs':('Assis,|jabs légers',''),'pompeslentes':('Pompe lente',''),
 'burpee':('Burpee',''),'pompes':('Pompes',''),'pompeschaise':('Pompes|sur chaise',''),'planche':('Planche',''),'haute':('Planche haute',''),'laterale':('Planche latérale',''),'rowing':('Rowing',''),'woodchop':('Woodchop',''),'fente':('Fente arrière',''),'goblet':('Goblet squat',''),'pont':('Pont',''),
 'contre2':('Esquive à droite,|direct','2'),'contre3':('Esquive à gauche,|crochet','3'),'esquive_int':('Esquive|intérieure',''),'carre':('Le carré',''),
 'marche':('Marche active',''),'poignets':('Poignets',''),'respire':('Respiration',''),'etirepaules':('Étirement|de l’épaule',''),'etirhanches':('Étirement|de la hanche',''),'etirmollets':('Étirement|du mollet',''),'cou':('Cou,|en douceur',''),'roulepaules':('Petits cercles|d’épaules',''),'chasses':('Pas chassés',''),
 'etiravantbras':('Étirement|des avant-bras',''),'etirpoitrine':('Étirement|de la poitrine',''),'etirischios':('Étirement arrière|des cuisses',''),
 'corps2':('Direct|au corps','2'),'demisquat':('Demi-squat',''),'chaisemur':('Chaise|contre le mur',''),'planchecourte':('Planche courte',''),'serviette':('Tirage|de serviette',''),'marcherapide':('Marche rapide',''),'marcheavar':('Marche avant,|arrière','')}
police=lambda n:ImageFont.truetype(f'{ICI}/titre.ttf',n)
class Titre:
    """images : quelques images du geste, pour poser le titre du côté où le corps ne passe pas ; TITRE_Y dans un geste : décale un titre sur une ligne, en pixels"""
    def __init__(s,c,images,ligne=False,petit=False,maxi=46):
        nom,s.ch=TITRES[c]; clip=importlib.import_module(c); s.duo=ligne or hasattr(clip,'adv'); s.F=police(66 if s.duo else 80 if petit else 104); s.ec=24 if s.duo else 26 if petit else 44; s.il=35 if petit else 48; f=police(33 if petit else 46); L=285; s.lignes=['']; s.coups=getattr(clip,'COUPS',[]) if s.ch else []
        if s.duo: nom=nom.replace('|',' '); L=999   # avec adversaire : tout sur une ligne, au-dessus des têtes
        assert len(s.coups)==len(s.ch),f'{c} : {len(s.coups)} coups pour « {s.ch} »'
        if '|' in nom: s.lignes=nom.split('|')
        for m in ([] if '|' in nom else nom.split()):
            e=(s.lignes[-1]+' '+m).strip()
            if s.lignes[-1] and f.getlength(e)>(L if len(s.lignes)==1 else 240): s.lignes.append(m)
            else: s.lignes[-1]=e
        s.f=f; s.hn=(68 if petit else 92) if s.ch else 0; s.pas=[s.F.getlength(k) for k in s.ch]; s.w=int(max([f.getlength(l) for l in s.lignes]+[sum(s.pas)+s.ec*(len(s.ch)-1) if s.ch else 0])); s.h=s.hn+len(s.lignes)*s.il
        s.dx=0
        if s.duo:   # le titre s'arrête avant le bouton « Vue » de l'app, posé en haut à droite de l'image
            s.dx=int(sum(s.pas)+s.ec*len(s.ch)+8) if s.ch else 0; s.taille=maxi; f=s.f=police(maxi)
            while s.dx+f.getlength(s.lignes[0])>LARGE and s.taille>34: s.taille-=1; f=s.f=police(s.taille)
            s.w=s.dx+int(f.getlength(s.lignes[0])); s.hn=0; s.h=58 if maxi==46 else int(1+(46-s.taille)*.6+f.getbbox(s.lignes[0])[3]); s.long=s.w>LARGE
        G=np.max([np.asarray(i.convert('L'),float) for i in images],0); y0,M=((14 if maxi==46 else 4) if s.duo else 18 if petit else 26),28; z=lambda x0:float((G[y0:y0+s.h+3,max(0,x0-3):x0+s.w+18]>60).mean())
        s.y=y0+(getattr(clip,'TITRE_Y',0) if s.duo else 0); s.gene=(z(M),z(720-M-s.w)); s.droite=False; s.x=M   # toujours à gauche : à droite, le bouton « Vue » le cacherait
        if ligne or petit: return
        assert not (s.duo and s.long),f'{c} : titre trop long'
        if not s.duo and s.gene[0]>.002:   # le corps frôle le titre : tout sur une ligne au-dessus de la tête si ça tient, sinon en plus petit
            L_=[Titre(c,images,ligne=True)]+([Titre(c,images,ligne=True,maxi=m) for m in(42,38,34)] if not s.ch else [])+[Titre(c,images,petit=True)]; L_=[t for t in L_ if not(t.duo and t.long)]
            for t in L_:   # la première présentation que le corps ne touche pas ; à défaut, la moins gênée
                if t.gene[0]<=.002: s.__dict__=t.__dict__; return
            t=min(L_,key=lambda t:t.gene[0]); s.__dict__=t.__dict__
            print(f'{c} : le corps frôle le titre ({s.gene[0]:.3f})')
    def feu(s,k,t):
        a,b=s.coups[k][:2]; return float(np.clip((t-a+.04)/.05,0,1)*np.clip((b+.22-t)/.14,0,1))
    def pose(s,im,t):
        im=im.copy(); b=(0,0,720,s.y+s.h+60); im.paste(s.bande(im.crop(b),t),(0,0)); return im
    def bande(s,im,t):
        T=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(T); H=Image.new('RGBA',im.size,(0,0,0,0)); g=ImageDraw.Draw(H); lum=0
        x=s.x+(s.w-(sum(s.pas)+s.ec*(len(s.ch)-1)) if s.droite and s.ch else 0)
        for k,c in enumerate(s.ch):
            u=s.feu(k,t); lum=max(lum,u); fait=t>s.coups[k][1]; r=.85 if fait or len(s.ch)==1 else .40; col=tuple(int(BLANC[i]*(1-u)+VERT_[i]*u) for i in range(3)); al=int(255*(r+(1-r)*u))
            d.text((x,s.y-(12 if s.duo else 22*s.hn/92)),c,font=s.F,fill=(*col,al))
            if u>.02: g.text((x,s.y-(12 if s.duo else 22*s.hn/92)),c,font=s.F,fill=(*VERT_,int(170*u)))
            x+=s.pas[k]+s.ec
        for i,l in enumerate(s.lignes): d.text((s.x+s.dx+(s.w-s.dx-s.f.getlength(l) if s.droite else 0),s.y+s.hn+i*s.il+((1+(46-s.taille)*.6) if s.duo else -6)),l,font=s.f,fill=(*BLANC,235))
        o=T.split()[3].filter(ImageFilter.GaussianBlur(7)).point(lambda v:min(255,int(v*1.1))); im.paste((3,3,12),(0,0),o.point(lambda v:int(v*.75)))   # ombre : reste lisible si le corps passe derrière
        if lum>.02: im.paste(Image.new('RGB',im.size,VERT_),(0,0),H.split()[3].filter(ImageFilter.GaussianBlur(14)))
        im.paste(T.convert('RGB'),(0,0),T.split()[3]); return im
