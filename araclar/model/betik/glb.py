import json,struct,numpy as np
T={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def oku(p):
    b=open(p,'rb').read(); l=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+l]); B=b[28+l:]
    def acc(i):
        a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']];o=bv.get('byteOffset',0)+a.get('byteOffset',0);n=N[a['type']];d=np.dtype(T[a['componentType']])
        st=bv.get('byteStride',n*d.itemsize)
        if st!=n*d.itemsize: return np.stack([np.frombuffer(B,d,n,o+k*st) for k in range(a['count'])])
        return np.frombuffer(B,d,n*a['count'],o).reshape(-1,n).copy()
    P={}
    for i,n in enumerate(j['nodes']):
        for c in n.get('children',[]):P[c]=i
    def loc(n):
        if 'matrix' in n:return np.array(n['matrix'],float).reshape(4,4).T
        x,y,z,w=n.get('rotation',[0,0,0,1]);M=np.eye(4);M[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
        M[:3,:3]*=np.array(n.get('scale',[1,1,1]));M[:3,3]=n.get('translation',[0,0,0]);return M
    def W(i):
        M=loc(j['nodes'][i]);
        while i in P:i=P[i];M=loc(j['nodes'][i])@M
        return M
    return j,acc,W,P
