# MPFB govdesini Z-Anatomy iskeletine oturtur; agirliklar oradan alinir
from eklem import *
import iskele as M, scipy.sparse as sp, re
from glb import oku
def hedefEklem():
    J=eklemler(); q={}
    q['pelvis']=np.array([0,87,0.3]);q['spine_01']=np.array([0,98.5,-3.2]);q['spine_02']=np.array([0,108,-3.4]);q['spine_03']=np.array([0,117.5,-4.6])
    q['neck_01']=np.array([0,145.5,-2.6]);q['head']=np.array([0,154.5,-.6])
    for k in ('clavicle','upperarm','lowerarm','hand','thigh','calf','foot','ball'):q[k+'_l']=J[k]
    uc={}
    sira={'index':'second','middle':'third','ring':'fourth','pinky':'fifth','thumb':'first'}
    for m,s in sira.items():
        g=lambda n:B(f'{n}_of_{s}_finger_of_handl')
        ust=lambda v:v[v[:,1]>np.percentile(v[:,1],92)].mean(0); alt=lambda v:v[v[:,1]<np.percentile(v[:,1],8)].mean(0)
        if m=='thumb':
            mc=B('First_metacarpal_bonel'); q['thumb_01_l']=ust(mc);q['thumb_02_l']=ust(g('Proximal_phalanx'));q['thumb_03_l']=ust(g('Distal_phalanx'));uc['thumb_03_l']=alt(g('Distal_phalanx'))
        else:
            q[m+'_01_l']=ust(g('Proximal_phalanx'));q[m+'_02_l']=ust(g('Middle_phalanx'));q[m+'_03_l']=ust(g('Distal_phalanx'));uc[m+'_03_l']=alt(g('Distal_phalanx'))
    for k in list(q):
        if k.endswith('_l'):q[k[:-2]+'_r']=q[k]*[-1,1,1]
    for k in list(uc):uc[k[:-2]+'_r']=uc[k]*[-1,1,1]
    q['Root']=np.array([0,0,0.]);return q,uc
CK={'pelvis':'spine_01','spine_01':'spine_02','spine_02':'spine_03','spine_03':'neck_01','neck_01':'head'}
for t in 'lr':
    CK.update({f'clavicle_{t}':f'upperarm_{t}',f'upperarm_{t}':f'lowerarm_{t}',f'lowerarm_{t}':f'hand_{t}',f'hand_{t}':f'middle_01_{t}',f'thigh_{t}':f'calf_{t}',f'calf_{t}':f'foot_{t}',f'foot_{t}':f'ball_{t}'})
    for p in ('index','middle','ring','pinky','thumb'):CK[f'{p}_01_{t}']=f'{p}_02_{t}';CK[f'{p}_02_{t}']=f'{p}_03_{t}'
def donus(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K_=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K_+K_@K_/(1+c)
def cerceve(x,y):
    x=x/np.linalg.norm(x);z=np.cross(x,y);z/=np.linalg.norm(z);return np.c_[x,np.cross(z,x),z]
def govde():
    j,acc=M.j,M.acc; V=[];F=[];Wt=[];n=0
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        for p in j['meshes'][nd['mesh']]['primitives']:
            a=p['attributes'];v=acc(a['POSITION']).astype(float);ji=acc(a['JOINTS_0']).astype(int);w=acc(a['WEIGHTS_0']).astype(float)
            if w.max()>1.5:w/=w.max()
            D=np.zeros((len(v),len(M.ad)));np.add.at(D,(np.arange(len(v))[:,None],ji),w);D/=D.sum(1,keepdims=True)
            jw=np.stack([M.W(i) for i in M.sk['joints']]);B_=jw@M.IB
            v=np.einsum('nj,jab,nb->na',D,B_,np.c_[v,np.ones(len(v))])[:,:3]*100
            V.append(v);Wt.append(D);F.append(acc(p['indices']).reshape(-1,3).astype(int)+n);n+=len(v)
    V=np.vstack(V);Wt=np.vstack(Wt);F=np.vstack(F)
    u,ix,inv=np.unique(np.round(V,2),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();F=inv[F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
    F=np.unique(np.sort(F,1),axis=0,return_index=True)[1] if False else F
    return V[ix],F,Wt[ix]
def lap(F,n):
    e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.vstack([e,e[:,::-1]]);A=sp.csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n));A.data[:]=1
    d=np.asarray(A.sum(1)).ravel();return sp.diags(1/np.maximum(d,1))@A
def kayitla():
    q,uc=hedefEklem();V,F,Wt=govde();P=M.JP;ad=M.ad
    olc=.957;out=np.zeros_like(V)
    for i,a in enumerate(ad):
        if Wt[:,i].max()==0: continue
        p=P[a];t=a[-2:]
        if a in ('Root',) : R_=np.eye(3);S=np.eye(3)*olc;a0='pelvis';p=P['pelvis'];o=q['pelvis']
        elif a=='pelvis': R_=np.eye(3);S=np.diag([.85,.95,.95]);o=q[a]
        elif a.startswith('spine'): R_=np.eye(3);c=CK[a];S=np.diag([.93,(q[c][1]-q[a][1])/(P[c][1]-p[1]),.95]);o=q[a]
        elif a=='head': R_=np.eye(3);S=np.eye(3)*.93;o=q[a]
        elif a[:-2] in ('hand','foot'):
            yo='index_01'+t if a[:-2]=='hand' else None
            c=CK[a];d1=P[c]-p;d2=q[c]-q[a]
            if yo: R_=cerceve(d2,q[yo]-q['pinky_01'+t])@cerceve(d1,P[yo]-P['pinky_01'+t]).T
            else: R_=cerceve(d2,np.array([0,1.,0]))@cerceve(d1,np.array([0,1.,0])).T
            S=np.eye(3)*(np.linalg.norm(d2)/np.linalg.norm(d1));o=q[a]
        else:
            c=CK.get(a)
            if c is None:
                if a[:-2]=='ball':R_=np.eye(3);s=1.0*olc
                else:
                    pr=M.EB[a];R_=Rs[pr];s=olc
                    if a in uc: R_=donus(Rs[pr]@(p-P[pr]),uc[a]-q[a])@Rs[pr]
                S=np.eye(3)*s
            else:
                d1=p*0+P[c]-p;d2=q[c]-q[a];taban=np.eye(3)
                if 'index' in a or 'middle' in a or 'ring' in a or 'pinky' in a or 'thumb' in a:taban=Rs['hand'+t]
                R_=donus(taban@d1,d2)@taban;k=np.linalg.norm(d2)/np.linalg.norm(d1);x=d1/np.linalg.norm(d1);S=np.eye(3)*olc+(k-olc)*np.outer(x,x)
            o=q[a]
        if 'Rs' not in locals(): Rs={}
        Rs[a]=R_
        out+=Wt[:,i:i+1]*((V-p)@(R_@S).T+o)
    return V,out,F,Wt,q,uc
def deriHedef():
    vs=[];fs=[];n=0
    for a in R:
        if re.search(r'j$|Hair|lash|Pubic|Cross|brow|Urogen|Anal|Nail|Perionyx',a): continue
        v,f,_=mesh(a,(R,RB))
        if a.endswith('r'): f=f[:,::-1]
        vs.append(v);fs.append(f+n);n+=len(v)
    return trimesh.Trimesh(np.vstack(vs),np.vstack(fs),process=False)
def oturt(v,F,tur=14):
    T=deriHedef();L=lap(F,len(v));
    for k in range(tur):
        m=trimesh.Trimesh(v,F,process=False);N=m.vertex_normals
        c,d,t=trimesh.proximity.closest_point(T,v);g=((N*T.face_normals[t]).sum(1)>.35)&(d<(6 if k<5 else 3))
        D=np.where(g[:,None],c-v,0);w=g.astype(float)+1e-3
        it=[60,40,30,20,14,10,8,6,4,3,3,2,2,2][k]
        num=D*w[:,None];den=w.copy()
        for _ in range(it):num=.5*num+.5*(L@num);den=.5*den+.5*(L@den)
        v=v+num/den[:,None]*.9
        print(k,d[g].mean().round(3),g.mean().round(2))
    return v
if __name__=='__main__':
    V,o,F,Wt,q,uc=kayitla()
    v=oturt(o,F)
    np.savez('../kayit.npz',v=v,v0=o,F=F,W=Wt,ad=np.array(M.ad),qk=np.array(list(q)),qv=np.array(list(q.values())),uk=np.array(list(uc)),uv=np.array(list(uc.values())))
    ciz([(o,F,[.7,.7,.8])],'../kay0.png');ciz([(v,F,[.8,.7,.65])],'../kay1.png');ciz([(v,F,[.8,.7,.65])],'../kay2.png',merkez=(0,160,0),boy=32,W=700,H=700,yonler=((.5,.1,1),(1,0,0)))
