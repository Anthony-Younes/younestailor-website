"""Hoodie, size L: front, back, sleeves, ribbed cuffs and band, two-piece hood lying on the back."""
import numpy as np, time, os
from panel import *
from look import out as out_tris
H=1.15; W,HEM,LEN=30,28.5,61; NK,FD,BD=8.8,9.2,2.0; SH=(26,-5.6); UA=(W,-28); BAND=6.2
def body(drop,cut):
    nk=bez((0,-drop),(NK*.34,-drop*.86),(NK*.95,-drop*.52),(NK,0)) if drop>5 else bez((0,-drop),(NK*.62,-drop),(NK,-drop*.5),(NK,0))
    R=[('neckR',nk,14 if drop>5 else 10),('shR',line((NK,0),SH),15),('armR',bez(SH,(SH[0]-cut*.4,SH[1]-9),(SH[0]-cut,UA[1]+4),UA),22),('sideR',line(UA,(HEM,-LEN)),28)]
    M=lambda c:c[::-1]*[-1,1]; E=R+[('hem',line((HEM,-LEN),(-HEM,-LEN)),48)]+[(n[:-1]+'L',M(c),k) for n,c,k in R[::-1]]; return [(n,c[::-1],k) for n,c,k in E[::-1]]
def oval(sign,a,b,w,dy=66.5):
    th=np.linspace(0,np.pi,400); x=a*np.sin(th-np.pi/2); z=b*np.cos(th-np.pi/2); s=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(z)))]; s-=s[-1]/2; k=(s[-1]*2)/(2*w)
    return lambda u:np.c_[np.interp(u[:,0]*k,s,x),u[:,1]+dy,sign*np.interp(u[:,0]*k,s,z)]
Q=lambda E,n:[c for m,c,k in E if m==n][0]
arm=(length(Q(body(FD,2.2),'armR'))+length(Q(body(BD,1.2),'armR')))/2; SW,SL,CU=22,54,13.5; CW,CL=9.6,7
def cap(h): return bez((-SW,-h),(-SW*.55,-h*.97),(-SW*.5,-h*.02),(0,0),n=80)
lo,hi=2,20
for _ in range(40): m=(lo+hi)/2; lo,hi=(m,hi) if length(cap(m))<arm+.6 else (lo,m)
CH=lo; A0=np.radians(48); J=np.array([17.4,50.6,-1.2])
def axis(a,fw): d=np.array([np.sin(a),-np.cos(a),fw]); return d/np.linalg.norm(d)
def tube(side,r0,r1,y0,y1,wide):
    d=axis(A0,.08); out=np.array([np.cos(A0),np.sin(A0),0]); fwd=np.cross(d,out); fwd=fwd if fwd[2]>0 else -fwd
    def f(u): t=u[:,0]/np.interp(u[:,1],[y1,y0],[wide[1],wide[0]])*np.pi; r=np.interp(u[:,1],[y1,y0],[r1,r0]); q=J+d*(-u[:,1:2]+4)+(out*np.cos(t)[:,None]+fwd*np.sin(t)[:,None])*r[:,None]; q[:,0]*=side; return q
    return f
def sleeve(nm,side):
    c=cap(CH); E=[('capB',c,22),('capF',c[::-1]*[-1,1],22),('unF',line((SW,-CH),(CU,-SL)),40),('hem',line((CU,-SL),(-CU,-SL)),24),('unB',line((-CU,-SL),(-SW,-CH)),40)]; p=Panel(nm,E,H,tube(side,8.2,5.6,-CH,-SL,(SW,CU))); p.tri=p.tri if side>0 else p.tri[:,::-1]; return p
def cuff(nm,side):
    E=[('top',line((-CW,0),(CW,0)),24),('unF',line((CW,0),(CW,-CL)),6),('hem',line((CW,-CL),(-CW,-CL)),24),('unB',line((-CW,-CL),(-CW,0)),6)]; f=tube(side,5.2,4.6,-SL,-SL-CL,(CW,CW)); p=Panel(nm,E,.95,lambda u:f(u+[0,-SL-.6])); p.tri=p.tri if side>0 else p.tri[:,::-1]; return p
def band(nm,sign):
    w=24.5; E=[('top',line((w,0),(-w,0)),48),('sideL',line((-w,0),(-w,-BAND)),6),('hem',line((-w,-BAND),(w,-BAND)),48),('sideR',line((w,-BAND),(w,0)),6)]; f=oval(sign,20.5,15,w,66.5-LEN-.8); p=Panel(nm,E,1.0,f); p.tri=p.tri if sign>0 else p.tri[:,::-1]; return p
def match(Q_,S):
    out=[]
    for pa,ea,pb,eb in S:
        a=Q_[pa].x[Q_[pa].edge[ea]]; b=Q_[pb].x[Q_[pb].edge[eb]]; out.append((pa,ea,pb,eb,np.linalg.norm(a-b,axis=1).sum()>np.linalg.norm(a-b[::-1],axis=1).sum()))
    return out
def zone(names,part,uv):
    z=np.ones(len(uv)); n=np.array(names)[part]; f=n=='front'; z[f&(np.hypot(uv[:,0],uv[:,1]+22)<9)]=3; z[f&(np.abs(uv[:,0])<16)&(uv[:,1]<-LEN+19)]=3.5; z[np.char.startswith(n.astype(str),'cuff')|np.char.startswith(n.astype(str),'band')]=2; return z
def build():
    y0=-LEN+.4; f=Panel('front',body(FD,2.2),H,oval(1,23,17.5,W),extra=[[(-16.2,y0+1.2),(-16.2,y0+6.5),(-10.6,y0+19.5),(10.6,y0+19.5),(16.2,y0+6.5),(16.2,y0+1.2)]]); b=Panel('back',body(BD,1.2),H,oval(-1,23,17.5,W)); b.tri=b.tri[:,::-1]
    P=[f,b,sleeve('sleeveR',1),sleeve('sleeveL',-1),cuff('cuffR',1),cuff('cuffL',-1),band('bandF',1),band('bandB',-1)]; D={p.name:p for p in P}; S=[]
    for s in 'RL': S+=[('front','sh'+s,'back','sh'+s),('front','side'+s,'back','side'+s),('front','arm'+s,'sleeve'+s,'capF'),('back','arm'+s,'sleeve'+s,'capB'),('sleeve'+s,'unF','sleeve'+s,'unB'),('sleeve'+s,'hem','cuff'+s,'top'),('cuff'+s,'unF','cuff'+s,'unB'),('bandF','side'+s,'bandB','side'+s)]
    S+=[('front','hem','bandF','top'),('back','hem','bandB','top')]
    # the pattern's R is the viewer's right for all pieces
    g=Garment(P,match(D,S),mass=.031,bend={'*':60,'cuffR':70,'cuffL':70,'bandF':70,'bandB':70},stiff=2.5e5,zone=zone); return g
def arms(a,bend=.0,fw=.08):
    d=axis(a,fw); e=J+d*29; d2=axis(a-.07,fw+bend); w=e+d2*27; o=[]
    for s in (1,-1): m=np.array([s,1,1]); o+=[[*(J*m),5.0,*(e*m),4.4],[*(e*m),4.3,*(w*m),3.3]]
    return o
HD,HH=25.5,35 # depth and height of the hood
def hood(g,side):
    qF=g.x[g.ids('front','neck'+side)]; qB=g.x[g.ids('back','neck'+side)]; qF=qF if qF[0,1]<qF[-1,1] else qF[::-1]; qB=qB if np.linalg.norm(qB[0]-qF[-1])<np.linalg.norm(qB[-1]-qF[-1]) else qB[::-1]
    lf=np.r_[0,np.cumsum(np.linalg.norm(np.diff(qF,axis=0),axis=1))]; lb=np.r_[0,np.cumsum(np.linalg.norm(np.diff(qB,axis=0),axis=1))]; L=lf[-1]+lb[-1]; s=1 if side=='R' else -1
    N=np.concatenate([qF,qB[1:]]); S=np.r_[lf,lf[-1]+lb[1:]]
    E=[('nF',np.c_[-lf,np.zeros(len(lf))],14),('nB',np.c_[-lf[-1]-lb,1.2*(lb/lb[-1])**2],10),('mid',bez((-L,1.2),(-L-2.8,14),(-L-1.5,HH+3),(-13,HH+1.5),(1.0,HH),n=90),46),('face',bez((1.0,HH),(2.2,HH*.6),(1.6,HH*.3),(0,0)),30)]
    c=np.array([0,60.,-7.])
    def place(u): # from the neckline up and back, already falling over the shoulders
        t=np.clip(-u[:,0],0,L); b=np.stack([np.interp(t,S,N[:,k]) for k in range(3)],1); h=np.clip(u[:,1],0,HH+3)/HH; f=np.clip(1-(-u[:,0]/L),-.1,1.) # 1 at the face, 0 at the back
        up=np.array([0,1,0.]); back=np.array([0,0,-1.]); rise=np.sin(np.clip(h*2.4,0,np.pi*.5))*6.5; y=b[:,1]+rise-np.maximum(h-.42,0)*HH*.30*(1.1-f*.5); z=b[:,2]-h*HH*(.62+.10*f); w=np.where(True,1,1); x=b[:,0]*(1+.55*np.sin(np.pi*np.clip(h,0,1)))*np.sqrt(np.maximum(1-h**4,0))+s*2.2*np.sin(np.pi*np.clip(h,0,1)); return np.c_[x,y+1.2*(h>0),z]
    p=Panel('hood'+side,E,H,place); return p
def dress(g):
    P=[g.p[k] for k in g.p]; h=[hood(g,'R'),hood(g,'L')]; Q_={p.name:p for p in P+h}; off=dict(g.off)
    class V: pass
    S=list(g.seams); x={p:g.x[g.off[p]:g.off[p]+len(g.p[p].uv)] for p in g.p}
    for s,p in zip('RL',h):
        for e,b in (('nF','front'),('nB','back')):
            A=p.x[p.edge[e]]; B=x[b][g.p[b].edge['neck'+s]]; S.append((p.name,e,b,'neck'+s,np.linalg.norm(A-B,axis=1).sum()>np.linalg.norm(A-B[::-1],axis=1).sum()))
    S.append(('hoodR','mid','hoodL','mid',False))
    q=Garment(P+h,S,mass={'*':.031,'hoodR':.05,'hoodL':.05},bend={'*':60,'hoodR':300,'hoodL':300},stiff=2.5e5,zone=zone); q.x[:g.n]=g.x; return q
if __name__=='__main__':
    t=time.time(); B=np.load('body.npz'); g=build(); r=np.radians; print('points',g.n,'cap',round(CH,1),'arm',round(arm,1),'sew',g.s0.max())
    a=lambda d,b=0.:arms(r(d),b); g.run(45,B,sew=(1,0),caps=(a(48),a(48)),thick=0,grav=0,damp=8); print('closed',np.linalg.norm(g.x[g.s[:,0]]-g.x[g.s[:,1]],axis=1).max(),time.time()-t)
    g.run(60,B,caps=(a(48),a(26,.12)),damp=2.5,thick=.65); g.run(40,B,caps=(a(26,.12),a(60,.3)),damp=2,thick=.65); g.kick(twist=4); g.run(50,B,caps=(a(60,.3),a(17,.2)),damp=1.5,thick=.65); g.kick(twist=-3,push=(10,0,8)); g.run(130,B,caps=(a(17,.2),)*2,damp=1.4,mu=.55,thick=.65); g.run(40,B,caps=(a(17,.2),)*2,damp=8,mu=.6,thick=.65); print('body done',time.time()-t,np.abs(g.v).mean())
    g=dress(g); A=(a(17,.2),)*2; g.run(60,B,sew=(1,0),caps=A,damp=5,mu=.5,grav=250,thick=.8,sub=18); g.run(200,B,caps=A,damp=1.8,mu=.45,thick=.85,sub=18); g.run(70,B,caps=A,damp=8,mu=.6,thick=.85); print('hood',time.time()-t,np.abs(g.v).mean())
    x,idx=g.weld(); np.savez('hoodie_sim.npz',x=x,idx=idx,raw=g.x,uv=g.uv,tri=g.tri,part=g.part,**{f'e_{p}_{e}':np.array(g.ids(p,e)) for p in g.p for e in g.p[p].edge}); print(x.min(0),x.max(0))
