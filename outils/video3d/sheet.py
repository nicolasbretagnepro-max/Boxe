import sys,glob; from PIL import Image
fs=sorted(glob.glob(sys.argv[1])); n=int(sys.argv[3]) if len(sys.argv)>3 else 8; fs=fs[::max(1,len(fs)//n)][:n]; w=int(sys.argv[4]) if len(sys.argv)>4 else 270; h=w*16//9; c=int(sys.argv[5]) if len(sys.argv)>5 else 8
S=Image.new('RGB',(w*min(c,len(fs)),h*((len(fs)+c-1)//c)))
for i,f in enumerate(fs): S.paste(Image.open(f).convert('RGB').resize((w,h)),(i%c*w,i//c*h))
S.save(sys.argv[2])
