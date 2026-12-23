"""Terry towel over a rail."""
import numpy as np, time
from panel import *
from finish import *
WD,FR,BK=46,58,40; RY,RZ,RR=52,-20,1.35
def place(u):
    s=u[:,1]; r=RR+.55; a=np.clip(s/r,-np.pi/2,np.pi/2); y=RY+r*np.cos(a); z=RZ-r*np.sin(a); y=np.where(s<-r*np.pi/2,RY+(s+r*np.pi/2),np.where(s>r*np.pi/2,RY-(s-r*np.pi/2),y)); z=np.where(s<-r*np.pi/2,RZ+r,np.where(s>r*np.pi/2,RZ-r,z)); w=np.clip(np.abs(s)/50,0,1); return np.c_[u[:,0]*(1-.075*w),y,z+w*1.7*np.sin(u[:,0]*.40+1.)]
def sim():
    P=Panel('towel',[('end',line((-WD/2,-FR),(WD/2,-FR)),None),('sR',line((WD/2,-FR),(WD/2,BK)),None),('back',line((WD/2,BK),(-WD/2,BK)),None),('sL',line((-WD/2,BK),(-WD/2,-FR)),None)],1.15,place)
    def zone(n,p,uv): z=np.ones(len(uv)); z[(uv[:,1]<-FR+2)|(np.abs(uv[:,1]+FR-9)<2.2)]=4; return z
    g=Garment([P],[],mass=.05,bend=230,stiff=2e5,zone=zone); rail=[[-60,RY,RZ,RR,60,RY,RZ,RR]]; g.x+=np.random.default_rng(3).normal(0,.05,g.x.shape); c=(rail,rail); g.w[np.abs(g.uv[:,1])<1.3]=0
    g.run(60,caps=c,damp=2,gap=.35,mu=.9,thick=.7); g.v[:,0]+=-g.x[:,0]*.9*np.clip((RY-g.x[:,1])/50,0,1); g.v[:,2]+=6*np.sin(g.x[:,0]*.33+.6)*np.clip((RY-g.x[:,1])/40,0,1); g.run(200,caps=c,damp=1.6,gap=.35,mu=.9,thick=.7); g.run(60,caps=c,damp=8,gap=.35,mu=.9,thick=.7); return g
def make():
    g=sim(); x,idx=g.weld(); np.savez('towel_sim.npz',x=x,idx=idx,raw=g.x,uv=g.uv,tri=g.tri,part=g.part,**{f'e_{p}_{e}':np.array(g.ids(p,e)) for p in g.p for e in g.p[p].edge}); s=Piece(np.load('towel_sim.npz'),['towel'])
    s.double('towel',CLOTH,['end','sR','back','sL'],th=.75); band=(-FR+7.2,-FR+11.2); s.occ=False
    s.st=[]; s.seamline('towel',[(-WD/2+.5,-FR+1.6),(WD/2-.5,-FR+1.6)],gap=.36,lift=.4)
    s.occ=True; s.tube([(-33,RY,RZ),(-32.6,RY,RZ),(32.6,RY,RZ),(33,RY,RZ)],[.5,RR*.93,RR*.93,.5],WOOD,seg=20)
    for sx in (-1,1): s.tube([(sx*30.5,RY,RZ-.2),(sx*30.5,RY,RZ-6),(sx*30.5,RY,-33.5)],[.62,.62,.62],METAL,seg=14,up=[[0,1,0]]*3); s.tube([(sx*30.5,RY,-32.6),(sx*30.5,RY,-33.9)],[2.4,2.6],METAL,seg=22,up=[[0,1,0]]*2); s.tube([(sx*(30.5-.8),RY,RZ),(sx*(30.5+.8),RY,RZ)],[RR+.35]*2,METAL,seg=20,up=[[0,0,1]]*2)
    return s,band
if __name__=='__main__':
    t=time.time(); s,band=make(); m=s.done(); print('points',len(m['P']),'faces',len(m['F'])); T=light(m); print(save(m,T,'towel.cloth',dict(name='towel',fab=4,band=band,places=s.places((('front','towel',(0,-FR+20.5),12.5,6),)))),time.time()-t)
