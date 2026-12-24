import sys; from hook import *
print('  t  talAV pivAV talAR orAR  poids  genAV genAR  bassin thorax ecart coude  hCoude poing(droite,avant,haut) tete(avant,haut) rotHancheG over')
for t in [0,.25,.33,.4,.47,.52,.56,.6,.65,.72,.78,.9,1.0,1.2]:
    P,o=pose(t); f=o['fistL']
    print(f"{t:4.2f} {P['lfh']*100:4.1f} {P['lfa']-15:+5.0f} {P['rfh']*100:4.1f} {P['rfa']:5.0f} {o['w']*100:5.0f}  {o['kneeL']:5.0f} {o['kneeR']:5.0f}  {P['pel']-40:+5.0f} {P['tho']-42:+5.0f} {P['pel']-40-P['tho']+42:+5.0f} {o['elbL']:5.0f} {(o['EL'][2]-o['SL'][2])*100:+6.1f}  ({-f[0]:+.2f},{-f[1]:+.2f},{f[2]:.2f}) ({-o['head'][1]:+.2f},{o['head'][2]:.2f}) {o['hiprotL']:+5.0f} {max(o['overL'],o['overR']):+.3f}")
