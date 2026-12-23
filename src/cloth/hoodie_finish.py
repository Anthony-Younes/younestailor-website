import numpy as np, time, sys
from finish import *
from scipy.ndimage import gaussian_filter1d as gf
from hoodie import LEN,SL,FD,CH,CL,BAND,HEM,W
def spline(P,n=60,k=2.2):
    P=np.array(P,float); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; t=np.linspace(0,L[-1],n); Q=np.stack([np.interp(t,L,P[:,i]) for i in range(3)],1); a,b=Q[0].copy(),Q[-1].copy(); Q=gf(Q,k,axis=0,mode='nearest'); Q[0]=a; Q[-1]=b; return Q
def make():
    s=Piece(np.load('hoodie_sim.npz'),['front','back','sleeveR','sleeveL','cuffR','cuffL','bandF','bandB','hoodR','hoodL']); s.calm('back',(0,-31),14,7); y0=-LEN+.4; pk=[(-10.6,y0+19.5),(10.6,y0+19.5),(16.2,y0+6.5),(16.2,y0),(-16.2,y0),(-16.2,y0+6.5),(-10.6,y0+19.5)]
    s.panel('front',seams=['shR','shL','armR','armL','sideR','sideL','hem','neckR','neckL'],lines=[pk+[pk[0]]]); s.panel('back',seams=['shR','shL','armR','armL','sideR','sideL','hem','neckR','neckL'])
    for k in 'RL':
        s.panel('sleeve'+k,seams=['capB','capF','unF','unB','hem']); s.panel('cuff'+k,mat=RIB,seams=['top']); s.hem('cuff'+k,'hem',deep=2.5,th=.32,mat=RIB)
        s.double('hood'+k,CLOTH,['face'],th=.42,seams=['nF','nB','mid']); [s.seamline('hood'+k,s.along('hood'+k,e,d),gap=.36,lift=l) for e,d in (('face',2.3),('mid',.5)) for l in (.235,-.235)]
        for p in ('front','back'): s.seamline(p,s.along(p,'arm'+k,.5),gap=.36,lift=.0)
    for k in 'FB': s.panel('band'+k,mat=RIB,seams=['top']); s.hem('band'+k,'hem',deep=2.5,th=.32,mat=RIB)
    # kangaroo pocket: straight at the bottom, slanted openings
    def shape(G): G=G.copy(); f=(G[...,1]-y0)/19.5; half=np.where(f<.333,16.2,16.2+(10.6-16.2)*(f-.333)/.667); G[...,0]=G[...,0]/16.2*half; return G
    puff=lambda q:.62*np.sin(np.pi*q[:,0])**.6*np.sin(np.pi*np.clip(q[:,1],0,1))**.8+.25*np.exp(-((np.abs(q[:,0]-.5)-.42)/.06)**2)*np.clip((q[:,1]-.3)*2,0,1)
    s.occ=False; s.overlay('front',-16.2,16.2,y0,y0+19.5,h=.26,step=1.1,shape=shape,puff=puff)
    lift=.62; L=lambda a,b,ins,**k:s.seamline('front',np.linspace(a,b,24),gap=.36,lift=.36,**k)
    for q in (.35,.75): L((-10.6+q,y0+19.5-q),(10.6-q,y0+19.5-q),0)
    for sx in (-1,1):
        L((sx*(16.2-.4),y0+.4),(sx*(16.2-.4),y0+6.3),0)
        for q in (.5,.95): L((sx*(16.0-q),y0+6.7),(sx*(10.7-q*.5),y0+19.1),0)
    s.occ=False
    for k,sx in (('R',1),('L',-1)): # cords through an eyelet
        E,N=s.on('hood'+k,[(-.9,3.2)]); E,N=E[0],N[0]; a=un(np.cross([0,1,0],N)); b=np.cross(N,a); s.disc(E+N*.06,N,a,b,.62,.14,METAL,prof=((1,0),(1,.6),(.85,1),(.55,1),(.45,.4),(.4,.1),(0,.05)))
        ys=np.linspace(-FD-3.2,-FD-(11.5 if sx>0 else 10.4),12); xs=sx*(3.4+.5*np.sin(np.linspace(0,2.4,12))); F,M=s.on('front',np.c_[xs,ys]); P=np.r_[[E-N*.05,E+N*.55,E+N*.75+[0,-1.0,.1]],F+M*.42]; Q=spline(P,54,2.0); s.tube(Q,.24,CORD); d=un(Q[-1]-Q[-4]); s.tube([Q[-1]-d*.1,Q[-1]+d*.2,Q[-1]+d*1.5,Q[-1]+d*1.7],[.20,.27,.27,.12],METAL)
    s.occ=True; s.dummy(keep=(57,1)); return s
P_=(('left','front',(11.4,-20.5),5.2,4.4),('right','front',(-11.4,-20.5),5.2,4.4),('chest','front',(0,-27.5),13,6),('back','back',(0,-31),15,8),('sleeve','sleeveR',(3.0,-25),4.6,3.2),('sleeveR','sleeveL',(3.0,-25),4.6,3.2)) # left and right as the wearer says it
if __name__=='__main__':
    t=time.time(); s=make(); m=s.done(); print('points',len(m['P']),'faces',len(m['F']),'stitches',len(m['st'])); T=light(m); print('light',time.time()-t); print(save(m,T,'hoodie.cloth',dict(name='hoodie',fab=1,places=s.places(P_))))
