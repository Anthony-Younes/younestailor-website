import numpy as np, time
from finish import *
from hoodie_finish import spline
from apron import surf,YB,YW,YE,TOP,WA,HE
def make():
    s=Piece(np.load('apron_sim.npz'),['apron']); py0,py1=-52,-34.5; box=[(-13.2,py0),(-13.2,py1),(13.2,py1),(13.2,py0),(-13.2,py0)]
    s.panel('apron',lines=[box]); E=('top','bibR','sideR','hem','sideL','bibL')
    for e in E: s.hem('apron',e,deep=1.9,th=.2); s.seamline('apron',s.along('apron',e,1.35),gap=.36); s.seamline('apron',s.along('apron',e,.3),gap=.36)
    s.occ=False; s.overlay('apron',-13.1,13.1,py0+.05,py1-.1,h=.16,step=1.0)
    for a,b in (((-12.8,py1-.8),(12.8,py1-.8)),((-12.8,py1-1.3),(12.8,py1-1.3)),((-12.8,py1-.1),(-12.8,py0+.35)),((12.8,py1-.1),(12.8,py0+.35)),((-12.8,py0+.35),(12.8,py0+.35)),((3.8,py1-.1),(3.8,py0+.35)),((4.2,py1-.1),(4.2,py0+.35))): s.seamline('apron',np.linspace(a,b,20),gap=.34,lift=.2)
    s.occ=True; rib=lambda P,up,w=1.4,mat=CLOTH:s.tube(P,w,mat,seg=10,flat=.09,up=up)
    top=[]
    for sx in (1,-1): # neck strap
        P0,N0=s.on('apron',[(sx*(TOP-1.5),YB-2.2)]); P0=P0[0]+N0[0]*-.25; P1=s.on('apron',[(sx*(TOP-1.5),YB-.2)])[0][0]+N0[0]*-.25; top.append((P0,P1))
    M=lambda sx:[(sx*11.0,51,10.),(sx*9.6,57.5,5.5),(sx*9.2,61.3,-.5),(sx*7.2,63.0,-6)]
    Q=np.r_[[top[0][0],top[0][1]],M(1),[(0,62.6,-9)],M(-1)[::-1],[top[1][1],top[1][0]]]; Q=spline(Q,90,2.5); q,n=surf(Q[6:-6],.3); Q[6:-6]=q; from scipy.ndimage import gaussian_filter1d as gf; Q[2:-2]=gf(Q,1.6,axis=0)[2:-2]; q,n=surf(Q,.36); Q[7:-7]=q[7:-7]; Q[3:-3]=gf(Q,.8,axis=0)[3:-3]; rib(Q,n)
    a0=np.radians(104); back,_=surf([(0,19.6,-12)],.45); C=back[0]
    for sx in (1,-1): # ties to the back, a bow, two ends
        W0,Nw=s.on('apron',[(sx*(WA-2.2),YW-1.3)]); an=np.linspace(np.radians(97),np.radians(181),30); P=np.c_[sx*np.sin(an)*17,np.linspace(W0[0][1],19.6,30),np.cos(an)*12]; P,n=surf(P,.32); P[0]=W0[0]-Nw[0]*.25; P=gf(P,1.2,axis=0,mode='nearest'); rib(P,n)
        L=np.array([(0,0,-.2),(sx*3.5,1.0,-1.9),(sx*7.0,.2,-3.0),(sx*9.4,-1.6,-2.9),(sx*9.7,-2.4,-1.9),(sx*8.4,-2.2,-1.1),(sx*4.5,-.9,-.75),(0,-.1,-.35)])+C; L=spline(L,40,1.8); d=un(np.gradient(L,axis=0)); u=un(np.cross(d,[0,1,0.])); rib(L,u,1.3)
        T=np.array([(0,0,-.5),(sx*1.6,-2.5,-.9),(sx*2.9,-9,-.6),(sx*(3.8 if sx>0 else 4.6),-17,-.6),(sx*(4.2 if sx>0 else 5.2),-26 if sx>0 else -23,-.8)])+C; T=spline(T,34,1.8); T2,n=surf(T[3:],.4); T[3:]=T2; _,n=surf(T,.4); rib(T,n,1.3)
    s.tube(np.array([(-1.0,.1,-.9),(-.4,.05,-1.2),(.4,-.05,-1.2),(1.0,-.1,-.9)])+C,[1.0,1.35,1.35,1.0],CLOTH,seg=12,flat=.62)
    s.dummy(keep=None); return s
if __name__=='__main__':
    t=time.time(); s=make(); m=s.done(); print('points',len(m['P']),'faces',len(m['F']),'stitches',len(m['st'])); T=light(m); print(save(m,T,'apron.cloth',dict(name='apron',fab=3,places=s.places((('chest','apron',(0,-13),9.5,5.5),)))),time.time()-t)
