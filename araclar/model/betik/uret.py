from hazirla import *
import fast_simplification as fs, xatlas, struct, json, time
from embreex import rtcore_scene; from embreex.mesh_construction import TriangleMesh
H=pickle.load(open('../hazir.pkl','rb'));PR=H['P'];J=H['J'];kay=H['kay'];np.random.seed(3)
def sahne(V,F):
    s=rtcore_scene.EmbreeScene();TriangleMesh(s,V[F].astype(np.float32));return s
def isin(s,o,d,uz=None):
    r=s.run(o.astype(np.float32),d.astype(np.float32),query='DISTANCE');return r
def yarikure(n,k):
    o=[]
    for _ in range(k):
        r=np.random.normal(size=n.shape);r/=np.linalg.norm(r,axis=1,keepdims=True);x=n+r*.98;o.append(x/np.linalg.norm(x,axis=1,keepdims=True))
    return o
def birles(ps):
    V=[];F=[];n=0
    for v,f in ps:V.append(v);F.append(f+n);n+=len(v)
    return np.vstack(V),np.vstack(F)
def ayna(v,f): return v*[-1,1,1],f[:,::-1]
IXL=lambda *a:[ix[x] for x in a]
el=[i for a,i in ix.items() if a.endswith('_l') and a.split('_')[0] in('hand','index','middle','ring','pinky','thumb')]
ay=[i for a,i in ix.items() if a in('foot_l','ball_l')]
# --- tendonlari bilek/ayakta kes, topuk kirisini tendon yap
for p in PR:
    if 'Calcaneal' in p['ad']:p['ten'][:]=1
    if p['tur']==0:
        w=p['W'][:,el].sum(1)+np.where(p['v'][:,1]<9.5,p['W'][:,ay].sum(1),0)
        if 'Calcaneal' in p['ad']:w=w*0+(p['v'][:,1]<3.5)
        k=w<.5;f=p['f'][k[p['f']].all(1)];u,i=np.unique(f,return_inverse=True)
        for a in('v','W','ten'):p[a]=p[a][u]
        p['f']=i.reshape(-1,3)
PR=[p for p in PR if len(p['f'])>20]
kv,kf=birles([(p['v'],p['f']) for p in PR]);kv,kf=birles([(kv,kf),ayna(kv,kf)]);SK=sahne(kv,kf)
# --- dolgu govde + el + ayak derisi (MPFB yuzeyi)
v=buyut(np.where(bv[:,:1]>=0,bv,bv*[-1,1,1]),bW);v=np.where(bv[:,:1]>=0,v,v*[-1,1,1])
m=trimesh.Trimesh(v,bF,process=False);n=np.array(m.vertex_normals);L_=lap(bF,len(v))
ncom,lab=sp.csgraph.connected_components(L_)
for c_ in range(ncom):
    k_=lab==c_;ce=np.c_[np.sign(v[k_,0])*8*(v[k_,1]<86),v[k_,1],v[k_,0]*0-1]
    q_=(n[k_]*(v[k_]-ce)).sum();print('bilesen',k_.sum(),q_.round(1),v[k_][:,1].min().round(1),v[k_][:,1].max().round(1))
    if q_<0:n[k_]*=-1
s=np.clip(bW[:,el].sum(1)+bW[:,ay].sum(1),0,1)
el2=[ix[ad[i][:-2]+'_r'] for i in el+ay];s+=bW[:,el2].sum(1);s=yum(smooth(s,v,bF,4),.35,.95)
d=isin(SK,v+n*4,-n);d=np.where(d<12,d,5.0);ic=np.clip(d-4+1.0,.7,7.)
for _ in range(12):ic=np.maximum(ic,.5*ic+.5*(L_@ic))
t=v-n*ic[:,None];
for _ in range(6):t=.5*t+.5*(L_@t)
v=v*s[:,None]+t*(1-s[:,None])
# sol yari
f=bF[(v[bF][:,:,0]>=-.02).all(1)&(lab[bF[:,0]]==np.bincount(lab).argmax())]
hb=bW[:,ix['head']];f=f[(v[f][:,:,1]<147).any(1)&(hb[f].max(1)<.35)]
bW=np.where((np.array(bv[:,0])>=0)[:,None],kalcaAlani(bv,bW),bW)
deri=dict(v=v,f=f,W=bW,ten=np.ones(len(v)),kid=0,tur=2,ad='deri',s=s)
# --- kafa
h=np.load('../kafa.npz');hm=trimesh.Trimesh(h['v'],h['F']);hm=trimesh.intersections.slice_mesh_plane(hm,[1,0,0],[0,0,0]);hm.merge_vertices()
hv=np.array(hm.vertices);hf=np.array(hm.faces);hn=np.array(hm.vertex_normals);hW=agirlik(hv,('head','neck_01','spine_03','clavicle_l'))
kes=150.2-.32*np.clip(hv[:,2]+1,-12,6)*-1  # onde (cene alti) yuksek, ensede alcak
kes=151.6-.22*np.clip(hv[:,2]+2,-3,6)-1.3*np.clip(hv[:,2]-3.2,0,6)
alt=1-yum(hv[:,1],kes-1.2,kes+2.6);k2=hv[:,1]>kes-3.2
dk=isin(SK,hv+hn*3,-hn)-3;HL=lap(hf,len(hv))
# boyun etegi kaslarin icine gomulur: isin yatay ve eksene dogru atilir
ek_=np.c_[np.zeros(len(hv)),hv[:,1],-2.2+0*hv[:,0]];yn=ek_-hv;uz=np.linalg.norm(yn,axis=1,keepdims=True);yn/=uz+1e-9
dk=isin(SK,hv-yn*2,yn)-2+.9;dk=np.where((dk<9)&(dk>-1),np.clip(dk,.3,9),np.nan);bos=np.isnan(dk);dk=np.where(bos,3.,dk)
dk=np.minimum(dk,.75*uz[:,0])
for _ in range(6):dk=np.maximum(dk,.5*dk+.5*(HL@dk))
hv=hv+yn*(alt*dk)[:,None];hv[abs(np.array(hm.vertices)[:,0])<.02,0]=0
hW2=np.zeros_like(hW);a_=yum(hv[:,1],146,153);hW2[:,ix['head']]=a_;hW2[:,ix['neck_01']]=1-a_
hf=hf[k2[hf].all(1)];kafa=dict(v=hv,f=hf,W=hW2,ten=np.ones(len(hv)),kid=0,tur=2,ad='kafa')
PR+= [deri,kafa]
for p in PR:
    if p['ad']=='kafa':
        p['f'],o_=yonle(p['v'],p['f'])
        if .02<o_:print('yon',p['ad'],round(o_,2))
allv,allf=birles([(p['v'],p['f']) for p in PR]);TV,TF=birles([(allv,allf),ayna(allv,allf)]);ST=sahne(TV,TF)
# --- bukulmus pozlar: dinlenmede gizli ama harekette acilan yuzey atilmasin
import iskele as IS
def rx(a):a=np.radians(a);return np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]])
def rz(a):a=np.radians(a);return np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]])
POZLAR=[{'thigh_l':rz(18)@rx(-95),'calf_l':rx(105),'upperarm_l':rz(70),'lowerarm_l':rz(95)},
 {'thigh_l':rx(-72),'calf_l':rx(18),'upperarm_l':rx(-75)},
 {'thigh_l':rz(8)@rx(-45),'calf_l':rx(50),'clavicle_l':rz(18),'upperarm_l':rz(135)},
 {'thigh_l':rx(12),'calf_l':rx(70),'upperarm_l':rx(-60)@rz(45),'lowerarm_l':rx(-80)}]
YM=np.diag([-1.,1,1])
def donusum(P_):
    o={}
    def bul(a):
        if a in o:return o[a]
        if a.endswith('_r'):R,t=bul(a[:-2]+'_l');o[a]=(YM@R@YM,YM@t);return o[a]
        e=IS.EB.get(a)
        while e and e not in J:e=IS.EB.get(e)
        R,t=bul(e) if e else (np.eye(3),np.zeros(3))
        if a in P_:p=J[a];t=R@(p-P_[a]@p)+t;R=R@P_[a]
        o[a]=(R,t);return o[a]
    return [bul(a) if (a in J or a[:-2]+'_l' in J) else (np.eye(3),np.zeros(3)) for a in ad]
def pozla(v,W,T):
    o=np.zeros_like(v)
    for i,(R,t) in enumerate(T):
        w=W[:,i:i+1]
        if w.max()>1e-4:o+=w*(v@R.T+t)
    return o
DT=[donusum(P_) for P_ in POZLAR];PS=[]
for T in DT:
    a_,b_=birles([(pozla(p['v'],p['W'],T),p['f']) for p in PR]);a_,b_=birles([(a_,b_),ayna(a_,b_)]);PS.append(sahne(a_,b_))
    i_=len(PS)-1;r_=np.random.default_rng(4).random((len(PR),3))*.6+.35;rn=np.concatenate([np.tile(r_[k_],(len(p['f']),1)) for k_,p in enumerate(PR)]);rn=np.vstack([rn,rn])
    if i_<2:ciz([(a_,b_,rn)],f'../poz{i_}.png',merkez=(0,80,0),boy=55,W=500,H=500,yonler=((.3,-.3,-1),(.2,.1,1),(1,0,-.4)))
# --- sadelestir + gorunmeyeni at
def sade(v,f,hedef):
    if len(f)<=hedef: return v,f
    a,b=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=int(hedef),agg=4);return a.astype(float),b
dus=[];alan=0
for p in PR:
    v,f=p['v'],p['f'];u,i=np.unique(f,return_inverse=True);v=v[u];f=i.reshape(-1,3)
    if p['ad'] not in('kafa','deri'):v,f=sade(v,f,max(600,len(f)*.35))
    m=trimesh.Trimesh(v,f,process=False);fn=m.face_normals;c=m.triangles_center+fn*.06;g=np.zeros(len(f),bool)
    c=m.triangles_center
    gp=np.zeros(len(f),int);gn=np.zeros(len(f),int)
    for d in yarikure(fn,48):
        dik=(d*fn).sum(1)>.3;gp+=dik&(isin(ST,c+d*60,-d)>60-.45);gn+=dik&(isin(ST,c-d*60,d)>60-.45)
    ters=(gp==0)&(gn>=3);g=gp>=1
    if p['ad']!='kafa':
        Wd=p['W'][cKDTree(p['v']).query(v)[1]]
        for T,S_ in zip(DT,PS):
            mv=pozla(v,Wd,T);mm=trimesh.Trimesh(mv,f,process=False);fp=mm.face_normals;cp=mm.triangles_center
            for d in yarikure(fp,24):
                uygun=((d*fp).sum(1)>.3);g|=uygun&(isin(S_,cp+d*60,-d)>60-.45)
        ters&=~g
    if ters.mean()>.15:print('ters',p['ad'],ters.sum(),len(f))
    vg=np.zeros(len(v),bool);vg[f[g]]=True
    for _ in range(2 if p['tur']!=1 else 1):g=vg[f].any(1)&~ters;vg[f[g]]=True
    f=f[g]
    if p['tur']==0 and len(f):
        _,lb=sp.csgraph.connected_components(sp.csr_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(len(v),len(v))),directed=False)
        alan_=np.bincount(lb[f[:,0]],trimesh.Trimesh(v,f,process=False).area_faces,minlength=lb.max()+1);f=f[alan_[lb[f[:,0]]]>1.2]
    if len(f)<12: continue
    u,i=np.unique(f,return_inverse=True);v=v[u];f=i.reshape(-1,3);A=trimesh.Trimesh(v,f,process=False).area;dus.append([p,v,f,A])
    if p['tur']==0:alan+=A
L0=[]
for p,v,f,A in dus:
    hed={'kafa':7000,'deri':6500}.get(p['ad'],max(60,(38000 if p['tur']==0 else 38000*.5)*A/alan))
    if p['ad']=='deri':
        # dolgu kaba, el/ayak ince
        sn=p['s'][cKDTree(p['v']).query(v)[1]];ince=(sn[f]>.02).any(1);a=sade(v,f[~ince],1800);b=sade(v,f[ince],6000)
        for q_ in(a,b):
            u,i=np.unique(q_[1],return_inverse=True);L0.append((p,q_[0][u],i.reshape(-1,3)))
        continue
    v,f=sade(v,f,hed);u,i=np.unique(f,return_inverse=True);L0.append((p,v[u],i.reshape(-1,3)))
print('ucgen',sum(len(x[2]) for x in L0),{k:sum(len(x[2]) for x in L0 if x[0]['tur']==k) for k in(0,1,2)})
LV,LF=birles([(v,f) for _,v,f in L0]);pid=np.concatenate([np.full(len(v),i) for i,(_,v,_) in enumerate(L0)])
# kopuk normal: hi-res'ten
LN=np.zeros_like(LV);LW=np.zeros((len(LV),len(ad)));LT=np.zeros(len(LV))
for i,(p,v,f) in enumerate(L0):
    k=pid==i;pm=trimesh.Trimesh(p['v'],p['f'],process=False);p['n']=np.array(pm.vertex_normals)
    if p['ad']=='kafa':z=p['v'][:,0]<.03;p['n'][z,0]=0;p['n']/=np.linalg.norm(p['n'],axis=1,keepdims=True)+1e-9
    j=cKDTree(p['v']).query(v)[1];LW[k]=p['W'][j];LT[k]=p['ten'][j]
    LN[k]=trimesh.Trimesh(v,f,process=False).vertex_normals
    if p['ad']=='kafa':z=k&(LV[:,0]<.03);LN[z,0]=0;LV[z,0]=0
    if p['ad']=='deri':z=k&(LV[:,0]<.03);LV[z,0]=0
LN/=np.linalg.norm(LN,axis=1,keepdims=True)+1e-9
RES=2048;t0=time.time();at=xatlas.Atlas();at.add_mesh(LV.astype(np.float32),LF.astype(np.uint32),LN.astype(np.float32))
co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=4;po=xatlas.PackOptions();po.resolution=RES;po.padding=3;po.bilinear=True
at.generate(co,po);vm,F,UV=at[0];print('atlas',at.width,at.height,at.chart_count,at.utilization,time.time()-t0,len(vm))
F=F.astype(int);vm=vm.astype(int)
pickle.dump(dict(V=LV[vm],N=LN[vm],W=LW[vm],T=LT[vm],pid=pid[vm],F=F,UV=UV,res=(at.width,at.height),par=[x[0] for x in L0],TV=TV,TF=TF,J=J,uc=H['uc'],kay=kay,ad=ad),open('../dusuk.pkl','wb'))
ps=[]
for i,(p,v,f) in enumerate(L0):
    tt=LT[pid==i][f].mean(1)[:,None];c=np.array([.75,.28,.25])*(1-tt)+np.array([.88,.85,.78])*tt
    if p['tur']==2:c=np.array([.6,.65,.7])
    ps.append((v,f,c));ps.append((*ayna(v,f),c))
ciz(ps,'../dusuk.png')
