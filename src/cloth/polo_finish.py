import numpy as np, sys, time
from finish import *
from polo import LEN,SL,FD,CH,HEM,W
def make():
    s=Piece(np.load('polo_sim.npz'),['front','back','sleeveR','sleeveL','collar']); B=lambda d:lambda u:CLOTH
    x=1.65; bot=-FD-15.5; e=.05; s.panel('front',seams=['shR','shL','armR','armL','sideR','sideL'],lines=[[[-x-e,-FD+1],[-x-e,bot-e],[x+e,bot-e],[x+e,-FD+1]]]); s.panel('back',seams=['shR','shL','armR','armL','sideR','sideL'])
    cuff=lambda u:np.where(u[:,1]<-SL+2.6,RIB,CLOTH) # the exact line is drawn by the browser: rib in the file's head
    for k in ('sleeveR','sleeveL'):
        s.panel(k,mat=cuff,seams=['capB','capF','unF','unB']); s.hem(k,'hem',deep=2.4,mat=RIB)
    for p in ('front','back'):
        s.hem(p,'hem'); s.hem(p,'ventR',deep=1.1,th=.16); s.hem(p,'ventL',deep=1.1,th=.16)
        for d in (1.9,2.35): s.seamline(p,s.along(p,'hem',d),gap=.36)
        for v in 'RL': s.seamline(p,s.along(p,'vent'+v,.7),gap=.34)
        for v in 'RL': s.seamline(p,s.along(p,'sh'+v,.45),gap=.34)
    # collar: two layers and a round edge
    s.panel('collar',mat=RIB,off=.11); i=s.pid('collar'); r=np.where(s.part==i)[0]; new=np.full(len(s.part),-1); new[r]=np.arange(len(r)); t=new[s.raw[s.part[s.raw[:,0]]==i]]; u=s.uv[r]; s.add(s.X[s.idx[r]]-s.N[s.idx[r]]*.11,-s.N[s.idx[r]],u+[i*s.at,0],RIB,t[:,::-1])
    e=np.r_[s.edge('collar','endR')[:-1],s.edge('collar','top')[:-1],s.edge('collar','endL')]; P=s.X[s.idx[e]]; N=s.N[s.idx[e]]; d=un(np.gradient(P,axis=0)); o=un(np.cross(d,N)); c=s.on('collar',s.uv[e]*[.985,.93])[0]; o*=np.sign(((P-c)*o).sum(1).mean()); U=s.uv[e]+[i*s.at,0]; s.grid([P+N*.11,P+o*.09+N*.05,P+o*.09-N*.05,P-N*.11],[U]*4,RIB,[un(N+o*.5),un(o+N*.4),un(o-N*.4),un(o*.5-N)])
    # placket with three buttons
    x=1.65; bot=-FD-15.5; top=lambda x_:np.interp(np.abs(x_),[0,1.65],[-FD,-FD+.8])
    def shape(G): G=G.copy(); f=(G[...,1]-bot)/(-FD-bot); G[...,1]=bot+f*(top(G[...,0])-bot); return G
    s.occ=False; s.overlay('front',-x,x,bot,-FD,h=.2,step=.8,shape=shape)
    q=s.X.copy() # stitching and buttons sit on the placket
    L=lambda pts,**k:s.seamline('front',pts,lift=.235,**k)
    for sx in (-1,1): L([[sx*(x-.28),-FD],[sx*(x-.28),bot+.28]],gap=.3)
    L([[-x+.28,bot+.28],[x-.28,bot+.28]],gap=.3); L([[-x+.28,bot+2.2],[x-.28,bot+2.2]],gap=.3)
    for y in (-FD-1.6,-FD-6.9,-FD-12.2): s.button('front',[0,y])
    s.occ=True; s.dummy(keep=(57,-3)); return s
P_=(('left','front',(10.6,-19.5),5.2,4.4),('right','front',(-10.6,-19.5),5.2,4.4),('back','back',(0,-17),14,8),('sleeve','sleeveR',(3.2,-14.5),4.4,3.4),('sleeveR','sleeveL',(3.2,-14.5),4.4,3.4)) # left and right as the wearer says it
if __name__=='__main__':
    t=time.time(); s=make(); m=s.done(); print('points',len(m['P']),'faces',len(m['F']),'stitches',len(m['st'])); T=light(m); print('light',time.time()-t,T[:,0].min(),T[:,0].max()); np.savez('polo_fin.npz',**m,T=T); print(save(m,T,'polo.cloth',dict(name='polo',fab=0,rib=[1.5*s.at,3.5*s.at,round(-SL+2.6,2)],places=s.places(P_))))
