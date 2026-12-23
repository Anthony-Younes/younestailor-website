"""Bib apron in canvas on the dummy: one piece, pinned where neck strap and ties pull."""
import numpy as np, time
from panel import *
H=1.15; TOP,WA,HE=13.6,33.5,33.0; YB,YW,YE=-1.5,-27.5,-71
def shape():
    R=[('bibR',bez((TOP,YB),(TOP+.6,YB-11),(TOP+4,YB-22),(WA,YW)),30),('sideR',line((WA,YW),(HE,YE)),None)]; M=lambda c:c[::-1]*[-1,1]
    E=[('top',line((-TOP,YB),(TOP,YB)),None)]+R+[('hem',line((HE,YE),(-HE,YE)),None)]+[(n[:-1]+'L',M(c),k) for n,c,k in R[::-1]]; return [(n,c[::-1],k) for n,c,k in E[::-1]]
B=np.load('body.npz')
def surf(p,off): # push points to a distance from the dummy
    from scipy.ndimage import map_coordinates as mc
    p=np.array(p,float); G=B['G'];
    for _ in range(12):
        q=((p-B['O'])/B['S']).T; d=mc(G,q,order=1,mode='nearest'); g=np.stack([mc(G,q+np.eye(3)[k][:,None]*.5,order=1,mode='nearest')-mc(G,q-np.eye(3)[k][:,None]*.5,order=1,mode='nearest') for k in range(3)],1); g/=np.linalg.norm(g,axis=1)[:,None]+1e-9; p=p+g*(off-d)[:,None]
    return p,g
def place(u): # wrapped round the front
    r=np.interp(u[:,1],[-71,-52,-27,-12,0],[21,20.5,18.2,17,16]); b=np.interp(u[:,1],[-71,-52,-27,-12,0],[17,16.5,13.4,13.4,12.8]); t=u[:,0]/((r+b)/2); return np.c_[np.sin(t)*r,u[:,1]+47.5,np.cos(t)*b+.8]
def zone(names,part,uv):
    z=np.ones(len(uv)); z[uv[:,1]>YB-4]=6; z[uv[:,1]<YE+3]=4; z[(np.abs(uv[:,0])<9)&(uv[:,1]>YB-22)]=3; z[(np.abs(uv[:,0])<13)&(uv[:,1]<-31)&(uv[:,1]>-52)]=3; return z
if __name__=='__main__':
    t=time.time(); g=Garment([Panel('apron',shape(),H,place,extra=[[(-13.2,-34.5),(13.2,-34.5),(13.2,-52),(-13.2,-52),(-13.2,-34.5)]])],[],mass=.03,bend=75,stiff=4e5,zone=zone); print('points',g.n)
    uv=g.uv; top=np.array(g.ids('apron','top')); wr=[i for i in range(g.n) if abs(abs(uv[i,0])-WA)<1.6 and abs(uv[i,1]-YW+1.2)<1.7]; print('pins',len(wr))
    goal,_=surf(place(uv[top])*[1,1,1.0],.55); c=np.array(wr); s=np.sign(uv[c,0]); a=np.radians(104); w0=np.c_[np.sin(a)*17*s,np.full(len(c),20.5)+(uv[c,1]-YW),np.full(len(c),np.cos(a)*11.5)]+0.; w0,_=surf(w0,.55); w0[:,2]+=(np.abs(uv[c,0])-WA)*-.6
    g.w[top[[0,1,-2,-1]]]=0; g.w[c]=0; x0=g.x.copy(); n=40
    for k in range(n):
        f=(k+1)/n; f=f*f*(3-2*f); g.x[top[[0,1,-2,-1]]]=(x0[top]*(1-f)+goal*f)[[0,1,-2,-1]]; g.x[c]=x0[c]*(1-f)+w0*f; g.run(2,B,damp=3,thick=.6,grav=500)
    g.run(120,B,damp=1.6,mu=.35,thick=.6); g.kick(push=(9,0,6),noise=2); g.run(160,B,damp=1.4,mu=.4,thick=.6); g.run(60,B,damp=8,mu=.5,thick=.6); print('done',time.time()-t,np.abs(g.v).mean())
    x,idx=g.weld(); np.savez('apron_sim.npz',x=x,idx=idx,raw=g.x,uv=g.uv,tri=g.tri,part=g.part,**{f'e_{p}_{e}':np.array(g.ids(p,e)) for p in g.p for e in g.p[p].edge}); print(x.min(0),x.max(0))
