from ortakla import *
import re,open3d as o3d
P=[];N=[]
for a in R:
    if re.search(r'j$|Hair|lash|Pubic|Cross|Hairs_of|Nail|Perionyx|digits',a): continue
    v,f,_=mesh(a,(R,RB))
    if v[:,1].max()<143 or v[:,1].min()<130: continue
    if a.endswith('r'): f=f[:,::-1]
    m=trimesh.Trimesh(v,f,process=False)
    e=np.sort(m.edges,1);u,c=np.unique(e,axis=0,return_counts=True);sn=np.unique(u[c==1])
    p,fi=trimesh.sample.sample_surface(m,int(m.area*140),seed=1)
    n=m.face_normals[fi]
    if len(sn):
        from scipy.spatial import cKDTree
        esik=.10 if re.search('auric|helix|trag|conch|scapha|Lobule|lip|Labial|Phil|Oral|Orbit|Nasal|nas|lid',a,re.I) else .32
        d,_=cKDTree(v[sn]).query(p);k=d>esik;p=p[k];n=n[k]
    P.append(p);N.append(n)
rng=np.random.default_rng(1)
for s_ in (-1,1):
    n=rng.normal(size=(60000,3));n/=np.linalg.norm(n,axis=1,keepdims=True);n=n[(n[:,2]>.55)&(abs(n[:,1])<.62)];P.append(n*1.25+[s_*3.1,159.45,6.5]);N.append(n)
P=np.vstack(P);N=np.vstack(N);print(len(P))
pc=o3d.geometry.PointCloud(o3d.utility.Vector3dVector(P));pc.normals=o3d.utility.Vector3dVector(N)
g,den=o3d.geometry.TriangleMesh.create_from_point_cloud_poisson(pc,depth=8,scale=1.05)
g=g.filter_smooth_taubin(8);g=g.simplify_quadric_decimation(16000)
V=np.asarray(g.vertices);F=np.asarray(g.triangles)
m=trimesh.Trimesh(V,F);m=max(m.split(only_watertight=False),key=lambda x:len(x.faces));V,F=m.vertices,m.faces
# simetrik yap gerekmez; kaynak zaten simetrik
import scipy.sparse as sp
from embreex import rtcore_scene; from embreex.mesh_construction import TriangleMesh
sc=rtcore_scene.EmbreeScene();TriangleMesh(sc,np.asarray(m.triangles,np.float32));fn=m.face_normals;cc=m.triangles_center;gor=np.zeros(len(cc),bool);r_=np.random.default_rng(5)
for _ in range(96):
    d=r_.normal(size=3);d[1]=abs(d[1])*.6-.15;d/=np.linalg.norm(d);on=abs(fn@d)>.12
    t=sc.run((cc+d*60).astype(np.float32),np.tile(-d,(len(cc),1)).astype(np.float32),query='DISTANCE');h_=on&(t>60-.12);gor|=h_;ters_=locals().get('ters_',0)+np.where(h_,np.sign(fn@d),0)
vg=np.zeros(len(m.vertices),bool);vg[m.faces[gor]]=True;gor=(vg[m.faces].sum(1)>=2)
print('once',gor.sum(),(fn*(cc-[0,158,-1])).sum(1).min(),((fn*(cc-[0,158,-1])).sum(1)>0).mean());m.update_faces(gor);m=max(m.split(only_watertight=False),key=lambda x:len(x.faces));trimesh.repair.fill_holes(m);V=np.array(m.vertices);F=np.array(m.faces);print('yuz',len(gor),gor.sum(),len(F))
e=m.edges_sorted;u,ii,c=np.unique(e,axis=0,return_index=True,return_counts=True);b=m.edges[ii[c==1]];b=b[(V[b][:,:,1]>163.5).all(1)]
import networkx as nx
for k_ in nx.connected_components(nx.Graph([tuple(x) for x in b])):
    k_=list(k_);bb=b[np.isin(b[:,0],k_)];print('kapak',len(bb),V[k_].mean(0).round(1));V=np.vstack([V,V[k_].mean(0)]);F=np.vstack([F,np.c_[bb[:,1],bb[:,0],np.full(len(bb),len(V)-1)]])
m=trimesh.Trimesh(V,F);m.remove_unreferenced_vertices();V=np.array(m.vertices);F=np.array(m.faces);e=m.edges_unique;A=sp.csr_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(V),)*2)
A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A;k=np.clip((V[:,1]-(165.5-.35*np.clip(-V[:,2],0,12)))/2,0,1)[:,None]
print('acik kenar',(np.unique(np.sort(m.edges,1),axis=0,return_counts=True)[1]==1).sum())
for _ in range(80):
    V=V+k*.6*(A@V-V);V=V-k*.62*(A@V-V)
t_=V[F]-V.mean(0)
if np.einsum('ij,ij->i',t_[:,0],np.cross(t_[:,1],t_[:,2])).sum()<0:F=F[:,::-1];print('cevrildi')
np.savez('../kafa.npz',v=V,F=F);print(V.min(0),V.max(0))
ciz([(V,F,[.8,.78,.75])],'../kafa.png',merkez=(0,157,0),boy=34,W=600,H=600,yonler=((0,0,1),(.7,.1,1),(1,0,0)))
