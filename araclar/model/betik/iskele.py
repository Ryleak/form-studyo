import os, numpy as np; from glb import oku
j,acc,W,P=oku(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../kaynak/iskelet-cc0.glb'))
sk=j['skins'][0]; ad=[j['nodes'][i]['name'] for i in sk['joints']]
EB={j['nodes'][i]['name']:(j['nodes'][P[i]]['name'] if i in P else None) for i in sk['joints']}
JP={j['nodes'][i]['name']:W(i)[:3,3]*100 for i in sk['joints']}
IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
if __name__=='__main__':
    for a in ad: print(a,EB[a],JP[a].round(1))
    for n in j['nodes']:
        if 'mesh' in n: print(n['name'],n.get('skin'),[ (x['name']) for x in [j['meshes'][n['mesh']]]])
