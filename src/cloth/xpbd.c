// Small cloth simulator (XPBD, small steps). Units: cm, g, s. Written for the pieces in the shop window.
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef float R;
static inline R sdf(const R*G,const int*N,const R*O,R s,const R*p,R*g){ // trilinear distance and its slope
  R f[3]; int i[3]; for(int k=0;k<3;k++){ R t=(p[k]-O[k])/s; if(t<0||t>=N[k]-1.001f) return 1e3f; i[k]=(int)t; f[k]=t-i[k]; }
  #define A(a,b,c) G[((i[0]+a)*N[1]+(i[1]+b))*N[2]+(i[2]+c)]
  R c00=A(0,0,0)*(1-f[0])+A(1,0,0)*f[0],c10=A(0,1,0)*(1-f[0])+A(1,1,0)*f[0],c01=A(0,0,1)*(1-f[0])+A(1,0,1)*f[0],c11=A(0,1,1)*(1-f[0])+A(1,1,1)*f[0];
  R c0=c00*(1-f[1])+c10*f[1],c1=c01*(1-f[1])+c11*f[1],d=c0*(1-f[2])+c1*f[2];
  g[2]=c1-c0; g[1]=(c10-c00)*(1-f[2])+(c11-c01)*f[2];
  R x0=(A(0,0,0)*(1-f[1])+A(0,1,0)*f[1])*(1-f[2])+(A(0,0,1)*(1-f[1])+A(0,1,1)*f[1])*f[2],x1=(A(1,0,0)*(1-f[1])+A(1,1,0)*f[1])*(1-f[2])+(A(1,0,1)*(1-f[1])+A(1,1,1)*f[1])*f[2]; g[0]=x1-x0;
  R l=sqrtf(g[0]*g[0]+g[1]*g[1]+g[2]*g[2])+1e-9f; g[0]/=l;g[1]/=l;g[2]/=l; return d; }
static unsigned hsh(int a,int b,int c,unsigned m){ return ((unsigned)(a*73856093)^(unsigned)(b*19349663)^(unsigned)(c*83492791))%m; }
/* caps: moving round cones for the arms: ax ay az ra bx by bz rb, given at the start and the end of this call */
void run(int n,R*x,R*v,const R*w,int ne,const int*e,const R*L,const R*ae,int nb,const int*b,const R*bk,const R*ab,
  int ns,const int*s,const R*s0,R sew0,R sew1,const R*G,const int*N,const R*O,R gs,int nc,const R*C0,const R*C1,
  const int*xs,const int*xn,R thick,R body,R mu,R grav,R damp,R dt,int sub,int frames,int nt,const int*tri,R press,const R*lim){
  R h=dt/sub; R*p=malloc(n*3*sizeof(R)); unsigned M=n*2+1; int*head=malloc(M*sizeof(int)),*nxt=malloc(n*sizeof(int)); int cap=n*24,np=0; int*pr=malloc(cap*2*sizeof(int));
  for(int f=0;f<frames;f++){
    if(thick>0){ np=0; R cs=thick*1.6f; for(unsigned i=0;i<M;i++)head[i]=-1; for(int i=0;i<n;i++){ unsigned k=hsh((int)floorf(x[3*i]/cs),(int)floorf(x[3*i+1]/cs),(int)floorf(x[3*i+2]/cs),M); nxt[i]=head[k]; head[k]=i; }
      for(int i=0;i<n;i++){ int a=(int)floorf(x[3*i]/cs),c=(int)floorf(x[3*i+1]/cs),d=(int)floorf(x[3*i+2]/cs); for(int da=-1;da<2;da++)for(int dc=-1;dc<2;dc++)for(int dd=-1;dd<2;dd++) for(int j=head[hsh(a+da,c+dc,d+dd,M)];j>=0;j=nxt[j]) if(j>i){
        R q0=x[3*i]-x[3*j],q1=x[3*i+1]-x[3*j+1],q2=x[3*i+2]-x[3*j+2]; if(q0*q0+q1*q1+q2*q2>cs*cs) continue; int skip=0; for(int k=xs[i];k<xs[i+1];k++) if(xn[k]==j){skip=1;break;} if(!skip&&np<cap){ int dup=0; for(int k=np-1;k>=0&&k>np-30;k--) if(pr[2*k]==i&&pr[2*k+1]==j){dup=1;break;} if(!dup){pr[2*np]=i;pr[2*np+1]=j;np++;} } } } }
    for(int u=0;u<sub;u++){
      R T=(f+(u+1.f)/sub)/frames, clo=sew0+(sew1-sew0)*T; memcpy(p,x,n*3*sizeof(R));
      if(press!=0) for(int t=0;t<nt;t++){ const int*q=tri+3*t; R*a=x+3*q[0],*c=x+3*q[1],*d=x+3*q[2]; R U[3]={c[0]-a[0],c[1]-a[1],c[2]-a[2]},V[3]={d[0]-a[0],d[1]-a[1],d[2]-a[2]}; R nn[3]={U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]}; for(int k=0;k<3;k++)for(int m=0;m<3;m++) v[3*q[k]+m]+=nn[m]*press/6*w[q[k]]*h; }
      for(int i=0;i<n;i++) if(w[i]>0){ v[3*i+1]-=grav*h; for(int k=0;k<3;k++){ v[3*i+k]*=1-damp*h; R mv=v[3*i+k]*h; if(mv>.25f)mv=.25f; if(mv<-.25f)mv=-.25f; x[3*i+k]+=mv; } }
      for(int k=0;k<ne;k++){ int i=e[2*k],j=e[2*k+1]; R W=w[i]+w[j]; if(W==0)continue; R d[3]={x[3*i]-x[3*j],x[3*i+1]-x[3*j+1],x[3*i+2]-x[3*j+2]}; R l=sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])+1e-9f; R c=l-L[k]; R a=c<0?ae[k]*8:ae[k]; R q=-c/(W+a/(h*h))/l; for(int m=0;m<3;m++){ x[3*i+m]+=w[i]*q*d[m]; x[3*j+m]-=w[j]*q*d[m]; } }
      for(int k=0;k<nb;k++){ const int*i=b+4*k; const R*c=bk+4*k; R l[3]={0,0,0},W=0; for(int a=0;a<4;a++){ W+=w[i[a]]*c[a]*c[a]; for(int m=0;m<3;m++) l[m]+=c[a]*x[3*i[a]+m]; } if(W==0)continue; R q=-1/(W+ab[k]/(h*h)); for(int a=0;a<4;a++)for(int m=0;m<3;m++) x[3*i[a]+m]+=w[i[a]]*c[a]*l[m]*q; }
      for(int k=0;k<ns;k++){ int i=s[2*k],j=s[2*k+1]; R W=w[i]+w[j]; if(W==0)continue; R d[3]={x[3*i]-x[3*j],x[3*i+1]-x[3*j+1],x[3*i+2]-x[3*j+2]}; R l=sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])+1e-9f, c=l-s0[k]*clo; if(c<=0)continue; R q=-c/W/l; for(int m=0;m<3;m++){ x[3*i+m]+=w[i]*q*d[m]; x[3*j+m]-=w[j]*q*d[m]; } }
      if(thick>0) for(int k=0;k<np;k++){ int i=pr[2*k],j=pr[2*k+1]; R W=w[i]+w[j]; if(W==0)continue; R d[3]={x[3*i]-x[3*j],x[3*i+1]-x[3*j+1],x[3*i+2]-x[3*j+2]}; R l2=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]; if(l2>=thick*thick||l2<1e-12f)continue; R l=sqrtf(l2),q=(thick-l)/W/l*.9f; for(int m=0;m<3;m++){ x[3*i+m]+=w[i]*q*d[m]; x[3*j+m]-=w[j]*q*d[m]; }
        for(int m=0;m<3;m++){ R r=((x[3*i+m]-p[3*i+m])-(x[3*j+m]-p[3*j+m]))*.25f/W; x[3*i+m]-=w[i]*r; x[3*j+m]+=w[j]*r; } }
      for(int i=0;i<n;i++) if(w[i]>0){ R g[3]; R B=body*(lim?lim[i]:1);
        if(G){ R d=sdf(G,N,O,gs,x+3*i,g)-B; if(d<0){ R mv[3],vn=0; for(int m=0;m<3;m++) x[3*i+m]-=d*g[m]; for(int m=0;m<3;m++){ mv[m]=x[3*i+m]-p[3*i+m]; vn+=mv[m]*g[m]; } R tl=0; for(int m=0;m<3;m++){ mv[m]-=vn*g[m]; tl+=mv[m]*mv[m]; } tl=sqrtf(tl)+1e-9f; R k=mu*(-d)/tl; if(k>1)k=1; for(int m=0;m<3;m++) x[3*i+m]-=mv[m]*k; } }
        for(int c=0;c<nc;c++){ R q[8]; for(int m=0;m<8;m++) q[m]=C0[8*c+m]+(C1[8*c+m]-C0[8*c+m])*T; R ab_[3]={q[4]-q[0],q[5]-q[1],q[6]-q[2]},ap[3]={x[3*i]-q[0],x[3*i+1]-q[1],x[3*i+2]-q[2]}; R t=(ab_[0]*ap[0]+ab_[1]*ap[1]+ab_[2]*ap[2])/(ab_[0]*ab_[0]+ab_[1]*ab_[1]+ab_[2]*ab_[2]); if(t<0)t=0; if(t>1)t=1; R d[3]={ap[0]-ab_[0]*t,ap[1]-ab_[1]*t,ap[2]-ab_[2]*t}; R l=sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])+1e-9f, r=q[3]+(q[7]-q[3])*t+B; if(l<r){ R k=(r-l)/l; for(int m=0;m<3;m++) x[3*i+m]+=d[m]*k; R fr=mu*.5f*(r-l)*3; if(fr>.8f)fr=.8f; for(int m=0;m<3;m++) x[3*i+m]-=(x[3*i+m]-p[3*i+m])*fr*.5f; } }
      }
      for(int i=0;i<3*n;i++) v[i]=(x[i]-p[i])/h;
    } }
  free(p);free(head);free(nxt);free(pr);
}
