# 1. asama: sol yarinin yuksek cozunurluklu parcalari, agirliklar, hacim buyutme
from ortakla import *
from liste import *
import scipy.sparse as sp, scipy.sparse.csgraph, pickle, sys
from scipy.spatial import cKDTree
def lap(F,n):
    e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.vstack([e,e[:,::-1]]);A=sp.csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n));A.data[:]=1
    d=np.asarray(A.sum(1)).ravel();return sp.diags(1/np.maximum(d,1))@A
Z=np.load('../kayit.npz');bv,bF,bW,ad=Z['v0'],Z['F'],Z['W'],[str(a) for a in Z['ad']]
q=dict(zip(map(str,Z['qk']),Z['qv']));uc=dict(zip(map(str,Z['uk']),Z['uv']))
ix={a:i for i,a in enumerate(ad)}
# yalniz sol taraf + orta kemikler
govdeM=trimesh.Trimesh(bv,bF,process=False)
# sagdaki agirligi ortaya yakin yerde koru; yansitmada l/r degisir
def agirlik(v,kisit=None):
    c,d,t=trimesh.proximity.closest_point(govdeM,v)
    b=np.clip(trimesh.triangles.points_to_barycentric(bv[bF[t]],c),0,1);b/=b.sum(1,keepdims=True)
    w=(bW[bF[t]]*b[...,None]).sum(1)
    for t_ in 'lr':
        for a,i in ix.items():
            if a.endswith('_'+t_) and a.split('_')[0] in('index','middle','ring','pinky','thumb') and kisit:w[:,ix['hand_'+t_]]+=w[:,i];w[:,i]=0
            if a=='ball_'+t_ and kisit:w[:,ix['foot_'+t_]]+=w[:,i];w[:,i]=0
    if kisit: # izin verilen kemikler
        k=np.array([any(a.startswith(x) for x in kisit) for a in ad]);w=np.where(k,w,0);w+=1e-6*k
    return w/w.sum(1,keepdims=True)
def smooth(a,v,f,n):
    L_=lap(f,len(v))
    for _ in range(n):a=.5*a+.5*(L_@a)
    return a
# --- hacim buyutme ---
def yum(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def govdeW(p):
    y=p[:,1];o=p.copy()
    gen=1+.085*yum(y,112,132)*(1-yum(y,141,149))-.035*np.exp(-((y-104)/7)**2)
    o[:,0]*=gen
    de=1+.07*yum(y,112,126)*(1-yum(y,138,145));zc=-1.5
    o[:,2]=(o[:,2]-zc)*de+zc
    return o
kay=govdeW(np.array([q['upperarm_l']]))[0]-q['upperarm_l']
def radyal(p,a,b,f):
    d=b-a;l=np.linalg.norm(d);d=d/l;t=((p-a)@d)/l;r=p-a-np.outer((p-a)@d,d);return p+r*f(t)[:,None]
G={'upperarm_l':lambda t:.2*(1-.55*yum(t,.72,1.05)),'lowerarm_l':lambda t:.13*(1-yum(t,.5,.92)),
   'thigh_l':lambda t:.09*yum(t,-.05,.2)*(1-yum(t,.8,1.0)),'calf_l':lambda t:.11*yum(t,.02,.2)*(1-yum(t,.5,.85))}
SON={'upperarm_l':'lowerarm_l','lowerarm_l':'hand_l','thigh_l':'calf_l','calf_l':'foot_l'}
def buyut(p,W):
    T=govdeW(p)-p;D=np.zeros_like(p)
    for a,i in ix.items():
        w=W[:,i:i+1]
        if w.max()<1e-4: continue
        if a in G:
            d=radyal(p,q[a],q[SON[a]],G[a])-p
            if 'arm' in a:d=d+kay
        elif a.endswith('_l') and a[:-2] in('hand','index_01','index_02','index_03','middle_01','middle_02','middle_03','ring_01','ring_02','ring_03','pinky_01','pinky_02','pinky_03','thumb_01','thumb_02','thumb_03'): d=np.broadcast_to(kay,p.shape)
        elif a[:-2] in('foot','ball') or a=='head': d=0*p
        else: d=T
        D+=w*d
    return p+D
def eklemB():
    o={}
    for a,p in q.items():
        if a.endswith('_r'): continue
        if a.endswith('_l') and any(x in a for x in('upperarm','lowerarm','hand','index','middle','ring','pinky','thumb')):o[a]=p+kay
        elif a.startswith(('spine','clavicle','neck')):o[a]=govdeW(p[None])[0]
        else:o[a]=p.copy()
    return o
def kaynak(n):
    for x in (n+'l',n.replace('_muscle','')+'l'):
        if x in K: return x
KOL=('clavicle','upperarm','lowerarm','hand','spine','neck')
GOV=('pelvis','spine','clavicle','upperarm_l','neck','head')
def kisitla(g):
    if g in('forearms',): return ('upperarm_l','lowerarm_l','hand_l')
    if g in('biceps','brachialis','triceps'): return ('clavicle_l','upperarm_l','lowerarm_l','spine_03')
    if g in('obliques','abs','deep_abs','erectors'): return ('pelvis','spine')
    if g in('serratus','rhomboids'): return ('spine','clavicle_l')
    if g in('quads','quads_rf','hamstrings','adductors','sartorius','bag','tfl','glute_max','glute_med','hip_flexors'): return ('pelvis','spine_01','thigh_l','calf_l')
    if g in('gastro','soleus','tibialis','peroneus'): return ('thigh_l','calf_l','foot_l')
    return GOV
def yonle(v,f):
    f=f.copy()
    _,lb=sp.csgraph.connected_components(sp.csr_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(len(v),len(v))),directed=False)
    lf=lb[f[:,0]];n_=lb.max()+1;cn=np.bincount(lf,minlength=n_).clip(1);ce=np.stack([np.bincount(lf,v[f][:,:,i].mean(1),minlength=n_)/cn for i in range(3)],1)
    t=v[f]-ce[lf][:,None];vol=np.bincount(lf,np.einsum('ij,ij->i',t[:,0],np.cross(t[:,1],t[:,2])),minlength=n_)
    k=vol[lf]<0;f[k]=f[k][:,::-1];return f,k.mean()
# Kalca cevresindeki butun kaslar ayni surekli alanla legene/uyluga baglanir: bukulunce birbirini yirtmaz.
KALCA=('quads','quads_rf','hamstrings','adductors','sartorius','bag','tfl','glute_max','glute_med','hip_flexors')
def kalcaAlani(v,W):
    H=q['thigh_l'];W=W.copy();i,j=ix['pelvis'],ix['thigh_l'];top=W[:,i]+W[:,j]+W[:,ix['thigh_r']]
    s=yum(v[:,1]-(H[1]+.6*(v[:,2]-H[2])+.35*(np.abs(v[:,0])-H[0])),-8,7)
    W[:,i]=top*s;W[:,j]=top*(1-s);W[:,ix['thigh_r']]=0;return W
parcalar=[]
def ekle(v,f,W,ten,kid,tur,ad_,sis=.0):
    f,_=yonle(v,f)
    v2=buyut(v,W)
    if sis:
        m=trimesh.Trimesh(v2,f,process=False);gm=smooth((1-ten),v2,f,14) if 'Iliotib' not in ad_ else np.ones(len(v2))
        n=smooth(m.vertex_normals,v2,f,3 if 'Iliotib' not in ad_ else 1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        v2=v2+n*(sis*yum(gm,.35,1.0))[:,None]
    parcalar.append(dict(v=v2,f=f,W=W,ten=ten,kid=kid,tur=tur,ad=ad_))
if __name__=='__main__':
    for k,(kid,_,g,kay_) in enumerate(L):
        for n in kay_:
            s=kaynak(n)
            if not s: print('yok',n);continue
            v,f,t=mesh(s)
            if g in('obliques','deep_abs'):
                dd=cKDTree(mesh('Rectus_abdominis_musclel')[0]).query(v)[0];on=(dd<1.3)&(v[:,2]>2)
                k_=~on[f].any(1);f=f[k_];t=t[k_];u_,i_=np.unique(f,return_inverse=True);v=v[u_];f=i_.reshape(-1,3)
            if 'Iliotib' in s:v=smooth(v,v,f,30)
            W=agirlik(v,kisitla(g));W=smooth(W,v,f,25);W/=W.sum(1,keepdims=True)
            if g in KALCA:W=kalcaAlani(v,W)
            tn=np.zeros(len(v));c=np.zeros(len(v));np.add.at(tn,f.ravel(),np.repeat(t,3));np.add.at(c,f.ravel(),1);tn=smooth(tn/np.maximum(c,1),v,f,5)
            if g=='bag':tn[:]=1
            sis={'obliques':.12,'abs':.35,'chest':.45,'lats':.2,'glute_max':.35,'serratus':.35,'forearms':.12,'deep':0,'deep_abs':0,'neck':0,'bag':.4,'traps_orta':.2,'traps_alt':.2}.get(g,.28)
            ekle(v,f,W,tn,k+1,0,s,sis)
    for n in KEMIK:
        v,f,t=mesh(n+'l',(I,IB))
        if n=='Hip_bone':f=f[((v[f][:,:,1]>q['thigh_l'][1]+3)|(v[f][:,:,2]>1)).all(1)]
        if n=='Femur':f=f[(v[f][:,:,1]<50).all(1)]
        b={'Tibia':'calf_l','Fibula':'calf_l','Patella':'calf_l','Femur':'thigh_l','Hip_bone':'pelvis','Clavicle':'clavicle_l','Scapula':'clavicle_l','Humerus':'upperarm_l','Ulna':'lowerarm_l','Radius':'lowerarm_l'}[n]
        W=np.zeros((len(v),len(ad)));W[:,ix[b]]=1
        if n=='Patella':W[:,ix['calf_l']]=.5;W[:,ix['thigh_l']]=.5
        ekle(v,f,W,np.ones(len(v)),0,1,n)
    v,f,t=mesh('Linea_alba');W=smooth(agirlik(v,('pelvis','spine')),v,f,10);ekle(v,f,W/W.sum(1,keepdims=True),np.ones(len(v)),0,1,'alba')
    for n in KEMIKORTA:
        v,f,t=mesh(n,(I,IB));W=agirlik(v,('pelvis','spine'));W=smooth(W,v,f,40);ekle(v,f,W/W.sum(1,keepdims=True),np.ones(len(v)),0,1,n)
    pickle.dump(dict(P=parcalar,J=eklemB(),ad=ad,uc=uc,kay=kay),open('../hazir.pkl','wb'))
    ps=[]
    for p in parcalar:
        t=p['ten'][p['f']].mean(1)[:,None];c=np.array([.75,.28,.25])*(1-t)+np.array([.88,.85,.78])*t
        ps.append((p['v'],p['f'],c));ps.append((p['v']*[-1,1,1],p['f'][:,::-1],c))
    h=np.load('../kafa.npz');ps.append((h['v'],h['F'],[.8,.78,.75]))
    ciz(ps,'../hazir.png');print(sum(len(p['f']) for p in parcalar),kay)
