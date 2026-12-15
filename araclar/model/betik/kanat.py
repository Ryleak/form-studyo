# Son rotus: kanat, teres ve yan govde kaslari kola yalniz koltuk altindaki yapisma yerinde baglanir.
# Dinlenmede kol govdeye yakin durdugu icin en yakin yuzeyden gelen agirlik bu kaslari dirsege kadar
# kola yapistirir; kol acilinca govde ile kol arasinda perde gibi gerilirler.
import json,struct,sys
import numpy as np
YOL='public/modeller/sporcu.glb'
b=bytearray(open(YOL,'rb').read());n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bas=28+n
def dizi(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]
    k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];ad=v.get('byteStride',np.dtype(t).itemsize*k)
    return np.ndarray((a['count'],k),t,b,bas+v.get('byteOffset',0)+a.get('byteOffset',0),(ad,np.dtype(t).itemsize))
p=j['meshes'][0]['primitives'][0]['attributes'];P=dizi(p['POSITION']);J=dizi(p['JOINTS_0']);W=dizi(p['WEIGHTS_0']);K=dizi(p['_VERI'])[:,0]
ad=[j['nodes'][i]['name'] for i in j['skins'][0]['joints']]
m=P*(1.7304/P[:,1].max())  # yaklasik metre
kol=np.array([any(x in a for x in('upperarm','lowerarm','hand')) for a in ad])
KAS={'kanat':6,'teres':12,'serratus':3,'oblik':4,'infra':11,'gogus':2}
if '-v' in sys.argv:
    for a,i in KAS.items():
        s=K==i;w=(W*kol[J]).sum(1)/255
        for y in np.arange(.95,1.5,.05):
            q=s&(m[:,1]>=y)&(m[:,1]<y+.05)
            if q.any():print(a,round(y,2),q.sum(),'kol ort',w[q].mean().round(2),'max',w[q].max().round(2),'x',m[q,0].max().round(3))
    sys.exit()
def yum(x,a,c):
    t=np.clip((x-a)/(c-a),0,1);return t*t*(3-2*t)
s3=ad.index('spine_03');deg=0
for a,(alt,ust) in {'kanat':(1.2,1.35),'teres':(1.22,1.33)}.items():
    for i in np.where(K==KAS[a])[0]:
        w=W[i].astype(float);k=kol[J[i]];top=w[k].sum()
        if top==0:continue
        yeni=w.copy();yeni[k]*=yum(m[i,1],alt,ust);acik=top-yeni[k].sum()
        if acik<.5:continue
        d=(~k)&(w>0)
        if d.any():yeni[d]+=acik*w[d]/w[d].sum()
        else:
            # Butun agirlik koldaysa en kucuk yuva govdeye verilir.
            q=int(np.argmin(yeni));J[i,q]=s3;acik+=yeni[q];yeni[q]=acik
        y=np.round(yeni).astype(int);y[int(np.argmax(y))]+=255-y.sum();W[i]=y;deg+=1
open(YOL,'wb').write(b);print('degisen kose',deg)
