"""Polo shirt, size L, regular fit. Front, back, two sleeves; the collar, placket and hems come in finish.py."""
import numpy as np, sys, time
from panel import *
from look import out as out_tris
H=float(__import__('os').environ.get('H',1.05)); BEND=float(__import__('os').environ.get('BEND',35))
W,HEM,LEN=26.5,26,70; NK,FD,BD=8.1,8.4,2.0; SH=(22.6,-4.6); UA=(W,-25)
def body(nm,drop,cut):
    R=[('neckR',(bez((0,-drop),(NK*.30,-drop*.80),(NK*.92,-drop*.52),(NK,0)) if drop>5 else bez((0,-drop),(NK*.62,-drop),(NK,-drop*.5),(NK,0))),18 if drop>5 else 14),('shR',line((NK,0),SH),14),('armR',bez(SH,(SH[0]-cut*.55,SH[1]-9),(SH[0]-cut*1.35,UA[1]+3.5),UA),28),('sideR',line(UA,(HEM,-LEN+6)),36),('ventR',line((HEM,-LEN+6),(HEM,-LEN)),6)]
    M=lambda c:c[::-1]*[-1,1]
    E=R+[('hem',line((HEM,-LEN),(-HEM,-LEN)),None)]+[(n[:-1]+'L',M(c),k) for n,c,k in R[::-1]]
    return E
def around(sign): # the piece lies on a wide oval around the dummy
    a,b=21.5,16.0; th=np.linspace(0,np.pi,400); x=a*np.sin(th-np.pi/2); z=b*np.cos(th-np.pi/2); s=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(z)))]; s=s-s[-1]/2; k=(s[-1]*2)/(4*W)
    return lambda u:np.c_[np.interp(u[:,0]*k,s,x),u[:,1]+66,sign*np.interp(u[:,0]*k,s,z)]
arm=length(body('f',FD,2.6)[2][1]); arb=length(body('b',BD,1.4)[2][1]); SW,SL,CU=20.5,24,18.2
def cap(h): return bez((-SW,-h),(-SW*.55,-h*.96),(-SW*.52,-h*.02),(0,0),n=80)
lo,hi=6,22
for _ in range(40): m=(lo+hi)/2; lo,hi=(m,hi) if length(cap(m))<(arm+arb)/2+.8 else (lo,m)
CH=lo; A0,A1=np.radians(52),np.radians(24); J=np.array([17.2,51.2,-1.2])
def axis(a,fw=.10): return np.array([np.sin(a),-np.cos(a),fw])
def sleeve(side):
    d=axis(A0); d/=np.linalg.norm(d); out=np.array([np.cos(A0),np.sin(A0),0]); fwd=np.cross(d,out)
    if fwd[2]<0: fwd=-fwd
    def f(u):
        r=(SW*2+3)/(2*np.pi)*np.interp(u[:,1],[-SL,-CH],[.93,1]); t=u[:,0]/SW*np.pi; q=J+d*(-u[:,1:2]+0.5)+(out*np.cos(t)[:,None]+fwd*np.sin(t)[:,None])*r[:,None]; q[:,0]*=side; return q
    return f
def sl(nm,side):
    c=cap(CH); fr=c[::-1]*[-1,1] # +x of the pattern is the front half
    E=[('capB',c,28),('capF',fr,28),('unF',line((SW,-CH),(CU,-SL)),11),('hem',line((CU,-SL),(-CU,-SL)),None),('unB',line((-CU,-SL),(-SW,-CH)),11)]
    p=Panel(nm,E[::1],H,sleeve(side)); 
    if side<0: p.tri=p.tri[:,::-1]
    return p
CO=dict(st=2.9,ht=7.7,tip=.15,drop=.8)
def collar(g,h=.62): # a flat knitted strip along the neckline, already turned over
    path=[]; seq=[('front','neckL','nFL'),('back','neckL','nBL'),('back','neckR','nBR'),('front','neckR','nFR')]; E=[]; X=[]; x0=0; c=np.array([0,0,-.6])
    for p,e,nm in seq:
        i=np.array(g.ids(p,e)); q=g.x[i]; 
        if (p=='front' and e=='neckL') or (p=='back' and e=='neckR'): pass
        path.append([p,e,nm,i,q])
    # walk from the middle of the front, over the viewer's left, round the back, to the middle again
    def go(a,start): return a if np.linalg.norm(a[4][0]-start)<np.linalg.norm(a[4][-1]-start) else [a[0],a[1],a[2],a[3][::-1],a[4][::-1]]
    front=[a for a in path if a[0]=='front']; mid=min((q for a in front for q in (a[4][0],a[4][-1])),key=lambda q:q[1]); out=[]; at=mid
    for a in path: a=go(a,at); out.append(a); at=a[4][-1]
    P3=np.concatenate([a[4][:-1] if k<3 else a[4] for k,a in enumerate(out)]); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P3,axis=0),axis=1))]; tot=s[-1]; s-=tot/2; edges=[]; k=0
    for a in out: n=len(a[4])-1; edges.append((a[2],np.array([[s[k],0],[s[k+n],0]]),n)); a.append(s[k:k+n+1]); k+=n
    # keep the true spacing of the seam points
    for e,a in zip(range(4),out): edges[e]=(out[e][2],np.c_[out[e][5],np.zeros(len(out[e][5]))],len(out[e][5])-1)
    HT,TP,DR=CO['ht'],CO['tip'],CO['drop']; edges+=[('endR',line((tot/2,0),(tot/2+TP,HT+DR)),None),('top',bez((tot/2+TP,HT+DR),(tot/2-6,HT),(0,HT),(-tot/2+6,HT),(-tot/2-TP,HT+DR)),None),('endL',line((-tot/2-TP,HT+DR),(-tot/2,0)),None)]
    X,idx=g.weld(); T_=out_tris(X,idx[g.tri],g.part[g.tri[:,0]]); nn=np.zeros_like(X); fn=np.cross(X[T_[:,1]]-X[T_[:,0]],X[T_[:,2]]-X[T_[:,0]]); [np.add.at(nn,T_[:,k],fn) for k in range(3)]; nn/=np.linalg.norm(nn,axis=1)[:,None]
    NN=np.concatenate([nn[idx[a[3]]][:-1] if k<3 else nn[idx[a[3]]] for k,a in enumerate(out)]); from scipy.ndimage import gaussian_filter1d as gf; NN=gf(NN,4.5,axis=0,mode='nearest'); NN/=np.linalg.norm(NN,axis=1)[:,None]
    un=lambda a:a/np.linalg.norm(a,axis=1)[:,None]
    def place(u):
        t=np.clip(u[:,0],-tot/2,tot/2); at=lambda A,q:np.stack([np.interp(q,s,A[:,k]) for k in range(3)],1); b=at(P3,t); d=un(at(P3,np.clip(t+1.2,-tot/2,tot/2))-at(P3,np.clip(t-1.2,-tot/2,tot/2))); m=at(NN,t); m=un(m-d*(m*d).sum(1)[:,None])
        dn=un(np.cross(m,d)); dn*=np.sign((dn*np.c_[b[:,0],np.full(len(b),-6.),b[:,2]]).sum(1))[:,None]; o=b.copy(); o[:,1]=0; o=un(o-d*(o*d).sum(1)[:,None]); up=np.array([0,1,0])-d*d[:,1:2]; up=un(un(up)-o*.12); v=u[:,1]; ST=CO['st']; r=.42; roll=np.pi*.8*r
        p1=b+up*(ST+r*.6)[...] if False else b+up*(ST+r*.75)+o*(r*1.75); ell=CO['ht']-ST-roll; w0=b+m*.8; A=w0-p1; B2=(A*dn).sum(1); disc=np.sqrt(np.maximum(B2**2-((A*A).sum(1)-ell**2),0)); L=np.maximum(-B2+disc,.5); land=w0+dn*L[:,None]; leaf=un(land-p1)
        a=np.clip((v-ST)/r,0,np.pi*.8); q=b+up*(np.minimum(v,ST)+r*np.sin(a))[:,None]+o*(r*(1-np.cos(a)))[:,None]; rest=np.maximum(v-ST-roll,0); f=v>ST+roll; q[f]=p1[f]+leaf[f]*rest[f][:,None]; return q+d*(u[:,0]-t)[:,None]
    p=Panel('collar',edges,h,place); return p,[('collar',a[2],a[0],a[1],a) for a in out]
def dress(g,h=.62):
    p,S=collar(g,h); P=[g.p[k] for k in g.p]+[p]; seams=list(g.seams)
    for c,ce,b,be,a in S:
        ids=[g.off[b]+i for i in g.p[b].edge[be]]; rv=list(a[3])!=ids; seams.append((c,ce,b,be,rv))
    def zone(names,part,uv):
        z=g.zone(names,part,uv); c=part==4; z[c]=9; z[c&(np.abs(uv[:,1]-CO['st']-.35)<.5)]=.25; return z
    q=Garment(P,seams,mass={'*':.022,'collar':.035},bend={'*':BEND,'collar':40},stiff=3e5,zone=zone); q.x[:g.n]=g.x; hold=[i for c,ce,b,be,rv in seams[len(g.seams):] for i in q.ids(b,be)]+[q.off['collar']+i for i in np.where(p.uv[:,1]<CO['st']-.1)[0]]; q.w0=q.w.copy(); q.w[hold]=0; return q
def build():
    f=Panel('front',body('f',FD,2.6)[::-1] and [(n,c[::-1],k) for n,c,k in body('f',FD,2.6)[::-1]],H,around(1),extra=[[(-1.7,-FD-.3),(-1.7,-FD-15.55),(1.7,-FD-15.55),(1.7,-FD-.3)]]); b=Panel('back',[(n,c[::-1],k) for n,c,k in body('b',BD,1.4)[::-1]],H,around(-1)); b.tri=b.tri[:,::-1]
    S=[]
    for s in 'RL': S+=[('front','sh'+s,'back','sh'+s,False),('front','side'+s,'back','side'+s,False)]
    # curves of the body run from shoulder to underarm (R) and the other way (L)
    for s,p in (('R','sleeveR'),('L','sleeveL')):
        S+=[('front','arm'+s,p,'capF',None),('back','arm'+s,p,'capB',None),(p,'unF',p,'unB',True)]
    P=[f,b,sl('sleeveR',1),sl('sleeveL',-1)]; Q={p.name:p for p in P}; out=[]
    for pa,ea,pb,eb,rv in S:
        if rv is None: # match the ends by height
            ya=Q[pa].uv[Q[pa].edge[ea]][:,1]; yb=Q[pb].uv[Q[pb].edge[eb]][:,1]; rv=(ya[0]>ya[-1])!=(yb[0]>yb[-1])
        else:
            ya=Q[pa].uv[Q[pa].edge[ea]]; yb=Q[pb].uv[Q[pb].edge[eb]]; k=1 if abs(ya[0,1]-ya[-1,1])>.5 else 0; rv=(ya[0,k]>ya[-1,k])!=(yb[0,k]>yb[-1,k])
        out.append((pa,ea,pb,eb,rv))
    def zone(names,part,uv):
        z=np.ones(len(uv)); body_=part<2; z[body_&(uv[:,1]<-LEN+2.6)]=7; z[~body_&(uv[:,1]<-SL+2.4)]=7; chest=(part==0)&(np.abs(np.abs(uv[:,0])-10.5)<5.5)&(np.abs(uv[:,1]+19)<5.5); z[chest]=6; z[(part==0)&(np.abs(uv[:,0])<1.9)&(uv[:,1]>-FD-15)]=8; return z
    g=Garment(P,out,mass=.022,bend=BEND,stiff=3e5,zone=zone); g.zone=zone; return g
def arms(a,ea=.0): # upper arm and forearm, as round cones
    d=axis(a); d/=np.linalg.norm(d); e=J+d*29; d2=axis(a-.05,.10+ea); d2/=np.linalg.norm(d2); w=e+d2*26; o=[]
    for s in (1,-1): m=np.array([s,1,1]); o+=[[*(J*m),4.9,*(e*m),4.2],[*(e*m),4.4,*(w*m),3.0]]
    return o
if __name__=='__main__':
    t=time.time(); B=np.load('body.npz'); g=build(); print('points',g.n,'cap',round(CH,1),'arm',round(arm,1),round(arb,1),'sew max',g.s0.max())
    g.run(40,B,sew=(1,.0),caps=(arms(A0),arms(A0)),thick=0,grav=0,damp=8); print('closed',np.linalg.norm(g.x[g.s[:,0]]-g.x[g.s[:,1]],axis=1).max(),time.time()-t)
    D=np.degrees; R=np.radians
    g.run(50,B,caps=(arms(A0),arms(R(22))),damp=3); g.run(60,B,caps=(arms(R(22)),)*2,damp=2)
    g.run(40,B,caps=(arms(R(22)),arms(R(74))),damp=2); g.kick(twist=5.5); g.run(14,B,caps=(arms(R(74)),)*2,damp=1.5); g.run(45,B,caps=(arms(R(74)),arms(R(24))),damp=1.5); g.kick(twist=-3.5,push=(18,0,10)); g.run(40,B,caps=(arms(R(24)),)*2,damp=1.5)
    g.run(150,B,caps=(arms(R(24)),)*2,damp=1.2,mu=.6); g.run(70,B,caps=(arms(R(24)),)*2,damp=8,mu=.6); print('done',time.time()-t,'speed',np.abs(g.v).mean())
    import pickle; pickle.dump(g,open('polo_1.pkl','wb')) if False else None
    g=dress(g); A=(arms(R(24)),)*2; g.run(40,B,sew=(1,0),caps=A,damp=6,mu=.6,grav=300,thick=.5); g.run(140,B,caps=A,damp=2,mu=.6,thick=.5); g.run(70,B,caps=A,damp=8,mu=.6,thick=.5); print('collar on',time.time()-t,np.abs(g.v).mean())
    x,idx=g.weld(); np.savez('polo_sim.npz',x=x,idx=idx,raw=g.x,uv=g.uv,tri=g.tri,part=g.part,**{f'e_{p}_{e}':np.array(g.ids(p,e)) for p in g.p for e in g.p[p].edge}); print(x.min(0),x.max(0))
