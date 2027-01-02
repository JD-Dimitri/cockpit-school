import json,struct,numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class G:
    def __init__(s,p):
        b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; s.j=json.loads(b[20:20+n]); s.b=bytearray(b[28+n:])
    def acc(s,i,norm=True):
        a=s.j['accessors'][i]; v=s.j['bufferViews'][a['bufferView']]; d=CT[a['componentType']]; c=NC[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride') or c*np.dtype(d).itemsize
        x=np.ndarray((a['count'],c),d,bytes(s.b),o,(st,np.dtype(d).itemsize)).copy()
        if norm and a.get('normalized'): x=x.astype(np.float64)/np.iinfo(d).max
        return x
    def add(s,arr,normalized,mm=False,target=34962):
        while len(s.b)%4: s.b.append(0)
        o=len(s.b); st=arr.shape[1]*arr.itemsize; pad=(-st)%4
        if pad: arr=np.hstack([arr,np.zeros((len(arr),pad//arr.itemsize),arr.dtype)])
        s.b+=arr.tobytes(); s.j['bufferViews'].append(dict(buffer=0,byteOffset=o,byteLength=arr.nbytes,byteStride=st+pad,target=target))
        a=dict(bufferView=len(s.j['bufferViews'])-1,componentType={np.dtype(np.int16):5122}[arr.dtype],count=len(arr),type='VEC3'); 
        if normalized: a['normalized']=True
        if mm: a['min']=[int(x) for x in arr[:,:3].min(0)]; a['max']=[int(x) for x in arr[:,:3].max(0)]
        s.j['accessors'].append(a); return len(s.j['accessors'])-1
    def save(s,p):
        while len(s.b)%4: s.b.append(0)
        s.j['buffers'][0]['byteLength']=len(s.b); t=json.dumps(s.j,separators=(',',':'),ensure_ascii=False).encode(); t+=b' '*((-len(t))%4)
        open(p,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(s.b))+struct.pack('<II',len(t),0x4e4f534a)+t+struct.pack('<II',len(s.b),0x4e4942)+bytes(s.b))
