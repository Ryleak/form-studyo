import pickle,numpy as np,json,struct,sys,shutil
from liste import L
D=pickle.load(open('../dusuk.pkl','rb'));O=.0104;Q=1.9;V=D['V']*O;N=D['N'];W=D['W'];ad=D['ad'];J={k:v*O for k,v in D['J'].items()};uc={k:v*O for k,v in D['uc'].items()}
ky=D['kay']*O
for k in list(uc):uc[k]=uc[k]+ky if k.endswith('_l') else uc[k]
yb=V[:,1].min();V[:,1]-=yb
for k in J:J[k]=J[k]-[0,yb,0]
J['Root']=np.zeros(3)
import iskele as M
EB=dict(M.EB);adlar=[a for a in ad]
J2={};
for a in ad:
    J2[a]=J[a] if a in J else J[a[:-2]+'_l']*[-1,1,1]
def yum(x,a,b):return np.clip((x-a)/(b-a),0,1)
yeni=[]
for t in 'lr':
    for a in('upperarm','lowerarm'):
        for i in(1,2):n=f'{a}_twist_0{i}_{t}';yeni.append(n);EB[n]=f'{a}_{t}';J2[n]=J2[f'{a}_{t}']
adlar+=yeni;W=np.c_[W,np.zeros((len(W),len(yeni)))];ix={a:i for i,a in enumerate(adlar)}
def t_(a,b):d=J2[b]-J2[a];return ((V-J2[a])@d)/(d@d)
for s in 'lr':
    w=W[:,ix['upperarm_'+s]].copy();t=t_('upperarm_'+s,'lowerarm_'+s);a=yum(t,.05,.35);b=yum(t,.35,.7)
    W[:,ix['upperarm_twist_01_'+s]]=w*(1-a);W[:,ix['upperarm_twist_02_'+s]]=w*a*(1-b);W[:,ix['upperarm_'+s]]=w*a*b
    w=W[:,ix['lowerarm_'+s]].copy();t=t_('lowerarm_'+s,'hand_'+s);a=yum(t,.12,.5);b=yum(t,.5,.9)
    W[:,ix['lowerarm_'+s]]=w*(1-a);W[:,ix['lowerarm_twist_01_'+s]]=w*a*(1-b);W[:,ix['lowerarm_twist_02_'+s]]=w*a*b
js=np.argsort(-W,1)[:,:4];ws=np.take_along_axis(W,js,1);ws/=ws.sum(1,keepdims=True);wi=np.floor(ws*255).astype(int);wi[:,0]+=255-wi.sum(1);js=np.where(wi>0,js,0)
par=D['par'];kid=np.array([p['kid'] for p in par])[D['pid']];tur=np.array([p['tur'] for p in par])[D['pid']]
veri=np.c_[kid,np.round(np.clip(D['T'],0,1)*255),tur,np.zeros(len(V))].astype(np.uint8)
bufs=[];bv=[];ac=[]
def ek(a,ct,tp,norm=False,target=34962,mm=False):
    b=a.tobytes();o=sum(len(x) for x in bufs);b+=b'\0'*(-len(b)%4);bufs.append(b);v={'buffer':0,'byteOffset':o,'byteLength':a.nbytes}
    if target:v['target']=target
    if target==34962:v['byteStride']=a.nbytes//len(a)
    bv.append(v);c={'bufferView':len(bv)-1,'componentType':ct,'count':len(a),'type':tp}
    if norm:c['normalized']=True
    if mm:c['min']=a.min(0)[:3].tolist();c['max']=a.max(0)[:3].tolist()
    ac.append(c);return len(ac)-1
pad=lambda a:np.c_[a,np.zeros(len(a),a.dtype)]
at={'POSITION':ek(pad(np.round(V/Q*32767).astype(np.int16)),5122,'VEC3',True,mm=True),'NORMAL':ek(pad(np.round(N*127).astype(np.int8)),5120,'VEC3',True),
'TEXCOORD_0':ek(np.round(np.clip(D['UV'],0,1)*65535).astype(np.uint16),5123,'VEC2',True),'JOINTS_0':ek(js.astype(np.uint8),5121,'VEC4'),'WEIGHTS_0':ek(wi.astype(np.uint8),5121,'VEC4',True),'_VERI':ek(veri,5121,'VEC4')}
F=D['F'];ind=ek(F.ravel().astype(np.uint16 if len(V)<65536 else np.uint32),5123 if len(V)<65536 else 5125,'SCALAR',target=34963)
ib=[]
for a in adlar:m=np.eye(4);m[:3,:3]*=Q;m[:3,3]=-J2[a];ib.append(m.T.ravel())
ibi=ek(np.array(ib,np.float32),5126,'MAT4',target=None)
nodes=[]
for a in adlar:
    e=EB[a];e=None if e not in ix else e;p=J2[a]-(J2[e] if e else 0);n={'name':a,'translation':[round(float(x),5) for x in p]};c=[ix[b] for b in adlar if EB[b]==a]
    if c:n['children']=c
    nodes.append(n)
nodes.append({'name':'sporcu','mesh':0,'skin':0})
n=len(adlar)
lis='Derived from Z-Anatomy (CC BY-SA 4.0) and BodyParts3D, (c) The Database Center for Life Science; skin weights, hands and feet from MakeHuman/MPFB (CC0). This file: CC BY-SA 4.0.'
g={'asset':{'version':'2.0','copyright':lis},'extensionsUsed':['KHR_mesh_quantization'],'extensionsRequired':['KHR_mesh_quantization'],'scene':0,'scenes':[{'nodes':[ix['Root'],n]}],'nodes':nodes,
'meshes':[{'name':'sporcu','primitives':[{'attributes':at,'indices':ind,'material':0}]}],'materials':[{'name':'kas','pbrMetallicRoughness':{'metallicFactor':0}}],'skins':[{'joints':list(range(n)),'inverseBindMatrices':ibi,'skeleton':ix['Root']}],'accessors':ac,'bufferViews':bv}
B=b''.join(bufs);g['buffers']=[{'byteLength':len(B)}];js_=json.dumps(g,separators=(',',':')).encode();js_+=b' '*(-len(js_)%4)
import os;R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../')
open(R+'public/modeller/sporcu.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(js_)+len(B))+struct.pack('<II',len(js_),0x4E4F534A)+js_+struct.pack('<II',len(B),0x004E4942)+B)
shutil.copy('../kas-doku.jpg',R+'public/modeller/sporcu-doku.jpg')
open('../kaslar.json','w',encoding='utf8').write(json.dumps([[i+1,a,b,c] for i,(a,b,c,_) in enumerate(L)],ensure_ascii=False))
open('../dinlenme.json','w').write(json.dumps({a:[round(float(x),4) for x in J2[a]] for a in adlar}))
print('boy',V[:,1].max(),'kose',len(V),'ucgen',len(F),'MB',(len(B)+len(js_))/1e6)
