cd "$(dirname "$0")"; c=$1
mkdir -p /tmp/br_${c}_tq /tmp/br_${c}_prof /tmp/br_${c}_top; rm -f /tmp/br_${c}_{tq,prof,top}/*.png; env/bin/python brouillon.py $c > /tmp/br_$c.log 2>&1
env/bin/python - $c <<'P'
import sys,glob,os; from PIL import Image
c=sys.argv[1]; D={v:sorted(glob.glob(f'/tmp/br_{c}_{v}/*.png')) for v in('tq','prof','top')}; n=min(map(len,D.values())); O=f'/tmp/br_{c}_m/'; os.makedirs(O,exist_ok=True)
seq=[0]*8+list(range(0,n,3))+[n-1]*8+[0]*2+list(range(0,n))+[n-1]*8
for k,i in enumerate(seq):
    S=Image.new('RGB',(1440,720))
    for j,v in enumerate(('tq','prof','top')): S.paste(Image.open(D[v][i]).convert('RGB'),(j*480,0))
    S.save(f'{O}{k:04d}.png')
for f in sorted(glob.glob(O+'*.png'))[len(seq):]: os.remove(f)
P
ffmpeg -v error -y -framerate 24 -i /tmp/br_${c}_m/%04d.png -c:v libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart w/brouillon-$c.mp4; ls -la w/brouillon-$c.mp4
