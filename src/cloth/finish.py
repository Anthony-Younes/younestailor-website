"""From the simulator to the browser: hems, overlays, buttons, stand; then the light at every point (spherical harmonics); then one small file."""
import numpy as np, gzip, json, struct, trimesh
from look import out as orient
from scipy.spatial import cKDTree
CLOTH,RIB,LINEN,WOOD,METAL,BUTTON,CORD,BLACK=range(8)
un=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def vnormals(x,t):
    n=np.zeros_like(x); f=np.cross(x[t[:,1]]-x[t[:,0]],x[t[:,2]]-x[t[:,0]]); [np.add.at(n,t[:,k],f) for k in range(3)]; return un(n)
class Piece:
    def __init__(s,D,names,atlas=110): # D: result of the simulator
        s.D=D; s.names=names; s.X=D['x']; s.idx=D['idx']; s.uv=D['uv']; s.part=D['part']; s.T=orient(s.X,s.idx[D['tri']],s.part[D['tri'][:,0]]); same=(s.T[:,0]==s.idx[D['tri']][:,0]); s.raw=np.where(same[:,None],D['tri'],D['tri'][:,::-1]); s.N=vnormals(s.X,s.T); s.at=atlas
        s.P,s.Nn,s.U,s.M,s.S,s.F=[],[],[],[],[],[]; s.n=0; s.thin=[]; s.occ=True; s.st=[]; s.finder={}
    def add(s,p,n,u,m,t,seam=None):
        k=len(p); s.P.append(np.asarray(p,float)); s.Nn.append(un(np.asarray(n,float))); s.U.append(np.asarray(u,float)); s.M.append(np.full(k,m) if np.isscalar(m) else np.asarray(m)); s.S.append(np.full(k,9.) if seam is None else np.asarray(seam,float)); s.F.append(np.asarray(t,int)+s.n); s.thin.append(np.full(len(t),not s.occ)); s.n+=k; return s.n-k
    def pid(s,p): return s.names.index(p)
    def calm(s,p,c,w,h,n=34,edge=4.5): # embroidery stiffens the cloth: folds behind a sewing place are eased out
        import scipy.sparse as sp; r=s.part==s.pid(p); u=np.abs(s.uv[r]-np.asarray(c,float)); k=np.clip(1-np.maximum(u[:,0]-w,u[:,1]-h)/edge,0,1); k=k*k*(3-2*k); W=np.zeros(len(s.X)); np.maximum.at(W,s.idx[r],k); T=s.T; m=len(s.X)
        A=sp.coo_matrix((np.ones(6*len(T)),(np.r_[T[:,0],T[:,1],T[:,2],T[:,1],T[:,2],T[:,0]],np.r_[T[:,1],T[:,2],T[:,0],T[:,0],T[:,1],T[:,2]])),(m,m)).tocsr(); A.data[:]=1; deg=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None]; X=np.array(s.X)
        for _ in range(n): X+=W[:,None]*.5*((A@X)/deg-X)
        s.X=X; s.N=vnormals(X,s.T)
    def edge(s,p,e): return s.D[f'e_{p}_{e}']
    def panel(s,p,mat=CLOTH,seams=(),off=0,lines=()): # the cloth itself
        i=s.pid(p); r=np.where(s.part==i)[0]; new=np.full(len(s.part),-1); new[r]=np.arange(len(r)); t=new[s.raw[s.part[s.raw[:,0]]==i]]; u=s.uv[r]; d=np.full(len(r),9.)
        for e in list(seams)+list(lines):
            q=s.uv[s.edge(p,e)] if isinstance(e,str) else np.asarray(e,float); a,b=q[:-1],q[1:]; ab=b-a; h=np.clip(((u[:,None]-a)*ab).sum(-1)/np.maximum((ab*ab).sum(-1),1e-9),0,1); d=np.minimum(d,np.linalg.norm(u[:,None]-(a+ab*h[...,None]),axis=-1).min(1))
        m=mat(u) if callable(mat) else mat; return s.add(s.X[s.idx[r]]+s.N[s.idx[r]]*off,s.N[s.idx[r]],u+[i*s.at,0],m,t,d)
    def double(s,p,mat,edges=(),th=.3,seams=(),inner=None): # two layers, each with its own light, and a round edge between them
        i=s.pid(p); s.panel(p,mat=mat,seams=seams,off=th/2); r=np.where(s.part==i)[0]; new=np.full(len(s.part),-1); new[r]=np.arange(len(r)); t=new[s.raw[s.part[s.raw[:,0]]==i]]; u=s.uv[r]; s.add(s.X[s.idx[r]]-s.N[s.idx[r]]*th/2,-s.N[s.idx[r]],u+[i*s.at,0],mat if inner is None else inner,t[:,::-1])
        if not edges: return
        e=np.concatenate([s.edge(p,k)[:-1] if n<len(edges)-1 else s.edge(p,k) for n,k in enumerate(edges)]); P=s.X[s.idx[e]]; N=s.N[s.idx[e]]; d=un(np.gradient(P,axis=0)); o=un(np.cross(d,N)); w=np.gradient(s.uv[e],axis=0); w=un(np.c_[-w[:,1],w[:,0]]); c=u.mean(0); w*=np.sign(((c-s.uv[e])*w).sum()); C=s.on(p,s.uv[e]+w*.6)[0]; o*=np.sign(((P-C)*o).sum(1))[:,None]; h=th/2; U=s.uv[e]+[i*s.at,0]; s.grid([P+N*h,P+o*h*.8+N*h*.45,P+o*h*.8-N*h*.45,P-N*h],[U]*4,mat,[un(N+o*.5),un(o+N*.4),un(o-N*.4),un(o*.5-N)])
    def on(s,p,q): # a point of the pattern, on the sewn cloth
        i=s.pid(p); q=np.atleast_2d(np.asarray(q,float))
        if p not in s.finder: t=s.raw[s.part[s.raw[:,0]]==i]; s.finder[p]=(t,cKDTree(s.uv[t].mean(1)))
        t,k=s.finder[p]; h=k.query(q,k=14)[1]; A=s.uv[t[h]]; v0,v1,v2=A[:,:,1]-A[:,:,0],A[:,:,2]-A[:,:,0],q[:,None]-A[:,:,0]; cr=lambda a,b:a[...,0]*b[...,1]-a[...,1]*b[...,0]; den=cr(v0,v1); den=np.where(np.abs(den)<1e-9,1e-9,den); B=cr(v2,v1)/den; C=cr(v0,v2)/den; w=np.stack([1-B-C,B,C],-1); j=w.min(-1).argmax(1); r=np.arange(len(q)); w=w[r,j]; w=np.clip(w,0,None); w/=w.sum(1,keepdims=True); I=s.idx[t[h[r,j]]]
        return (s.X[I]*w[...,None]).sum(1),un((s.N[I]*w[...,None]).sum(1))
    def grid(s,rows,uvs,mats,nor,seam=None,closed=False): # rows of points, joined into a strip
        k=len(rows[0]); t=[]
        for a in range(len(rows)-1):
            for b in range(k-1+closed): c=(b+1)%k; i,j,l,m=a*k+b,a*k+c,(a+1)*k+b,(a+1)*k+c; t+=[(i,l,j),(j,l,m)]
        t=np.array(t); P=np.concatenate(rows); N=np.concatenate(nor); f=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]); 
        if (f*N[t].sum(1)).sum()<0: t=t[:,::-1]
        return s.add(P,N,np.concatenate(uvs),mats,t,seam)
    def hem(s,p,e,deep=2.2,th=.2,mat=CLOTH): # the cloth turned inside: the edge gets its thickness
        i=s.edge(p,e); u=s.uv[i]; k=s.pid(p); P=s.X[s.idx[i]]; N=s.N[s.idx[i]]; d=np.gradient(u,axis=0); w=un(np.c_[-d[:,1],d[:,0]]); c=s.uv[s.part==k].mean(0); mid=len(u)//2
        if ((c-u[mid])*w[mid]).sum()<0: w=-w
        q,m=s.on(p,u+w*deep); o=un(P-s.on(p,u+w*.8)[0]); U=u+[k*s.at,0]; V=u+w*deep+[k*s.at,0]; s.grid([P,P+o*th*.55-N*th*.45,P-N*th,q-m*th],[U,U,U,V],mat,[N,o,-N,-m])
    def seamline(s,p,pts,gap=.32,part=.72,lift=.03,col=0): # top stitching along a line of the pattern
        pts=np.asarray(pts,float); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; n=max(1,int(L[-1]/gap)); a=(np.arange(n)+.5-part/2)*L[-1]/n; b=(np.arange(n)+.5+part/2)*L[-1]/n; f=lambda t:np.stack([np.interp(t,L,pts[:,k]) for k in (0,1)],1); A,N=s.on(p,f(a)); B,M=s.on(p,f(b)); s.st.append(np.c_[A+N*lift,B+M*lift,un(N+M)*(-1 if lift<0 else 1),np.full(n,col)]) # a negative lift puts it on the other side of the cloth
    def along(s,p,e,inset): # the line that runs beside an edge
        u=s.uv[s.edge(p,e)]; d=np.gradient(u,axis=0); w=un(np.c_[-d[:,1],d[:,0]]); c=s.uv[s.part==s.pid(p)].mean(0); mid=len(u)//2; w=w if ((c-u[mid])*w[mid]).sum()>0 else -w; return u+w*inset
    def overlay(s,p,x0,x1,y0,y1,h=.25,step=.8,mat=CLOTH,shape=None,rim=.0,puff=None): # a second layer sewn on: placket, pocket
        nx=max(2,round((x1-x0)/step)); ny=max(2,round((y1-y0)/step)); gx,gy=np.linspace(x0,x1,nx+1),np.linspace(y0,y1,ny+1); G=np.stack(np.meshgrid(gx,gy,indexing='ij'),-1); G=shape(G) if shape else G; u=G.reshape(-1,2); P,N=s.on(p,u); k=s.pid(p); hh=np.full(len(u),h) if puff is None else h+puff(np.stack(np.meshgrid(np.linspace(0,1,nx+1),np.linspace(0,1,ny+1),indexing='ij'),-1).reshape(-1,2)); top=P+N*hh[:,None]; I=np.arange(len(u)).reshape(nx+1,ny+1); t=[]
        for a in range(nx):
            for b in range(ny): t+=[(I[a,b],I[a+1,b],I[a+1,b+1]),(I[a,b],I[a+1,b+1],I[a,b+1])]
        t=np.array(t); f=np.cross(top[t[:,1]]-top[t[:,0]],top[t[:,2]]-top[t[:,0]]); t=t if (f*N[t].sum(1)).sum()>0 else t[:,::-1]; M=vnormals(top,t); s.add(top,M,u+[k*s.at,0],mat,t)
        ring=np.concatenate([I[:,0],I[-1,1:],I[::-1,-1][1:],I[0,::-1][1:]]); c=top.mean(0); o=np.gradient(top[ring],axis=0); o=np.cross(o,N[ring]); o=un(o); o*=np.sign(((top[ring]-c)*o).sum(1).mean()); s.grid([top[ring],P[ring]+o*rim+N[ring]*.02],[u[ring]+[k*s.at,0]]*2,mat,[un(N[ring]*.6+o),un(o)]); return G
    def button(s,p,uv,r=.55,h=.22,lift=.22,mat=BUTTON):
        P,N=s.on(p,[uv]); P,N=P[0],N[0]; a=un(np.cross([0,1,0],N)); b=np.cross(N,a); s.disc(P+N*lift,N,a,b,r,h,mat)
    def disc(s,c,N,a,b,r,h,mat,prof=((1,0),(1.0,.55),(.93,.95),(.8,1.),(.68,.78),(.4,.72),(0,.72)),seg=22):
        th=np.linspace(0,2*np.pi,seg,endpoint=False); C=np.cos(th)[:,None]*a+np.sin(th)[:,None]*b; Q=np.array(prof,float); d=np.gradient(Q,axis=0); nq=un(np.c_[d[:,1]*h,-d[:,0]*r]); rows=[c+C*q*r+N*z*h for q,z in Q]; nn=[C*(-n1 if False else abs(n0) if q>.9 else n0*-1 if False else n0)+N*max(n1,.05) for (q,z),(n0,n1) in zip(Q,nq)]; uv=[np.c_[np.cos(th),np.sin(th)]*q for q,z in Q]; s.grid(rows,uv,mat,nn,closed=True)
    def lathe(s,prof,mat,c=(0,0),seg=28,uvk=1): # turned parts: stand, neck cap
        th=np.linspace(0,2*np.pi,seg,endpoint=False); C=np.c_[np.cos(th),np.zeros(seg),np.sin(th)]; Q=np.array(prof,float); d=np.gradient(Q,axis=0); nn=un(np.c_[d[:,1],-d[:,0]]); sg=np.sign(nn[len(nn)//2,0]) or 1; s.grid([C*r+[c[0],y,c[1]] for r,y in Q],[np.c_[th*4,np.full(seg,y)] for r,y in Q],mat,[C*abs(a) *(1 if a*sg>=0 else -1)+[0,b*sg,0] for a,b in nn],closed=True)
    def tube(s,pts,r,mat,seg=8,flat=1,up=None): # cords, straps
        p=np.asarray(pts,float); d=un(np.gradient(p,axis=0)); u=np.tile([0,0,1.],(len(p),1)) if up is None else np.asarray(up,float); a=un(np.cross(d,u)); b=np.cross(a,d); th=np.linspace(0,2*np.pi,seg,endpoint=False); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; R=np.broadcast_to(np.asarray(r,float),len(p)); rows=[p[i]+(np.cos(th)[:,None]*a[i]+np.sin(th)[:,None]*b[i]*flat)*R[i] for i in range(len(p))]; nn=[un(np.cos(th)[:,None]*a[i]*flat+np.sin(th)[:,None]*b[i]) for i in range(len(p))]; s.grid(rows,[np.c_[th/(2*np.pi)*4+600,np.full(seg,l)] for l in L],mat,nn,closed=True) # far from every panel, so that no lettering lands on a strap
    def dummy(s,top=68.6,keep=(57,-1),cut=18.9,bottom=-22,seg=44): # the visible part of the tailor's dummy
        from body import f
        def ring(y):
            th=np.linspace(0,2*np.pi,seg,endpoint=False); a,fr,ba=[float(q(y)) for q in f]; e=2/2.25; c,z=np.cos(th),np.sin(th); X=a*np.sign(c)*np.abs(c)**e; Z=np.where(z>0,fr,ba)*np.sign(z)*np.abs(z)**e+(max(0,y-58)*.06); return np.c_[np.clip(X,-cut,cut),np.full(seg,y),Z]
        def rows(ys):
            from apron import surf
            R=[ring(y) for y in ys]; R=[r if y>66 or y<-20 else np.where(np.abs(r[:,:1])>cut-.02,r,surf(r,0.)[0]) for r,y in zip(R,ys)]; A=np.array(R); du=np.roll(A,-1,1)-np.roll(A,1,1); dv=np.gradient(A,axis=0); n=un(np.cross(du,dv)); n*=np.sign((n*(A*[1,0,1])).sum(-1,keepdims=True)); U=[np.c_[np.unwrap(np.arctan2(r[:,0],r[:,2]))*12,r[:,1]] for r in R]; s.grid(R,U,LINEN,list(n),seam=np.concatenate([np.abs(r[:,0]) for r in R]),closed=True)
        if keep: rows(np.r_[np.arange(keep[0],top-.5,1.1),top]); rows(np.r_[np.arange(keep[1],bottom+1.5,-2.6),bottom])
        else: rows(np.r_[np.arange(top,62,-1.1),np.arange(62,54,-.7),np.arange(54,bottom+2,-2.4),bottom])
        s.lathe([(0,top+2.6),(2.2,top+2.5),(4.6,top+2.0),(6.2,top+1.2),(6.9,top+.6),(6.9,top-.2),(5.5,top-.4)],WOOD,c=(0,.6)); s.lathe([(5.0,bottom+.2),(5.0,bottom-1.2),(2.0,bottom-2.0),(1.3,bottom-2.6),(1.3,bottom-60)],BLACK)
    def places(s,L): # where the shop can sew: centre on the pattern, half width and height in cm, turned so that it hangs level
        R={}
        for n,p,c,w,h in L:
            P,N=s.on(p,[c]); r=np.arange(-3,3.1,1.); q=np.array([[c[0]+a,c[1]+b] for a in r for b in r]); X,_=s.on(p,q); A=np.c_[q-c,np.ones(len(q))]; J=np.linalg.lstsq(A,X,rcond=None)[0]; ex,ey=J[0],J[1]; n0=un(np.cross(ex,ey)); n0*=np.sign((n0*N[0]).sum()); hz=un(np.cross([0,1,0],n0)); flip=(ex*hz).sum()<0; a=np.arctan2((ey*hz).sum(),(ex*hz).sum()*(-1 if flip else 1)) # turning the pattern so that a level line on the piece is level in the picture
            R[n]=dict(c=[round(c[0]+s.pid(p)*s.at,2),c[1]],w=w,h=h,at=[round(float(v),2) for v in P[0]],n=[round(float(v),3) for v in n0],flip=int(flip),rot=round(float(a),4))
        return R
    def done(s):
        P,N,U,M,S=map(np.concatenate,(s.P,s.Nn,s.U,s.M,s.S)); F=np.concatenate(s.F); return dict(thin=np.concatenate(s.thin),P=P,N=N,U=U,M=M.astype(int),S=S,F=F,st=np.concatenate(s.st) if s.st else np.zeros((0,10)))
def sh(d): # nine smooth functions on the ball of directions
    x,y,z=d[...,0],d[...,1],d[...,2]; return np.stack([np.full(x.shape,.282095),.488603*y,.488603*z,.488603*x,1.092548*x*y,1.092548*y*z,.315392*(3*z*z-1),1.092548*x*z,.546274*(x*x-y*y)],-1)
def light(m,rays=900,bounce=2,albedo=.32,extra=None):
    from trimesh.ray.ray_pyembree import RayMeshIntersector as R
    P,N,F=m['P'],m['N'],m['F']; F=F[~m['thin']]; T=trimesh.Trimesh(P,F,process=False); r=R(T); n=len(P); i=np.arange(rays)+.5; ph=i*2.399963; ct=np.sqrt(1-i/rays); st=np.sqrt(1-ct*ct); L=np.c_[np.cos(ph)*st,np.sin(ph)*st,ct]
    a=un(np.cross(N,np.where(np.abs(N[:,:1])>.8,[[0,1.,0]],[[1.,0,0]]))); b=np.cross(N,a); out=np.zeros((n,9)); H=[]
    for q in range(rays):
        d=a*L[q,0]+b*L[q,1]+N*L[q,2]; h=r.intersects_first(P+N*.12+d*.05,d); free=h<0; out+=np.where(free[:,None],sh(d),0); H.append(h)
    out/=rays; T0=out.copy(); cur=out; H=np.array(H)
    for _ in range(bounce):
        fc=cur[F].mean(1); nx=np.zeros((n,9))
        for q in range(rays): h=H[q]; ok=h>=0; nx[ok]+=fc[h[ok]]
        cur=nx/rays*albedo; out=out+cur
    import scipy.sparse as sp; G=m['F']; A=sp.coo_matrix((np.ones(6*len(G)),(np.r_[G[:,0],G[:,1],G[:,2],G[:,1],G[:,2],G[:,0]],np.r_[G[:,1],G[:,2],G[:,0],G[:,0],G[:,1],G[:,2]])),(n,n)).tocsr(); A.data[:]=1; deg=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None] # a little calmer: takes the noise of the rays away
    for _ in range(2): out=.45*out+.55*(A@out)/deg
    return out
def surface(m,pl,nx=9,ny=5): # where each point of a sewing place lies in space, so that the needle can follow the cloth
    from scipy.interpolate import LinearNDInterpolator as LI, NearestNDInterpolator as NI
    c=np.array(pl['c'],float); w,h=pl['w'],pl['h']; k=(np.abs(m['U'][:,0]-c[0])<max(w,h)+3)&(np.abs(m['U'][:,1]-c[1])<max(w,h)+3)&(m['M']==0)&(m['N']@np.array(pl['n'])>.1); U=m['U'][k]+np.random.default_rng(1).normal(0,1e-4,(k.sum(),2)); P=m['P'][k]; X,Y=np.meshgrid(np.linspace(-w,w,nx),np.linspace(-h,h,ny)); x=X.ravel()*(-1 if pl['flip'] else 1); y=Y.ravel(); a=pl.get('rot',0); q=np.c_[x*np.cos(a)-y*np.sin(a),x*np.sin(a)+y*np.cos(a)]+c; g=LI(U,P)(q); b=np.isnan(g[:,0]); g[b]=NI(U,P)(q[b]); return [round(float(v),2) for v in g.ravel()]
def save(m,T,name,meta): # small integers, neighbours next to each other, then gzip
    for pl in meta['places'].values(): pl['g']=surface(m,pl)
    P,F=m['P'],m['F']; n=len(P)
    # order points along the triangle strip, so differences stay small
    order=np.full(n,-1); k=0; c=P[F].mean(1); 
    import scipy.sparse as sp; from scipy.sparse.csgraph import reverse_cuthill_mckee as rcm
    A=sp.coo_matrix((np.ones(3*len(F)),(F.ravel(),np.roll(F,1,1).ravel())),(n,n)).tocsr(); perm=rcm((A+A.T).tocsr(),symmetric_mode=True); order[perm]=np.arange(n); F=order[F]; F=np.array([np.roll(f,-int(f.argmin())) for f in F]); F=F[np.lexsort((F[:,1],F[:,0]))]
    g=lambda a:a[perm]; lo,hi=P.min(0),P.max(0); q=float((hi-lo).max()/7000); cols=[]; sizes=[]
    def put(a,bits): # difference to the point before, folded to positive, bytes side by side
        a=np.asarray(np.round(a),np.int64); d=np.diff(a,axis=0,prepend=np.zeros((1,)+a.shape[1:],np.int64)); M_=1<<bits; assert a.min()>=0 and a.max()<M_,(name,a.min(),a.max()); d=(d+M_//2)%M_-M_//2; z=np.where(d<0,-2*d-1,2*d).reshape(len(a),-1); 
        for j in range(z.shape[1]):
            assert z[:,j].max()<(1<<bits),(name,z[:,j].max(),bits)
            for b in range(0,bits,8): cols.append(((z[:,j]>>b)&255).astype(np.uint8).tobytes())
    put((g(P)-lo)/q,16); N=g(m['N']); s=np.abs(N).sum(1,keepdims=True); o=N[:,:2]/s; neg=N[:,2]<0; o[neg]=(1-np.abs(o[neg][:,::-1]))*np.where(o[neg]>=0,1,-1); put(o*250+250,16); U=g(m['U']); ul=U.min(0); uq=.05; put((U-ul)/uq,16); put(g(m['M'])[:,None],8) ; put(np.clip(g(m['S'])*60,0,255)[:,None],16); T=g(T); sc=np.abs(T).max(0); put(T/sc*50+50,16)
    put(F[:,:1],16); put(F[:,1:]-F[:,:1],16); st=m['st']; put((st[:,:6]-np.r_[lo,lo])/q,16); put(st[:,6:9]*100+100,16); put(st[:,9:10],8)
    if __import__('os').environ.get('SIZES'): print([ (i,len(gzip.compress(c,9))) for i,c in enumerate(cols)])
    head=json.dumps(dict(n=n,f=len(F),st=len(st),lo=[round(float(x),4) for x in lo],q=q,ul=[round(float(x),3) for x in ul],uq=uq,sc=[round(float(x),5) for x in sc],**meta)).encode(); raw=struct.pack('<I',len(head))+head+b''.join(cols); z=gzip.compress(raw,9); open(name,'wb').write(z); return len(raw),len(z)
