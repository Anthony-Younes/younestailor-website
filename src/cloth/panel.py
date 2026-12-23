"""Pattern pieces in centimetres, sewn together in the simulator (xpbd.c)."""
import bpy, numpy as np, ctypes as C, math
from mathutils.geometry import delaunay_2d_cdt
from mathutils import Vector
from matplotlib.path import Path
L=C.CDLL('./libxpbd.so'); fp=lambda a:a.ctypes.data_as(C.POINTER(C.c_float)); ip=lambda a:a.ctypes.data_as(C.POINTER(C.c_int))
def bez(*p,n=60): # Bezier curve of any degree through control points
    p=np.array(p,float); t=np.linspace(0,1,n)[:,None]; m=len(p)-1; return sum(math.comb(m,i)*(1-t)**(m-i)*t**i*p[i] for i in range(m+1))
cr=lambda a,b:a[...,0]*b[...,1]-a[...,1]*b[...,0]
def line(a,b): return np.array([a,b],float)
def length(c): return np.hypot(*np.diff(c,axis=0).T).sum()
def resample(c,n):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]; u=np.linspace(0,s[-1],n+1); return np.stack([np.interp(u,s,c[:,k]) for k in (0,1)],1)
class Panel:
    """edges: [(name, curve, number of steps or None)] around the piece; extra: lines inside that must be mesh edges"""
    def __init__(s,name,edges,h,place,extra=(),keep=None):
        s.name=name; s.h=h; B=[]; s.edge={}
        for nm,c,n in edges:
            n=n or max(1,round(length(c)/h)); q=resample(c,n); s.edge[nm]=list(range(len(B),len(B)+n+1)); B+=list(q[:-1])
        m=len(B); s.edge={k:[i%m for i in v] for k,v in s.edge.items()}; B=np.array(B); poly=Path(np.r_[B,B[:1]]); lo,hi=B.min(0),B.max(0); I=[]; s.lines=[]
        E=[(i,(i+1)%m) for i in range(m)]; pts=list(B)
        for c in extra:
            q=resample(np.array(c,float),max(1,round(length(np.array(c,float))/h))); ids=[]
            for p in q:
                d=np.hypot(*(np.array(pts)-p).T); j=int(d.argmin())
                if d[j]<.5*h: ids.append(j)
                else: pts.append(p); ids.append(len(pts)-1)
            s.lines.append(ids); E+=[(a,b) for a,b in zip(ids,ids[1:]) if a!=b]
        base=np.array(pts); dy=h*math.sqrt(3)/2; rng=np.random.default_rng(7)
        for r in range(int((hi[1]-lo[1])/dy)+2):
            y=lo[1]+r*dy; xs=np.arange(lo[0]-h,hi[0]+h,h)+(h/2 if r%2 else 0); q=np.stack([xs,np.full_like(xs,y)],1); q+=rng.normal(0,.04*h,q.shape); I.append(q)
        I=np.concatenate(I); I=I[poly.contains_points(I)]; seg=np.array(E); a,b=base[seg[:,0]],base[seg[:,1]]; ab=b-a
        t=np.clip(((I[:,None]-a)*ab).sum(-1)/np.maximum((ab*ab).sum(-1),1e-9),0,1); d=np.hypot(*np.moveaxis(I[:,None]-(a+ab*t[...,None]),-1,0)).min(1); I=I[d>.62*h]
        P=np.r_[base,I]; v,e,f,ov,oe,of=delaunay_2d_cdt([Vector(p) for p in P],E,[],0,1e-6); V=np.array([tuple(x) for x in v]); assert len(V)==len(P),(name,len(V),len(P))
        inv=[o[0] for o in ov]; F=np.array([[inv[i] for i in t] for t in f if len(t)==3]); cen=P[F].mean(1); F=F[poly.contains_points(cen)]; ar=cr(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); F[ar<0]=F[ar<0][:,::-1]
        s.uv=P; s.tri=F; s.x=place(P); s.nb=m
class Garment:
    def __init__(s,panels,seams,mass=.02,bend=100,stiff=1e6,zone=None): # seams: [(panel, edge, panel, edge, reversed)]
        s.p={p.name:p for p in panels}; s.off={}; n=0
        for p in panels: s.off[p.name]=n; n+=len(p.uv)
        s.n=n; s.uv=np.concatenate([p.uv for p in panels]); s.x=np.concatenate([p.x for p in panels]).astype(np.float32); s.v=np.zeros_like(s.x); s.tri=np.concatenate([p.tri+s.off[p.name] for p in panels]).astype(np.int32); s.part=np.concatenate([np.full(len(p.uv),i) for i,p in enumerate(panels)])
        A=s.uv[s.tri]; ar=np.abs(cr(A[:,1]-A[:,0],A[:,2]-A[:,0]))/2; m=np.zeros(n); mk=lambda v:np.array([v[p.name] if isinstance(v,dict) and p.name in v else (v.get('*') if isinstance(v,dict) else v) for p in panels],float)
        dens=mk(mass)[s.part[s.tri[:,0]]]; [np.add.at(m,s.tri[:,k],ar*dens/3) for k in range(3)]; s.w=(1/np.maximum(m,1e-6)).astype(np.float32); s.m=m
        E={}
        for ti,t in enumerate(s.tri):
            for k in range(3): a,b,c=int(t[k]),int(t[(k+1)%3]),int(t[(k+2)%3]); E.setdefault((min(a,b),max(a,b)),[]).append((c,ti))
        s.e=np.array(list(E)).astype(np.int32); d=s.uv[s.e[:,0]]-s.uv[s.e[:,1]]; s.L=np.hypot(*d.T).astype(np.float32); s.ae=(1/mk(stiff)[s.part[s.e[:,0]]]).astype(np.float32)
        b,k,ab=[],[],[]; B=mk(bend)
        cot=lambda p,q,r:np.dot(q-p,r-p)/max(abs(cr(q-p,r-p)),1e-6)
        for (i,j),o in E.items():
            if len(o)<2: continue
            (c,t0),(d,t1)=o; x=s.uv; c03,c04=cot(x[i],x[j],x[c]),cot(x[i],x[j],x[d]); c01,c02=cot(x[j],x[i],x[c]),cot(x[j],x[i],x[d]); b.append((i,j,c,d)); k.append((c01+c02,c03+c04,-c01-c03,-c02-c04)); ab.append((ar[t0]+ar[t1])/(3*B[s.part[i]]))
        if zone is not None:
            Z=zone([p.name for p in panels],s.part,s.uv); ab=[a/(max(Z[q[0]],Z[q[1]]) if min(Z[q[0]],Z[q[1]])>=1 else min(Z[q[0]],Z[q[1]])) for a,q in zip(ab,b)]
        s.b=np.array(b,np.int32); s.bk=np.array(k,np.float32); s.ab=np.array(ab,np.float32); s.seams=seams; S=[]
        for pa,ea,pb,eb,rv in seams:
            a=[s.off[pa]+i for i in s.p[pa].edge[ea]]; c=[s.off[pb]+i for i in s.p[pb].edge[eb]]; c=c[::-1] if rv else c; assert len(a)==len(c),(pa,ea,len(a),pb,eb,len(c)); S+=list(zip(a,c))
        s.s=np.array(S if S else np.zeros((0,2)),np.int32); s.s0=np.linalg.norm(s.x[s.s[:,0]]-s.x[s.s[:,1]],axis=1).astype(np.float32) if len(s.s) else np.zeros(0,np.float32); s.lim=np.ones(n,np.float32)
        # neighbours along the sewn cloth, which never push each other away
        r=np.arange(n)
        def find(i):
            while r[i]!=i: r[i]=r[r[i]]; i=r[i]
            return i
        for a,c in s.s: r[find(a)]=find(c)
        s.root=np.array([find(i) for i in range(n)]); nb=[set() for _ in range(n)]
        for a,c in s.e: x,y=s.root[a],s.root[c]; nb[x].add(y); nb[y].add(x)
        mem={}; [mem.setdefault(q,[]).append(i) for i,q in enumerate(s.root)]; xs,xn=[0],[]; ring={}
        for q in mem:
            a={q}|nb[q]; b2=set(a); [b2.update(nb[y]) for y in a]; b3=set(b2); [b3.update(nb[y]) for y in b2]; ring[q]=[i for y in b3 for i in mem[y]]
        for i in range(n): xn+=ring[s.root[i]]; xs.append(len(xn))
        s.xs=np.array(xs,np.int32); s.xn=np.array(xn,np.int32)
    def ids(s,p,e): return [s.off[p]+i for i in s.p[p].edge[e]]
    def run(s,frames,body=None,sew=(0,0),caps=None,thick=.55,gap=.35,mu=.4,grav=981,damp=1.5,sub=14,press=0):
        c0,c1=(np.zeros((0,8),np.float32),)*2 if caps is None else [np.ascontiguousarray(np.array(c,np.float32)) for c in caps]
        G,N_,O_,gs=(None,None,None,1.) if body is None else (np.ascontiguousarray(body['G']),np.ascontiguousarray(body['N'].astype(np.int32)),np.ascontiguousarray(body['O']),float(body['S'])); s.x=np.ascontiguousarray(s.x.astype(np.float32)); s.v=np.ascontiguousarray(s.v.astype(np.float32))
        f=C.c_float; L.run(s.n,fp(s.x),fp(s.v),fp(s.w),len(s.e),ip(s.e),fp(s.L),fp(s.ae),len(s.b),ip(s.b),fp(s.bk),fp(s.ab),len(s.s),ip(s.s),fp(s.s0),f(sew[0]),f(sew[1]),fp(G) if G is not None else None,ip(N_) if G is not None else None,fp(O_) if G is not None else None,f(gs),len(c0),fp(c0),fp(c1),ip(s.xs),ip(s.xn),f(thick),f(gap),f(mu),f(grav),f(damp),f(1/60),sub,frames,len(s.tri),ip(s.tri),f(press),fp(s.lim)); assert np.isfinite(s.x).all(),'blew up'
    def kick(s,twist=0,push=(0,0,0),mid=20,span=30,noise=0,seed=1): # a turn at the waist, a push, a little unrest
        r=np.random.default_rng(seed); k=np.sin((s.x[:,1]-mid)/span*np.pi/2).clip(-1,1); s.v[:,0]+=twist*k*s.x[:,2]+push[0]; s.v[:,2]-=twist*k*s.x[:,0]-push[2]; s.v[:,1]+=push[1]; s.v+=r.normal(0,noise,s.v.shape) if noise else 0
    def weld(s): # one mesh: sewn points become one
        order=np.unique(s.root); new=np.full(s.n,-1); new[order]=np.arange(len(order)); idx=new[s.root]; X=np.zeros((len(order),3)); W=np.zeros(len(order)); np.add.at(X,idx,s.x); np.add.at(W,idx,1); return X/W[:,None],idx
