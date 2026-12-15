from ortakla import *
def kup(p):
    A=np.c_[2*p,np.ones(len(p))];x=np.linalg.lstsq(A,(p**2).sum(1),rcond=None)[0];return x[:3],np.sqrt(x[3]+(x[:3]**2).sum())
def B(a): return mesh(a,(I,IB))[0]
def eklemler():
    J={}
    f=B('Femurl'); h=f[(f[:,1]>84.5)&(f[:,0]<8.2)]
    if len(h)<20:h=f[f[:,0]<f[:,0].min()+3]
    c,r=kup(h); J['thigh']=c; print('hip',c.round(1),r.round(2))
    k=f[f[:,1]<46.5]; J['calf']=np.array([(k[:,0].min()+k[:,0].max())/2,45.6,(k[:,2].min()+k[:,2].max())/2-.3])
    t=B('Talusl'); J['foot']=np.array([t[:,0].mean(),t[:,1].max()-1.2,t[t[:,1]>t[:,1].max()-1.5][:,2].mean()])
    mt=[B(f'{n}_metatarsal_bonel') for n in ('First','Second','Third') if f'{n}_metatarsal_bonel' in I]
    J['ball']=np.mean([m[m[:,2]>m[:,2].max()-1.5].mean(0) for m in mt],0)
    u=B('Humerusl'); h=u[(u[:,1]>136.5)&(u[:,0]<17.5)];c,r=kup(h);J['upperarm']=c;print('omuz',c.round(1),r.round(2))
    e=u[u[:,1]<111.5];J['lowerarm']=np.array([(e[:,0].min()+e[:,0].max())/2,110.6,(e[:,2].min()+e[:,2].max())/2])
    rd=B('Radiusl');ul=B('Ulnal');J['hand']=(rd[rd[:,1]<rd[:,1].min()+1].mean(0)+ul[ul[:,1]<ul[:,1].min()+1].mean(0))/2+[0.3,-.6,.1]
    J['clavicle']=(lambda c:c[c[:,0]<c[:,0].min()+1.2].mean(0))(B('Claviclel'))
    return J
if __name__=='__main__':
    print([a for a in I if a.endswith('l') and ('phalanx' in a and 'foot' not in a or 'meta' in a or 'Vertebra_C7' in a)])
    J=eklemler()
    for k,v in J.items():print(k,v.round(1))
    for a in I:
        if 'phalanx' in a and 'foot' not in a and a.endswith('l'):
            v=B(a);print(a,v[v[:,1]>np.percentile(v[:,1],92)].mean(0).round(1),v[v[:,1]<np.percentile(v[:,1],8)].mean(0).round(1))
    for a in ('Vertebra_C7','Atlas_(C1)','Vertebra_L5','Vertebra_L3','Vertebra_T12','Vertebra_T9','Vertebra_T5','Vertebra_T1'):
        v=B(a);print(a,v.mean(0).round(1),v.min(0).round(1),v.max(0).round(1))
