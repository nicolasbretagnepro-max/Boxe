"""Efface les images d'un geste entre deux instants, pour ne recalculer que celles-là. python refais.py <geste> <début> <fin> puis filmF.py <geste>"""
import sys,json,os
c,a,b=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]); D=f'out/F_{c}/'; T=json.load(open(D+'plan.json'))['t']; n=0
for i,t in enumerate(T):
    f=f'{D}{i:04d}.png'
    if a<=t<=b and os.path.exists(f): os.remove(f); n+=1
print(c,n,'images effacées entre',a,'et',b,'s')
