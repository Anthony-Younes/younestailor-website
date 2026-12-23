"""Six-panel cap: gores sewn together and blown up over the head ring; the peak, eyelets, button and strap are modelled."""
import numpy as np, time
PR=120
from panel import *
from finish import *
A,B_=10.1,8.35; HT=15.9; BW=9.72 # ring half axes (front-back, side), height of a gore along the cloth, its width at the ring
wid=lambda v:BW*(1-np.clip(v,0,1)**1.84)
def ringpt(th): return np.c_[B_*np.sin(th),np.zeros(len(th)),A*np.cos(th)]
def gore(k):
    v=np.linspace(0,.965,60); R=np.c_[wid(v)/2,v*HT]; tip=R[-1]; back=k in (2,3)
    if back: # half of the opening at the back, cut into two gores
        sx=1 if k==2 else -1; a=np.linspace(0,np.pi/2,20); arc=np.c_[sx*(BW/2-4.6*np.cos(a)),4.4*np.sin(a)] # from the ring up to the seam
        if k==2: E=[('ring',line((-BW/2,0),(BW/2-4.6,0)),None),('arc',arc,8),('sR',R[(R[:,1]>4.39)],None),('tip',line(tip,tip*[-1,1]),2),('sL',R[::-1]*[-1,1],28)]; E[2]=('sR',np.r_[[[wid(4.4/HT)/2,4.4]],R[R[:,1]>4.41]],21); arc[-1]=E[2][1][0]
        else: r=np.r_[[[wid(4.4/HT)/2,4.4]],R[R[:,1]>4.41]]; arc2=arc.copy(); arc2[-1]=r[0]*[-1,1]; E=[('arc',arc2[::-1],8),('ring',line((-BW/2+4.6,0),(BW/2,0)),None),('sR',R,28),('tip',line(tip,tip*[-1,1]),2),('sL',r[::-1]*[-1,1],21)]
    else: E=[('ring',line((-BW/2,0),(BW/2,0)),15),('sR',R,28),('tip',line(tip,tip*[-1,1]),2),('sL',R[::-1]*[-1,1],28)]
    th0=np.radians(30+60*k) # gores 0 and 5 meet in the middle of the front
    def place(u):
        v=u[:,1]/HT; t=th0+u[:,0]/np.maximum(wid(v),.3)*np.radians(60); p=v*np.pi/2; r=np.cos(p)**.72; return np.c_[B_*np.sin(t)*r,HT*.72*np.sin(p),A*np.cos(t)*r]
    q=Panel(f'g{k}',E,.62,place); return q
def sim():
    P=[gore(k) for k in range(6)]; S=[]
    for k in range(6): j=(k+1)%6; S.append((f'g{k}','sR',f'g{j}','sL',True))
    f=('g0','g5'); m={'*':.03}; m.update({k:.05 for k in f}); b={'*':260}; b.update({k:1500 for k in f}); g=Garment(P,S,mass=m,bend=b,stiff=4e5)
    ring=np.concatenate([g.ids(p.name,'ring') for p in P]); g.w[ring]=0; tips=np.concatenate([g.ids(p.name,'tip') for p in P]); g.s=np.r_[g.s,np.c_[tips[:-1],tips[1:]]].astype(np.int32); g.s0=np.linalg.norm(g.x[g.s[:,0]]-g.x[g.s[:,1]],axis=1).astype(np.float32)
    g.run(50,sew=(1,0.02),damp=4,thick=0,press=PR,grav=300); g.run(160,sew=(.02,.02),damp=2,thick=0,press=PR,grav=500); g.run(60,sew=(.02,.02),damp=8,thick=0,press=PR,grav=500); return g
def make():
    g=sim(); x,idx=g.weld(); names=[f'g{k}' for k in range(6)]; np.savez('cap_sim.npz',x=x,idx=idx,raw=g.x,uv=g.uv,tri=g.tri,part=g.part,**{f'e_{p}_{e}':np.array(g.ids(p,e)) for p in g.p for e in g.p[p].edge}); s=Piece(np.load('cap_sim.npz'),names,atlas=0); t=s.T; X=s.X; f=np.cross(X[t[:,1]]-X[t[:,0]],X[t[:,2]]-X[t[:,0]]); 
    if (f*X[t].mean(1)).sum()<0: s.T=t[:,::-1]; s.raw=s.raw[:,::-1]; s.N=vnormals(s.X,s.T)
    # one flat map for the whole crown: round the head and up along the cloth
    th=np.arctan2(s.X[:,0],s.X[:,2]); flat=np.c_[th*9.3,np.zeros(len(th))]; n0=s.n
    for k,p in enumerate(names):
        i=s.pid(p); r=np.where(s.part==i)[0]; s.panel(p,seams=['sR','sL']); u=s.U[-1]; Xr=s.X[s.idx[r]]; a=np.arctan2(Xr[:,0],Xr[:,2]); a=np.where((k==3)&(a>0),a-2*np.pi,a) if k==3 else np.where((k==2)&(a<0),a+2*np.pi,a) if k==2 else a; s.U[-1]=np.c_[a*9.3,s.uv[r][:,1]]
        if k in (2,3): s.hem(p,'arc',deep=.9,th=.22); s.U[-1]=s.U[-1]*0+[60,60]
        for e in ('sR','sL'): s.seamline(p,s.along(p,e,.35)[1:-1],gap=.3,lift=.0)
        s.seamline(p,s.along(p,'ring',.5),gap=.3,lift=.0)
    # inside band
    a=np.linspace(-np.pi,np.pi,60,endpoint=False); R0=ringpt(a); s.grid([R0*[.985,1,.985]+[0,0,0],R0*[.955,1,.955]+[0,2.6,0]],[np.c_[a*9.3+200,np.zeros(60)],np.c_[a*9.3+200,np.full(60,2.6)]],LINEN,[-un(R0),-un(R0)],closed=True)
    # peak
    w=np.radians(63); ta=np.linspace(-w,w,41); base=ringpt(ta); out=[]; 
    for q in np.linspace(0,1,13):
        reach=7.2*np.cos(ta/w*np.pi/2)**.74; P=base*[.995,1,.995]+np.c_[ta/w*.5*q*np.cos(ta/w*np.pi/2),np.zeros(41),reach*q]; d=np.abs(P[:,0]); cw=np.cos(ta/w*np.pi/2)**.7; P[:,1]=.12-.034*P[:,0]**2*(q*cw)**.8-.9*q**1.5*cw; out.append(P)
    G=np.array(out); du=np.gradient(G,axis=1); dv=np.gradient(G,axis=0); n=un(np.cross(dv,du)); n=np.where(n[...,1:2]<0,-n,n); n[:,0]=n[:,1]; n[:,-1]=n[:,-2]; h=.17; U=[np.c_[G[i][:,0]+300,G[i][:,2]] for i in range(13)]; s.grid(list(G+n*h),U,CLOTH,list(n)); s.grid(list(G-n*h),[u+[60,0] for u in U],CLOTH,list(-n))
    e=G[-1]; ne=n[-1]; o=un(np.c_[G[-1][:,0]*.6,np.zeros(41),G[-1][:,2]-G[0][:,2]+.6]); s.grid([e+ne*h,e+o*h*.8+ne*h*.4,e+o*h*.8-ne*h*.4,e-ne*h],[U[-1]]*4,CLOTH,[un(ne+o*.5),un(o+ne*.4),un(o-ne*.4),un(o*.5-ne)])
    for q in np.linspace(.12,.93,8): # rows of stitching on the peak
        i=q*12; a0=int(i); fr=i-a0; L=G[a0]*(1-fr)+G[min(a0+1,12)]*fr; N=un(n[a0]*(1-fr)+n[min(a0+1,12)]*fr); D=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; k=int(D[-1]/.34); c=(np.arange(k)+.5)*D[-1]/k; at=lambda t,M:np.stack([np.interp(t,D,M[:,j]) for j in range(3)],1); hh=D[-1]/k*.36; s.st.append(np.c_[at(c-hh,L+N*(h+.015)),at(c+hh,L+N*(h+.015)),at(c,N),np.zeros(k)])
    top=s.X[np.unique(s.idx[np.concatenate([s.edge(p,'tip') for p in names])])]; T0=top.mean(0); T0[1]=top[:,1].max(); s.disc(T0+[0,-.16,0],np.array([0,1.,0]),np.array([1.,0,0]),np.array([0,0,1.]),.92,.55,CLOTH,prof=((1,0),(1,.35),(.86,.72),(.6,.92),(.3,1),(0,1.02)))
    for k in range(6): # eyelets
        P,N=s.on(f'g{k}',[(0,HT*.60)]); P,N=P[0],N[0]; a=un(np.cross([0,1,0],N)); b=np.cross(N,a); th=np.linspace(0,2*np.pi,18); s.tube(P+N*.03+np.cos(th)[:,None]*a*.36+np.sin(th)[:,None]*b*.36,.13,CLOTH,seg=7,up=np.tile(N,(18,1))); s.disc(P+N*.02,N,a,b,.3,.02,BLACK,prof=((1,0),(1,1),(0,1)))
    # strap at the back with its slide
    a=np.linspace(np.pi-.62,np.pi+.62,26); S=ringpt(a)*[1.01,1,1.01]+[0,.85,0]; s.tube(S,.82,CLOTH,seg=10,flat=.12,up=un(S*[1,0,1])); c=S[9]; d=un(S[10]-S[8]); nn=un(c*[1,0,1]); s.tube([c-d*.55+nn*.12,c+d*.55+nn*.12],[1.0,1.0],METAL,seg=12,flat=.16,up=[nn,nn])
    # a turned wooden head to rest on
    s.lathe([(0,8.6),(3.6,8.2),(6.2,6.6),(7.3,3.6),(7.3,.2),(6.6,-1.6),(4.2,-3.2),(2.0,-4.6),(1.5,-7),(1.5,-12.5),(2.4,-13.8),(6.4,-14.6),(8.2,-15.2),(8.4,-16),(8.2,-16.4)],WOOD,seg=40)
    return s
if __name__=='__main__':
    t=time.time(); s=make(); m=s.done(); print('points',len(m['P']),'faces',len(m['F']),'stitches',len(m['st'])); T=light(m); f=s.X; mid=m['P'][(np.abs(m['P'][:,0])<1.2)&(m['P'][:,2]>5)&(m['M']==0)&(np.abs(m['U'][:,1]-5.9)<.8)&(np.abs(m['U'][:,0])<3)]; at=mid.mean(0); print(save(m,T,'cap.cloth',dict(name='cap',fab=2,places=dict(front=dict(c=[0,5.9],w=5.6,h=2.9,at=[0,round(float(at[1]),2),round(float(at[2]),2)],n=[0,.25,.97],flip=0,rot=0)))),time.time()-t,m['P'].min(0),m['P'].max(0))
