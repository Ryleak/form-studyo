import json,os,numpy as np,trimesh
from PIL import Image
D=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'za')
def yukle(ad):
    j=json.load(open(f'{D}/{ad}.json',encoding='utf8')); b=np.fromfile(f'{D}/{ad}.bin',np.float32).reshape(-1,3)
    return {x['ad']:x for x in j if x['n']>0 and x['bb'][0] is not None},b
K,KB=yukle('Muscular'); I,IB=yukle('Skeletal'); R,RB=yukle('Regions')
def mesh(ad,kume=None):
    """agirliklastirilmis mesh + yuz basina tendon mu"""
    t,b=(K,KB) if kume is None else kume
    x=t[ad]; v=b[x['off']:x['off']+x['n']].astype(float)
    ten=np.zeros(x['n']//3,bool)
    for s,c,m in x.get('grup',[]):
        if m is not None and m<len(x['mat']) and x['mat'][m]=='Tendon': ten[s//3:(s+c)//3]=True
    u,inv=np.unique(np.round(v,3),axis=0,return_inverse=True); f=inv.reshape(-1,3)
    ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])
    return u,f[ok],ten[ok]
def ciz(parcalar,dosya,yonler=((0,0,1),(1,0,0),(0,0,-1)),W=420,H=1000,merkez=(0,87,0),boy=180,ao=None):
    """parcalar: (v,f,renk[f,3] ya da renk)"""
    V=[];F=[];C=[];n=0
    for v,f,c in parcalar:
        V.append(v);F.append(f+n);n+=len(v);c=np.asarray(c,float);C.append(np.broadcast_to(c,(len(f),3)) if c.ndim==1 else c)
    V=np.vstack(V);F=np.vstack(F);C=np.vstack(C)
    m=trimesh.Trimesh(V,F,process=False); vn=m.vertex_normals; R_=trimesh.ray.ray_pyembree.RayMeshIntersector(m) if trimesh.ray.has_embree else m.ray
    out=[]
    for y in yonler:
        y=np.array(y,float);y/=np.linalg.norm(y);sag=np.cross([0,1,0],y);sag/=np.linalg.norm(sag);yuk=np.cross(y,sag)
        gx,gy=np.meshgrid((np.arange(W)-W/2)*boy/H,-(np.arange(H)-H/2)*boy/H)
        o=np.array(merkez)+gx.reshape(-1,1)*sag+gy.reshape(-1,1)*yuk+y*200
        loc,ir,it=m.ray.intersects_location(o,np.broadcast_to(-y,o.shape),multiple_hits=False)
        bary=trimesh.triangles.points_to_barycentric(V[F[it]],loc); N=(vn[F[it]]*bary[...,None]).sum(1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
        N*=np.sign((N@y))[:,None]
        l1=sag*.5+yuk*.7+y*.6;l1/=np.linalg.norm(l1);l2=-sag*.8+yuk*.1+y*.4;l2/=np.linalg.norm(l2)
        s=.18+.75*np.clip(N@l1,0,1)+.25*np.clip(N@l2,0,1)
        im=np.full((H*W,3),.1);im[ir]=C[it]*s[:,None]
        out.append(im.reshape(H,W,3))
    Image.fromarray((np.clip(np.hstack(out),0,1)**.8*255).astype(np.uint8)).save(dosya)
