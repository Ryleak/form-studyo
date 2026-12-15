# 3. asama: normal + golgeleme dokusu, sonra glb
import pickle,numpy as np,time,json,struct,trimesh
from PIL import Image
from scipy.spatial import cKDTree
from embreex import rtcore_scene; from embreex.mesh_construction import TriangleMesh
D=pickle.load(open('../dusuk.pkl','rb'));V,N,F,UV=D['V'],D['N'],D['F'],D['UV'];RES=2048
def sahne(V,F): s=rtcore_scene.EmbreeScene();TriangleMesh(s,V[F].astype(np.float32));return s
run=lambda s,o,d:s.run(o.astype(np.float32),d.astype(np.float32),query='DISTANCE')
t0=time.time()
# texel -> ucgen: uv uzayinda isin
def raster(R):
    P=np.c_[UV,np.zeros(len(UV))].astype(np.float32)
    s=rtcore_scene.EmbreeScene();TriangleMesh(s,P[F])
    g=(np.arange(R)+.5)/R;x,y=np.meshgrid(g,g);o=np.c_[x.ravel(),y.ravel(),np.ones(R*R)];r=s.run(o.astype(np.float32),np.broadcast_to([0,0,-1.],o.shape).astype(np.float32).copy(),query='INTERSECT',output=True)
    pr=np.asarray(r['primID']);k=np.where(pr>=0)[0];u=np.asarray(r['u'])[k];v=np.asarray(r['v'])[k];b=np.c_[1-u-v,u,v]
    return k,pr[k],b
def yuzey(R):
    k,t,b=raster(R);p=(V[F[t]]*b[...,None]).sum(1);n=(N[F[t]]*b[...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True);return k,t,b,p,n
k,t,b,p,n=yuzey(RES);print('texel',len(k),time.time()-t0)
pid=D['pid'][F[t][:,0]];H=n.copy();HP=p.copy()
for i,pr in enumerate(D['par']):
    s=np.where(pid==i)[0]
    if not len(s):continue
    sc=sahne(pr['v'],pr['f']);r=sc.run((p[s]+n[s]*.35).astype(np.float32),(-n[s]).astype(np.float32),query='INTERSECT',output=True)
    pi=np.asarray(r['primID']);tf=np.asarray(r['tfar']);ok=(pi>=0)&(tf<.8);u=np.asarray(r['u']);v=np.asarray(r['v'])
    q=s[ok];bb=np.c_[1-u-v,u,v][ok];hn=(pr['n'][pr['f'][pi[ok]]]*bb[...,None]).sum(1);hn/=np.linalg.norm(hn,axis=1,keepdims=True)+1e-9
    iyi=(hn*n[q]).sum(1)>.25;H[q[iyi]]=hn[iyi];HP[q]=p[q]+n[q]*.35-n[q]*tf[ok][:,None]
    nk=s[~ok]
    if len(nk):
        d,j=cKDTree(pr['v']).query(p[nk]);hn=pr['n'][j];iyi=((hn*n[nk]).sum(1)>.4)&(d<.8);H[nk[iyi]]=hn[iyi]
print('normal',time.time()-t0)
# teget cerceve: three.js turev cercevesiyle ayni (q1perp*st0.x + q0perp*st1.x)
e1=V[F[:,1]]-V[F[:,0]];e2=V[F[:,2]]-V[F[:,0]];d1=UV[F[:,1]]-UV[F[:,0]];d2=UV[F[:,2]]-UV[F[:,0]]
det=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0];det=np.where(abs(det)<1e-14,1e-14,det)
Tu=(e1*d2[:,1:2]-e2*d1[:,1:2])/det[:,None];Tv=(e2*d1[:,0:1]-e1*d2[:,0:1])/det[:,None]
# cozum: perturbe n = normalize(T*mx + B*my + N*mz), T,B N'ye dik; kovaryant taban
Tn=Tu[t];Bn=Tv[t]
c1=np.cross(Bn,n);c2=np.cross(n,Tn);sg=np.sign((np.cross(Tn,Bn)*n).sum(1))[:,None]
T=c1*sg;B=c2*sg;m=np.sqrt(np.maximum((T*T).sum(1),(B*B).sum(1)))[:,None]+1e-12;T/=m;B/=m
# H = a T + b B + c N  -> coz
M=np.stack([T,B,n],2);detM=np.linalg.det(M);M[abs(detM)<.02]=np.eye(3);x=np.linalg.solve(M,H[...,None])[...,0]
x[abs(detM)<.02]=[0,0,1];x/=np.linalg.norm(x,axis=1,keepdims=True);x[x[:,2]<.15]=[0,0,1]
# golgeleme (1024)
R2=1024;k2,t2,b2,p2,n2=yuzey(R2);ST=sahne(D['TV'],D['TF'])
# yuzey noktasi hi-res'e tasinsin
pm=np.zeros((RES*RES,3));ma=np.zeros(RES*RES,bool);pm[k]=HP;ma[k]=True;nm=np.zeros((RES*RES,3));nm[k]=H
yy,xx=np.divmod(k2,R2);kk=(yy*2)*RES+xx*2;o=np.where(ma[kk][:,None],pm[kk],p2);nh=np.where(ma[kk][:,None],nm[kk],n2)
TFN=trimesh.Trimesh(D['TV'],D['TF'],process=False);TFN=np.cross(D['TV'][D['TF'][:,1]]-D['TV'][D['TF'][:,0]],D['TV'][D['TF'][:,2]]-D['TV'][D['TF'][:,0]]);ao=np.zeros(len(k2));S=64;rng=np.random.default_rng(0)
for _ in range(S):
    r=rng.normal(size=nh.shape);r/=np.linalg.norm(r,axis=1,keepdims=True);d=nh+r*.98;d/=np.linalg.norm(d,axis=1,keepdims=True)
    r_=ST.run((o+nh*.12).astype(np.float32),d.astype(np.float32),query='INTERSECT',output=True);tf=np.asarray(r_['tfar']).copy();pi_=np.asarray(r_['primID']);ar=(pi_<0)|((TFN[np.maximum(pi_,0)]*d).sum(1)>0);tf[ar]=99
    ao+=np.clip(tf/9,0,1)**.6
ao/=S;print('ao',time.time()-t0,ao.mean())
from scipy import ndimage as nd
def doldur(img,mask,it=6):
    i=nd.distance_transform_edt(~mask,return_distances=False,return_indices=True);return img[i[0],i[1]]
A=np.zeros((R2,R2));mk=np.zeros((R2,R2),bool);A.ravel()[k2]=ao;mk.ravel()[k2]=True;A=doldur(A,mk);A=nd.gaussian_filter(A,.8)
A=np.asarray(Image.fromarray(A.astype(np.float32)).resize((RES,RES),Image.BICUBIC))
NX=np.zeros((RES*RES,3));NX[:]=[0,0,1];NX[k]=x;mk=np.zeros(RES*RES,bool);mk[k]=True;NX=doldur(NX.reshape(RES,RES,3),mk.reshape(RES,RES))
A=.28+.72*np.clip(np.nan_to_num(A,nan=1.),0,1);NX=np.nan_to_num(NX)
im=np.dstack([NX[...,0]*.5+.5,NX[...,1]*.5+.5,A]);im=(np.clip(im,0,1)*255).round().astype(np.uint8)
Image.fromarray(im).save('../kas-doku.png');Image.fromarray(im).save('../kas-doku.jpg',quality=86,subsampling=0,optimize=True)
np.save('../ao.npy',A);print(time.time()-t0)
