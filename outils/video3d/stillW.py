"""stillW.py <F|R|N> <temps,…> <échelle> <échantillons> : images fixes, trois vues"""
import sys,time; from lookW import *; import hook as clip; from PIL import Image
k=sys.argv[1]; ts=[float(x) for x in sys.argv[2].split(',')]; q=float(sys.argv[3]); spp=int(sys.argv[4]); os.makedirs('w',exist_ok=True)
sc=reset(); cycles(sc,spp,720,1280); F=buildW(sc,'hook',clip,k); A=activation(clip,ts)
c1=cam(sc,(.95,-5.,1.3),(-.03,-.02,.915),84); c2=cam(sc,(1.75,-2.15,.62),(.06,-.12,.125),122); c3=cam(sc,(0,0,1),(0,0,0),80); c3.location=(.045,-.13,6); c3.rotation_euler=(0,0,np.pi); c3.data.lens=140
for i,t in enumerate(ts):
    t0=time.time(); o=clip.pose(t)[1]; F.set(o,t); F.act(A[i]); im=Image.new('RGB',(int(720*q),int(1280*q)),DIV[k])
    for c,(w,h),pos in((c1,(720,816),(0,0)),(c2,(357,458),(0,822)),(c3,(357,458),(363,822))):
        sc.camera=c; sc.render.resolution_x=int(w*q); sc.render.resolution_y=int(h*q); g=f'/tmp/w{k}.png'; sc.render.filepath=g; bpy.ops.render.render(write_still=True); im.paste(Image.open(g).convert('RGB'),(int(pos[0]*q),int(pos[1]*q)))
    im.save(f'w/{k}_{i}.png'); print(k,t,round(time.time()-t0,1),flush=True)
