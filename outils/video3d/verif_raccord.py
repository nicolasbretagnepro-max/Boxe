# saut au raccord de chaque vidéo : écart dernière -> première image, dans la vue corps, comparé au plus grand écart entre deux images voisines du repos
import sys,subprocess,numpy as np,glob,os
from concurrent.futures import ThreadPoolExecutor
def f(p):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-vf','crop=720:800:0:60,scale=180:200,format=gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,200,180).astype(float)
    m=lambda x,y:np.sort(np.abs(x-y).ravel())[-400:].mean()   # les 400 pixels qui changent le plus
    d=[m(a[i],a[i+1]) for i in range(len(a)-1)]; return os.path.basename(p)[:-4],m(a[-1],a[0]),float(np.mean(d[-3:]+d[:3])),max(d)
fs=sys.argv[1:] or sorted(glob.glob('../../public/videos/*.mp4'))
with ThreadPoolExecutor(3) as ex:
    for n,j,v,x in sorted(ex.map(f,fs),key=lambda r:-(r[1]-r[2])): print(f'{n:24s} raccord {j:5.1f}  voisines {v:5.1f}  maxi {x:5.1f}')
