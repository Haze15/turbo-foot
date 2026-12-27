# petite boîte à outils de sculpture : volumes implicites -> maillage allégé, normales exactes, ombres douces précalculées
import os
FT=float(os.environ.get('FT','1'))   # part des triangles gardés (version téléphone)
import numpy as np, struct, zlib, base64
from skimage.measure import marching_cubes
import fast_simplification as fs
from scipy.ndimage import map_coordinates
A=np.array; F=np.float32
def L(v): return np.sqrt(sum(c*c for c in v))
def smin(a,b,k=.05):
    if k<=0: return np.minimum(a,b)
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k=.05): return -smin(-a,-b,k)
def U(*s,k=.05):
    r=s[0]
    for x in s[1:]: r=smin(r,x,k)
    return r
def cut(a,b,k=.02): return smax(a,-b,k)
def rot(P,c,r):
    x,y,z=P[0]-c[0],P[1]-c[1],P[2]-c[2]; rx,ry,rz=r
    if rz: q,s=np.cos(rz),np.sin(rz); x,y=q*x+s*y,-s*x+q*y
    if ry: q,s=np.cos(ry),np.sin(ry); x,z=q*x-s*z,s*x+q*z
    if rx: q,s=np.cos(rx),np.sin(rx); y,z=q*y+s*z,-s*y+q*z
    return x,y,z
def sph(P,c,r): return L((P[0]-c[0],P[1]-c[1],P[2]-c[2]))-r
def ell(P,c,r,ro=(0,0,0)):
    x,y,z=rot(P,c,ro); k0=L((x/r[0],y/r[1],z/r[2])); k1=L((x/r[0]**2,y/r[1]**2,z/r[2]**2)); return k0*(k0-1)/np.maximum(k1,1e-6)
def box(P,c,h,r=.02,ro=(0,0,0)):
    x,y,z=rot(P,c,ro); q=[np.abs(v)-a+r for v,a in zip((x,y,z),h)]; return L([np.maximum(v,0) for v in q])+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
def cap(P,a,b,ra,rb=None):
    rb=ra if rb is None else rb; a,b=A(a,float),A(b,float); d=b-a; t=np.clip(sum((P[i]-a[i])*d[i] for i in range(3))/max(d@d,1e-9),0,1); return L([P[i]-a[i]-t*d[i] for i in range(3)])-(ra+(rb-ra)*t)
def path(P,pts,r,k=.03):
    """tube le long d'une courbe lisse"""
    r=list(r) if isinstance(r,(list,tuple)) else [r]*len(pts); p=A(pts,float)
    if len(p)>2:
        from scipy.interpolate import CubicSpline
        c=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; m=(len(p)-1)*4+1; u=np.unique(np.r_[np.linspace(0,c[-1],m)]); q=CubicSpline(c,p)(u); r=np.interp(u,c,r); p=q
    d=None
    for i in range(len(p)-1): e=cap(P,p[i],p[i+1],r[i],r[i+1]); d=e if d is None else np.minimum(d,e)
    return d
def cyl(P,c,r,h,ax=0,rr=.02):
    i=[0,1,2]; i.remove(ax); d=L((P[i[0]]-c[i[0]],P[i[1]]-c[i[1]]))-r+rr; e=np.abs(P[ax]-c[ax])-h+rr; return L((np.maximum(d,0),np.maximum(e,0)))+np.minimum(np.maximum(d,e),0)-rr
def tor(P,c,R,r,ax=0):
    i=[0,1,2]; i.remove(ax); return L((L((P[i[0]]-c[i[0]],P[i[1]]-c[i[1]]))-R,P[ax]-c[ax]))-r
def loft(P,st,n=2.6,cap_=.0,ax=2):
    """carrosserie : stations [z, y centre, demi-largeur, demi-hauteur(haut), demi-hauteur(bas)?], sections en superellipse"""
    from scipy.interpolate import PchipInterpolator as I
    st=A([list(s)+[s[3]]*(5-len(s)) for s in st],float); z=P[ax]; zc=np.clip(z,st[0,0],st[-1,0]); f=[I(st[:,0],st[:,i])(zc) for i in range(1,5)]
    y=P[1]-f[0]; hy=np.where(y>0,f[2],f[3]); hx=f[1]; x=np.abs(P[0]); q=(np.abs(x/hx)**n+np.abs(y/hy)**n)**(1/n); g=(q-1)*np.minimum(hx,hy)
    dz=np.abs(z-zc); return np.where(dz>0,L((np.maximum(g,0),dz)),g)
def mirx(P): return (np.abs(P[0]),P[1],P[2])
MODELS={}; TRIS={}
def build(name,f,bb,vox=.02,tris=3000,ao=1.0,aoscene=None,aor=.22,tint=None,scale_ao=.75):
    tris=int(tris*FT)
    """f(P)->sdf ; bb=((x0,y0,z0),(x1,y1,z1))"""
    lo,hi=A(bb[0],float),A(bb[1],float); n=np.ceil((hi-lo)/vox).astype(int)+1; ax=[lo[i]+np.arange(n[i])*vox for i in range(3)]
    P=np.meshgrid(*ax,indexing='ij'); P=[p.astype(F) for p in P]; D=np.asarray(f(P),dtype=F)
    D[0],D[-1],D[:,0],D[:,-1],D[:,:,0],D[:,:,-1]=[np.maximum(s,vox*.5) for s in (D[0],D[-1],D[:,0],D[:,-1],D[:,:,0],D[:,:,-1])]
    v,t,_,_=marching_cubes(D,0,spacing=(vox,)*3); v=v+lo
    if len(t)>tris: v,t=fs.simplify(v.astype(F),t.astype(np.int32),target_reduction=1-tris/len(t),agg=4)
    v=v.astype(float); e=vox*.6; Q=lambda p:[p[:,i] for i in range(3)]
    gr=lambda v,e:np.stack([f(Q(v+A([e if j==i else 0 for j in range(3)])))-f(Q(v-A([e if j==i else 0 for j in range(3)]))) for i in range(3)],1)/(2*e)
    for _ in range(4):      # l'allègement écarte les sommets de la forme : on les y repose, les reflets redeviennent lisses
        q=gr(v,vox*.35); d0=f(Q(v)); q2=(q*q).sum(1); st=-(d0/np.maximum(q2,.2))[:,None]*q; ln=np.linalg.norm(st,axis=1,keepdims=True); v=v+st*np.minimum(1,vox*.5/np.maximum(ln,1e-9))
    g=np.stack([f(Q(v+A([e if j==i else 0 for j in range(3)])))-f(Q(v-A([e if j==i else 0 for j in range(3)]))) for i in range(3)],1); nl=np.linalg.norm(g,axis=1,keepdims=True); g=np.where(nl>1e-6,g/np.maximum(nl,1e-9),A([0,1.,0]))
    # triangles à l'endroit : la face regarde comme la normale
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); bad=(fn*g[t].mean(1)).sum(1)<0
    if bad.mean()>.5: t=t[:,::-1]
    s=aoscene or f; o=np.ones(len(v)); w=1.0
    for i in range(1,6):
        h=aor*(i/5)**1.3; d=s(Q(v+g*h)); o-=w*np.clip((h-d)/h,0,1)*.32; w*=.8
    o=np.clip(1-(1-np.clip(o,0,1))*scale_ao*ao,.25,1)
    c=np.zeros(len(v)) if tint is None else np.clip(tint(Q(v)),0,1)
    used=np.unique(t); m=np.full(len(v),-1); m[used]=np.arange(len(used)); MODELS[name]=(v[used],g[used],o[used],c[used],m[t]); TRIS[name]=len(t); print(f'{name:12s} {len(t):6d} tris',flush=True)
def octa(n):
    n=n/np.abs(n).sum(1,keepdims=True); x,y,z=n.T; u=np.where(z>=0,x,(1-np.abs(y))*np.where(x>=0,1,-1)); w=np.where(z>=0,y,(1-np.abs(x))*np.where(y>=0,1,-1)); return np.round(np.stack([u,w],1)*127).astype(np.int8)
def order(t,nv):
    """triangles de proche en proche, sommets dans l'ordre d'apparition : chaque indice est soit « le suivant », soit un sommet tout récent"""
    adj={}
    for i,(a,b,c) in enumerate(t):
        for e in ((a,b),(b,c),(c,a)): adj.setdefault((min(e),max(e)),[]).append(i)
    done=np.zeros(len(t),bool); out=[]; m=-np.ones(nv,int); k=0
    for s0 in np.argsort(t.min(1),kind='stable'):
        if done[s0]: continue
        q=[s0]; done[s0]=True
        from collections import deque
        q=deque(q)
        while q:
            i=q.popleft(); tr=list(t[i]); new=[j for j in range(3) if m[tr[j]]<0]
            if len(new)==1: r=(new[0]+1)%3; tr=tr[r:]+tr[:r]      # le sommet neuf en dernier
            for v in tr:
                if m[v]<0: m[v]=k; k+=1
            out.append([m[v] for v in tr])
            a,b,c=t[i]
            for e in ((a,b),(b,c),(c,a)):
                for j in adj[(min(e),max(e))]:
                    if not done[j]: done[j]=True; q.append(j)
    return np.array(out),m
def pack(path):
    """nom\\0, nv, nt, min, pas ; positions 12 bits en différences, normales octaédriques, ombre, teinte, indices (repère du plus haut)"""
    out=[]; sp=lambda a:np.ascontiguousarray(a).view(np.uint8).reshape(-1,2).T.tobytes()
    for name,(v,n,o,c,t) in MODELS.items():
        nv=len(v); t,m=order(t,nv); inv=np.argsort(m); v,n,o,c=v[inv],n[inv],o[inv],c[inv]; assert nv<60000
        lo=v.min(0); st=float((v.max(0)-lo).max()/4095); q=np.round((v-lo)/st).astype(np.int32); dq=np.diff(q,axis=0,prepend=np.zeros((1,3),int)).astype('<i2')
        code=[];h=0
        for x in t.ravel():
            code.append(h-x)
            if x==h: h+=1
        b=name.encode()+b'\0'+struct.pack('<HIffff',nv,len(t),*lo,st)
        for i in range(3): b+=sp(dq[:,i])
        N=np.round(octa(n)/2).astype(np.int8); b+=np.diff(N[:,0],prepend=np.int8(0)).astype(np.int8).tobytes()+np.diff(N[:,1],prepend=np.int8(0)).astype(np.int8).tobytes()
        b+=np.diff(np.round(o*31).astype(np.uint8),prepend=np.uint8(0)).astype(np.uint8).tobytes()+np.round(c*31).astype(np.uint8).tobytes()+sp(np.array(code,'<u2')); out.append(b)
    raw=struct.pack('<H',len(out))+b''.join(out); z=zlib.compressobj(9,zlib.DEFLATED,-15); d=z.compress(raw)+z.flush(); open(path,'wb').write(d); print('total',sum(TRIS.values()),'tris, brut',len(raw)//1024,'Ko, compressé',len(d)//1024,'Ko'); return d
