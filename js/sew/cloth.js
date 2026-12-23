// The pieces in the shop window as real cloth: patterns cut in centimetres, sewn and draped in a simulator (src/cloth/),
// with the light that reaches every point stored in the file. This file only draws them. WebGL 2, no library.
const lin = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });

/** Reads a .cloth file: columns of small differences, gzipped. */
export async function readCloth(url) {
  const r = await fetch(url); if (!r.ok) throw Error(url);
  const raw = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const hl = new DataView(raw.buffer).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + hl))); let at = 4 + hl;
  const col = (n, bytes) => { const a = raw.subarray(at, at += n), b = bytes > 1 ? raw.subarray(at, at += n) : null, o = new Int32Array(n); const m = bytes > 1 ? 65535 : 255; let v = 0; for (let i = 0; i < n; i++) { const z = b ? a[i] | b[i] << 8 : a[i]; v = (v + (z & 1 ? -(z + 1) / 2 : z / 2)) & m; o[i] = v; } return o; };
  const cols = (k, n, bytes) => Array.from({ length: k }, () => col(n, bytes)), n = h.n, V = new ArrayBuffer(n * 36), f = new Float32Array(V), s8 = new Uint8Array(V);
  const P = cols(3, n, 2), N = cols(2, n, 2), U = cols(2, n, 2), M = col(n, 1), S = col(n, 2), T = cols(9, n, 2);
  for (let i = 0; i < n; i++) {
    const j = i * 9; for (let k = 0; k < 3; k++) f[j + k] = P[k][i] * h.q + h.lo[k];
    let x = N[0][i] / 250 - 1, y = N[1][i] / 250 - 1; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = x; x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(t)) * (y >= 0 ? 1 : -1); } const l = Math.hypot(x, y, z) || 1;
    new Int8Array(V, i * 36 + 12, 4).set([x / l * 127, y / l * 127, z / l * 127, 0]); s8[i * 36 + 15] = M[i];
    f[j + 4] = U[0][i] * h.uq + h.ul[0]; f[j + 5] = U[1][i] * h.uq + h.ul[1]; for (let k = 0; k < 9; k++) s8[i * 36 + 24 + k] = Math.round((T[k][i] - 50) * 2.54 + 128); s8[i * 36 + 33] = S[i];
  }
  const a = col(h.f, 2), d = cols(2, h.f, 2), I = new Uint16Array(h.f * 3); for (let i = 0; i < h.f; i++) { I[i * 3] = a[i]; I[i * 3 + 1] = a[i] + d[0][i]; I[i * 3 + 2] = a[i] + d[1][i]; }
  const m = h.st, st = new Float32Array(m * 9), sp = cols(6, m, 2), sn = cols(3, m, 2); for (let i = 0; i < m; i++) { for (let k = 0; k < 6; k++) st[i * 9 + k] = sp[k][i] * h.q + h.lo[k % 3]; for (let k = 0; k < 3; k++) st[i * 9 + 6 + k] = sn[k][i] / 100 - 1; }
  return { ...h, V, I, st };
}

/** The nine smooth functions of a direction. */
const sh = ([x, y, z]) => [0.282095, 0.488603 * y, 0.488603 * z, 0.488603 * x, 1.092548 * x * y, 1.092548 * y * z, 0.315392 * (3 * z * z - 1), 1.092548 * x * z, 0.546274 * (x * x - y * y)];

const FAB = `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float weave(vec2 u, float k){ // height of the cloth itself, u in cm
  if(k<.5){ vec2 q=u*vec2(6.2,7.2)*3.14159; return .5+.5*sin(q.x+q.y)*sin(q.x-q.y); }                         // pique
  if(k<1.5){ vec2 q=u*vec2(8.,11.); float c=abs(fract(q.x)-.5); return (.5+.5*sin((q.y+c*1.5)*6.2832))*(1.-smoothstep(.36,.5,c)); } // knit
  if(k<2.5){ return .5+.5*sin((u.x+u.y*.9)*62.); }                                                            // twill
  if(k<3.5){ vec2 q=u*34.; return .5+.25*sin(q.x)*(1.+sign(sin(q.y*.5)))*.5+.25*sin(q.y); }                    // canvas
  vec2 q=u*4.6, i=floor(q); float h=0.; for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){ vec2 g=i+vec2(a,b); vec2 r=vec2(hash(g),hash(g+7.3)); h=max(h,(1.-smoothstep(.0,.78,length(q-g-r)))*(.6+.4*hash(g+3.1))); } return h; // terry loops
}
float ribs(vec2 u){ float c=abs(fract(u.x*3.4)-.5)*2.; return smoothstep(0.,.75,c); }`;

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 P; layout(location=1) in vec4 Nm; layout(location=2) in vec2 U; layout(location=3) in vec4 A; layout(location=4) in vec4 B; layout(location=5) in vec2 C;
uniform mat4 VP; uniform mat3 R; uniform vec3 piv; uniform vec3 E[9]; uniform float K[9]; uniform float sc[9];
out vec3 w, n, amb; out vec2 u; out float key, seam_; flat out int m_;
void main(){
  vec3 q=R*(P-piv)+piv; w=q; n=R*Nm.xyz; u=U; m_=int(Nm.w*127.+.5); seam_=C.y*4.25;
  float T[9]=float[9](A.x,A.y,A.z,A.w,B.x,B.y,B.z,B.w,C.x); amb=vec3(0.); key=0.; for(int i=0;i<9;i++){ float t=(T[i]*255.-128.)/127.*sc[i]; amb+=E[i]*t; key+=K[i]*t; }
  amb=max(amb,vec3(.004)); key=max(key,0.); gl_Position=VP*vec4(q,1.);
}`;
const FS = `#version 300 es
precision highp float; precision highp int;
in vec3 w, n, amb; in vec2 u; in float key, seam_; flat in int m_; out vec4 o;
uniform vec3 eye, lamp, tint, lampc; uniform float fab; uniform float px;
uniform vec4 place; uniform vec2 turn; uniform sampler2D tc, tn; uniform float has, tex; uniform vec2 band; uniform vec3 rib;
${FAB}
vec3 bump(vec3 N, vec3 dU, vec3 dV, float hx, float hy, float k){ return normalize(N-(dU*hx+dV*hy)*k); }
void main(){
  int m=m_; float seam=seam_; if(u.x>rib.x&&u.x<rib.y&&m<2){ m=u.y<rib.z?1:0; seam=min(seam,abs(u.y-rib.z)); } // knitted edge of a sleeve
  vec3 N=normalize(n), V=normalize(eye-w); bool back=!gl_FrontFacing; if(back) N=-N;
  vec3 a=dFdx(w), b=dFdy(w); vec2 c=dFdx(u), d=dFdy(u); float det=c.x*d.y-d.x*c.y; float sg=det<0.?-1.:1.; vec3 dU=normalize((a*d.y-b*c.y)*sg+1e-9), dV=normalize((b*c.x-a*d.x)*sg+1e-9);
  float cm=max(length(vec2(c.x,d.x)),length(vec2(c.y,d.y))); // cm per pixel
  vec3 col=tint; float rough=1., spec=0., ao=1., sheen=.16; float mot=noise(u*1.7)*.5+noise(u*7.)*.5; vec3 N0=N;
  float fb=fab; if(fab>3.5&&u.y>band.x&&u.y<band.y){ fb=3.; float eb=min(u.y-band.x,band.y-u.y); ao*=.80+.2*smoothstep(.0,.25,eb); } // the flat woven stripe of a towel
  if(m==0||m==1){
    float per=fb<.5?.15:fb<1.5?.12:fb<2.5?.1:fb<3.5?.18:.26, vis=1.-smoothstep(per*.10,per*.36,cm); float e=max(.012,cm*.6);
    if(m==1){ float per2=.29, v2=1.-smoothstep(per2*.16,per2*.46,cm); float h=ribs(u), hx=(ribs(u+vec2(e,0.))-h)/e; N=bump(N,dU,dV,hx,0.,.05*v2); ao*=mix(1.,.58+.42*h,v2); vis*=.35; }
    if(vis>0.){ float h=weave(u,fb), hx=(weave(u+vec2(e,0.),fb)-h)/e, hy=(weave(u+vec2(0.,e),fb)-h)/e; float dp=fb<.5?.028:fb<1.5?.012:fb<2.5?.008:fb<3.5?.012:.05; N=bump(N,dU,dV,hx,hy,dp*vis); ao*=mix(1.,.62+.38*h,vis*(fb>3.5?1.:.8)); }
    if(fb>3.5){ float q=noise(u*3.)*.45+noise(u*9.)*.55; ao*=.80+.34*q; N=normalize(N+(dU*(noise(u*8.)-.5)+dV*(noise(u*8.+40.)-.5))*.38); }
    col*=.93+.14*mot; float g=smoothstep(.02,.10,seam); ao*=mix(.55,1.,g); if(seam<.5){ float r=(noise(u*5.)-.5)*(1.-seam*2.); N=normalize(N+(dU+dV)*r*.22); }
  } else if(m==2){ col=vec3(.62,.57,.48); vec2 q=u*30.; float vis=1.-smoothstep(.03,.12,cm); ao*=mix(1.,.8+.2*sin(q.x)*sin(q.y),vis); col*=.9+.2*mot; ao*=mix(.62,1.,smoothstep(.03,.12,seam)); sheen=.06; }
  else if(m==3){ float g=noise(vec2(u.x*2.,u.y*26.))*.6+noise(vec2(u.x*5.,u.y*70.))*.4; col=mix(vec3(.13,.055,.022),vec3(.34,.16,.07),g); spec=.35; rough=.35; sheen=0.; }
  else if(m==4){ col=vec3(.5,.51,.53); spec=1.; rough=.22; sheen=0.; }
  else if(m==5){ col=mix(vec3(.72,.69,.62),tint,.55); spec=.5; rough=.3; sheen=0.; float r=min(min(length(u-vec2(.2,.2)),length(u-vec2(-.2,.2))),min(length(u-vec2(.2,-.2)),length(u-vec2(-.2,-.2)))); ao*=smoothstep(.07,.12,r); }
  else if(m==6){ col=vec3(.80,.78,.73); float q=sin((u.y*5.+u.x*.8)*6.2832); ao*=.86+.14*q; }
  else { col=vec3(.012,.011,.011); spec=.25; rough=.4; sheen=0.; }
  float stitched=0.; vec3 tl=vec3(0.); vec2 q0=u-place.xy, q1=vec2(q0.x*turn.x+q0.y*turn.y,q0.y*turn.x-q0.x*turn.y)/place.zw, tt=q1*.5+.5, gx=dFdx(tt), gy=dFdy(tt);
  if(has>.5&&m==0&&!back&&abs(q1.x)<1.15&&abs(q1.y)<1.15){ // embroidery: its own small picture of strands, laid on the cloth
    vec4 k=textureGrad(tc,tt,gx,gy), z=textureGrad(tn,tt,gx,gy); float sx=sign(place.z); vec2 aw=abs(place.zw);
    vec2 ld=vec2(dot(lamp,dU)*turn.x+dot(lamp,dV)*turn.y,dot(lamp,dV)*turn.x-dot(lamp,dU)*turn.y); ld.x*=sx; float lod=log2(tex/(2.*aw.x)); // so that blur is measured in cm
    float s=textureLod(tc,tt+ld*.035/aw,lod-4.2).a*.55+textureLod(tc,tt+ld*.10/aw,lod-2.9).a*.5; ao*=1.-.54*clamp(s,0.,1.)*(1.-k.a);
    vec2 e=vec2(.12)/aw; float w0=lod-2.8; vec2 g=vec2(textureLod(tc,tt+vec2(e.x,0.),w0).a-textureLod(tc,tt-vec2(e.x,0.),w0).a,textureLod(tc,tt+vec2(0.,e.y),w0).a-textureLod(tc,tt-vec2(0.,e.y),w0).a); g.x*=sx; g=vec2(g.x*turn.x-g.y*turn.y,g.y*turn.x+g.x*turn.y); N=normalize(N+(dU*g.x+dV*g.y)*.38*(1.-k.a)); // the cloth is drawn in a little around it
    stitched=smoothstep(0.,.9,k.a);
    if(k.a>.004){ col=mix(col,k.rgb/k.a,stitched); vec4 y=(z/k.a)*2.-1.; vec2 v=vec2(y.x*sx,y.y); v=vec2(v.x*turn.x-v.y*turn.y,v.y*turn.x+v.x*turn.y); float an=.5*atan(y.w,y.z); vec2 d2=vec2(cos(an)*sx,sin(an)); d2=vec2(d2.x*turn.x-d2.y*turn.y,d2.y*turn.x+d2.x*turn.y);
      vec3 M=normalize(dU*v.x+dV*v.y+N0*sqrt(max(.04,1.-dot(v,v)))); N=normalize(mix(N,M,stitched)); tl=normalize(dU*d2.x+dV*d2.y); tl=normalize(tl-N*dot(tl,N)); ao=mix(ao,1.,stitched*.92); } }
  float k0=dot(N0,lamp), k1=dot(N,lamp), det2=clamp((max(k1,0.)+.10)/(max(k0,0.)+.10),0.,2.2); vec3 E=amb*mix(1.,ao,.9)*(1.+.25*(N.y-N0.y)); float kk=key*det2*mix(1.,ao,.75);
  if(back){ E*=.5; kk*=.18; col*=.85; }
  vec3 L=col*(E+lampc*kk); float f=1.-max(dot(N,V),0.); L+=mix(col,vec3(1.),.10)*sheen*f*f*f*(E+lampc*key)*ao*(1.-stitched);
  if(spec>0.){ vec3 H=normalize(lamp+V); float p=2./(rough*rough*rough*rough)+2.; float s=pow(max(dot(N,H),0.),p)*(p+2.)*.04; vec3 rf=reflect(-V,N); L+=spec*(lampc*min(s,6.)*key*.6+mix(vec3(.05),vec3(.55),smoothstep(-.2,.9,rf.y))*(.05+.5*pow(f,4.))*amb*2.); }
  if(stitched>0.){ vec3 H=normalize(lamp+V); float th=dot(tl,H), an=pow(max(0.,1.-th*th),30.)*pow(max(dot(N,lamp),0.)+.03,.7), a2=pow(max(0.,1.-dot(tl,V)*dot(tl,V)),8.); L+=stitched*(col*.8+.14)*(lampc*an*key*1.25+amb*a2*.10); }
  L*=1.03; L=mix(L,.72+.28*(1.-exp(-(L-.72)/.28)),step(.72,L)); o=vec4(pow(clamp(L,0.,1.),vec3(1./2.2)),1.);
}`;
// one round strand per stitch, for top stitching
const SVS = `#version 300 es
precision highp float; layout(location=0) in vec2 q; layout(location=1) in vec3 a; layout(location=2) in vec3 b; layout(location=3) in vec3 m;
uniform mat4 VP; uniform mat3 R; uniform vec3 piv, eye; uniform vec3 E[9]; uniform float K[9]; uniform float rad; out vec3 n, sd, nn, amb; out float s, t, key, side_;
float Y(int i, vec3 d){ float x=d.x,y=d.y,z=d.z; return i==0?.282095:i==1?.488603*y:i==2?.488603*z:i==3?.488603*x:i==4?1.092548*x*y:i==5?1.092548*y*z:i==6?.315392*(3.*z*z-1.):i==7?1.092548*x*z:.546274*(x*x-y*y); }
void main(){ vec3 p=mix(a,b,q.x); p=R*(p-piv)+piv; vec3 M=normalize(R*m), g=normalize(R*(b-a)); p+=M*(.008+.018*sin(q.x*3.14159)); vec3 e=normalize(eye-p); vec3 side=normalize(cross(g,e)); p+=side*q.y*rad*(.55+.45*sin(q.x*3.14159)); nn=normalize(cross(side,g)); if(dot(nn,e)<0.) nn=-nn; side_=smoothstep(.06,.42,dot(M,e)); sd=side; s=q.y; t=q.x; n=M;
  float A[3]=float[3](1.,.6667,.25); amb=vec3(0.); key=0.; vec3 o=normalize(m); for(int i=0;i<9;i++){ float y=Y(i,o)*A[i==0?0:i<4?1:2]; amb+=E[i]*y; key+=K[i]*y; } key=max(key,0.); amb=max(amb,vec3(.01)); gl_Position=VP*vec4(p,1.); gl_Position.z-=7.6/gl_Position.w; /* 2 mm toward the viewer, so that no stitch of a lower layer shines through */ }`;
const SFS = `#version 300 es
precision highp float; in vec3 n, sd, nn, amb; in float s, t, key, side_; uniform vec3 lamp, lampc, tint; uniform float fade; out vec4 o;
void main(){ vec3 N=normalize(sd*s+nn*sqrt(max(0.,1.-s*s))); float k=(max(dot(N,lamp),0.)+.1)/(max(dot(n,lamp),0.)+.1); vec3 L=tint*(amb+lampc*key*min(k,1.8))*(.6+.4*sqrt(1.-s*s))*(.75+.25*sin(t*3.14)); L*=1.03; L=mix(L,.72+.28*(1.-exp(-(L-.72)/.28)),step(.72,L)); o=vec4(pow(clamp(L,0.,1.),vec3(1./2.2)),1.)*(fade>1.5?1.:fade*side_); }`;
// the wall of the shop: white panels with grooves, and the shadow of the piece on it
const WVS = `#version 300 es
layout(location=0) in vec2 q; uniform mat4 IVP; out vec3 far; void main(){ vec4 p=IVP*vec4(q,1.,1.); far=p.xyz/p.w; gl_Position=vec4(q,.9999,1.); }`;
const WFS = `#version 300 es
precision highp float; in vec3 far; uniform vec3 eye, lamp; uniform float wall; uniform mat4 SM; uniform sampler2D sh; uniform vec3 paint; out vec4 o; ${FAB}
void main(){ vec3 d=normalize(far-eye); float t=(wall-eye.z)/d.z; vec3 p=eye+d*t; float g=fract((p.y+4.)/9.6)*9.6, w=fwidth(p.y); vec3 c=paint; float l=.80+.13*smoothstep(-60.,90.,-p.x*.7+p.y*.6);
  float gr=smoothstep(0.,w+.10,g)*smoothstep(0.,w+.10,9.6-g); float lip=1.-smoothstep(.0,.9,g); l*=mix(.36,1.,smoothstep(.35-w,.55+w,g)); l+=.07*smoothstep(9.6-.5-w,9.6-.12,g); l*=.985+.03*noise(p.xy*vec2(.7,5.));
  vec4 s=SM*vec4(p,1.); vec2 u=s.xy*.5+.5; float k=0.; for(int i=0;i<5;i++) k+=textureLod(sh,u+vec2(float(i)-2.,float(2-i)*.6)*.004,2.6+float(i)*.35).r; k/=5.; float far2=textureLod(sh,u,5.2).r; l*=1.-.42*k-.22*far2; vec3 L=c*l; o=vec4(pow(L,vec3(1./2.2)),1.); }`;
const DFS = `#version 300 es
precision mediump float; out vec4 o; void main(){ o=vec4(1.); }`;

// a sheet of cloth that hangs and moves a little; same threads, same light
const FLVS = `#version 300 es
precision highp float; layout(location=0) in vec2 q; uniform mat4 VP; uniform vec4 sheet; uniform float time, amp; uniform vec3 touch, bulb; uniform vec4 calm; uniform vec3 E[9];
out vec3 w, n, amb; out vec2 u; out float key, seam_; flat out int m_;
float wv(vec2 p){ float a=sin(p.x*.30+p.y*.055+time*.50+1.1*sin(p.y*.10-time*.21)), b=sin(p.x*.17-p.y*.12-time*.33+2.), c=sin(p.x*.62+p.y*.20+time*.78+1.7*sin(p.y*.17+time*.15)); vec2 d=(p-calm.xy)/calm.zw; float k=mix(.30,1.,smoothstep(.55,1.5,length(d))); vec2 t=p-touch.xy; return amp*k*(a*.62+b*.55+c*.20)-touch.z*exp(-dot(t,t)/11.); }
float Y(int i, vec3 d){ float x=d.x,y=d.y,z=d.z; return i==0?.282095:i==1?.488603*y:i==2?.488603*z:i==3?.488603*x:i==4?1.092548*x*y:i==5?1.092548*y*z:i==6?.315392*(3.*z*z-1.):i==7?1.092548*x*z:.546274*(x*x-y*y); }
void main(){ vec2 p=mix(sheet.xy,sheet.zw,q); float z=wv(p), e=.16; n=normalize(vec3(z-wv(p+vec2(e,0.)),z-wv(p+vec2(0.,e)),e)); w=vec3(p,z); u=p; m_=0; seam_=9.; float A[3]=float[3](1.,.6667,.25); amb=vec3(0.); for(int i=0;i<9;i++) amb+=E[i]*Y(i,n)*A[i==0?0:i<4?1:2]; amb*=.80+.20*smoothstep(-1.2,1.2,z/max(amp,.01)); vec3 L=bulb-w; float d=length(L); key=max(dot(n,L/d),0.)*(.40+.95/(1.+pow(length(bulb.xy-p)/15.,2.))); gl_Position=VP*vec4(w,1.); }`;
const PVS = `#version 300 es
precision highp float; layout(location=0) in vec2 q; layout(location=1) in vec4 ab; layout(location=2) in vec4 c; uniform vec2 half_; uniform float rad, need; out vec2 p; out float l; flat out vec3 col; flat out vec2 d; flat out float id;
void main(){ vec2 a=ab.xy, b=ab.zw, v=b-a; l=length(v); d=v/max(l,1e-4); vec2 n=vec2(-d.y,d.x); float r=rad*(.94+.12*fract(float(gl_InstanceID)*.618)); p=vec2(q.x*(l+2.*r)-r,(q.y*2.-1.)*r)/r; l/=r; vec2 w=a+d*p.x*r+n*p.y*r; col=c.rgb*(.95+.1*fract(float(gl_InstanceID)*.7548)); id=c.a; gl_Position=vec4(w/half_,0.,1.); }`;
const PFS = `#version 300 es
precision highp float; in vec2 p; in float l; flat in vec3 col; flat in vec2 d; flat in float id; layout(location=0) out vec4 A; layout(location=1) out vec4 B;
void main(){ float over=max(max(-p.x,p.x-l),0.), r2=over*over+p.y*p.y; if(r2>1.) discard; float t=clamp(p.x/l,0.,1.), z=sqrt(max(0.,1.-r2)); vec2 n=vec2(-d.y,d.x); float puff=id<.5?.47:.18, arch=(2.*t-1.); arch*=abs(arch);
  float ply=sin(p.x*1.25+p.y*2.4)*.16; vec2 N=n*(p.y*.80+ply*(1.-p.y*p.y))+d*(arch*puff+(over>0.?sign(p.x)*over*.5:0.)); float k=length(N); if(k>.97) N*=.97/k; float sh=1.-.50*p.y*p.y*abs(p.y); sh*=mix(1.,.72,smoothstep(.80,1.,abs(2.*t-1.)));
  A=vec4(col*sh,1.); vec2 c2=vec2(d.x*d.x-d.y*d.y,2.*d.x*d.y); B=vec4(N*.5+.5,c2*.5+.5); }`;

const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function look(e, t) { const z = norm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); }
function inv(m) { const a = [...m], o = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; for (let c = 0; c < 4; c++) { let p = c; for (let r = c; r < 4; r++) if (Math.abs(a[r * 4 + c]) > Math.abs(a[p * 4 + c])) p = r; for (let k = 0; k < 4; k++) { [a[c * 4 + k], a[p * 4 + k]] = [a[p * 4 + k], a[c * 4 + k]]; [o[c * 4 + k], o[p * 4 + k]] = [o[p * 4 + k], o[c * 4 + k]]; } const d = a[c * 4 + c]; for (let k = 0; k < 4; k++) { a[c * 4 + k] /= d; o[c * 4 + k] /= d; } for (let r = 0; r < 4; r++) if (r !== c) { const f = a[r * 4 + c]; for (let k = 0; k < 4; k++) { a[r * 4 + k] -= f * a[c * 4 + k]; o[r * 4 + k] -= f * o[c * 4 + k]; } } } return new Float32Array(o); }

/** Without a graphics chip the browser would compute every pixel by hand: such devices get the drawn version. (?gl=soft is for our own tests.) */
const SOFT = /[?&]gl=soft/.test(location.search);
let able = null;
export const canDraw = () => {
  if (able !== null) return able; able = false; if (!('WebGL2RenderingContext' in window) || !('DecompressionStream' in window)) return able;
  const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !SOFT }); if (!g) return able; const i = g.getExtension('WEBGL_debug_renderer_info'), name = String(g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER));
  able = SOFT || !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name); g.getExtension('WEBGL_lose_context')?.loseContext(); return able;
};

export function clothStage(canvas, { paint = '#eceae6', smooth = true } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: smooth, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !SOFT }); if (!gl) return null;
  const begin = (v, f) => { const p = gl.createProgram(), o = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, c]) => { const x = gl.createShader(t); gl.shaderSource(x, c); gl.compileShader(x); gl.attachShader(p, x); return x; }); gl.linkProgram(p); return { p, o }; };
  const settle = ({ p, o }) => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(o.map((x) => gl.getShaderInfoLog(x)).join() || gl.getProgramInfoLog(p)); const U = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); U[n] = gl.getUniformLocation(p, n); } return { p, U }; };
  const par = gl.getExtension('KHR_parallel_shader_compile');
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const once = (v, f) => { let q, g; const get = () => (g ??= settle(q ??= begin(v, f))); get.begin = () => (q ??= begin(v, f)); return get; }, main_ = once(VS, FS), top_ = once(SVS, SFS), wall_ = once(WVS, WFS), flat_ = once(VS, DFS), pat_ = once(PVS, PFS), flag_ = once(FLVS, FS);
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const strip = gl.createBuffer(); { const v = []; for (let i = 0; i <= 4; i++) v.push(i / 4, -1, i / 4, 1); gl.bindBuffer(gl.ARRAY_BUFFER, strip); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); }
  let sheet = null;
  function strands({ needle: [a, z], thread: [t0, t1, t2], r }, o) { // needle and thread at the working point
    const g = top_(), Q = g.U, run = (pts, tint, rad) => { const d = new Float32Array((pts.length - 1) * 9); for (let i = 0; i < pts.length - 1; i++) d.set([...pts[i], ...pts[i + 1], ...o.n], i * 9); gl.bindVertexArray(dyn); gl.bindBuffer(gl.ARRAY_BUFFER, dynb); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.uniform1f(Q.rad, rad); gl.uniform3fv(Q.tint, tint); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 10, pts.length - 1); };
    gl.useProgram(g.p); gl.uniformMatrix4fv(Q.VP, false, o.VP); gl.uniformMatrix3fv(Q.R, false, o.R); gl.uniform3fv(Q.piv, o.piv); gl.uniform3fv(Q.eye, o.eye); gl.uniform3fv(Q.E, o.E); gl.uniform1fv(Q.K, o.K); gl.uniform3fv(Q.lamp, o.lamp); gl.uniform3f(Q.lampc, 1.02, 0.97, 0.90); gl.uniform1f(Q.fade, 2);
    const T = []; for (let i = 0; i <= 14; i++) { const k = i / 14; T.push(t0.map((v, j) => v * (1 - k) ** 2 + t1[j] * 2 * k * (1 - k) + t2[j] * k * k)); } run(T, lin(o.tint), r * 0.42);
    const M = []; for (let i = 0; i <= 5; i++) M.push(a.map((v, j) => v + (z[j] - v) * i / 5)); run(M, [0.62, 0.64, 0.67], r);
  }
  const dyn = gl.createVertexArray(), dynb = gl.createBuffer(); gl.bindVertexArray(dyn); gl.bindBuffer(gl.ARRAY_BUFFER, strip); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, dynb); [1, 2, 3].forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 36, i * 12); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null);
  const SZ = 256, st = gl.createTexture(), sf = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, st); gl.texStorage2D(gl.TEXTURE_2D, 8, gl.R8, SZ, SZ); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, sf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, st, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  // light of the room: soft white from above and the front, a little warm from the floor
  const room = (() => { const E = Array.from({ length: 9 }, () => [0, 0, 0]), n = 600; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), p = i * 2.399963, d = [Math.cos(p) * r, y, Math.sin(p) * r], up = 0.5 + 0.5 * y, fr = 0.5 + 0.5 * d[2], L = [0.30 + 0.85 * up * (0.35 + 0.65 * fr) + 0.12 * (1 - up), 0.31 + 0.86 * up * (0.35 + 0.65 * fr) + 0.10 * (1 - up), 0.34 + 0.90 * up * (0.35 + 0.65 * fr) + 0.08 * (1 - up)], b = sh(d); for (let k = 0; k < 9; k++) for (let c = 0; c < 3; c++) E[k][c] += L[c] * b[k] * 4 * Math.PI / n; } return E; })();
  function rotateRoom(yaw) { // the same light, seen from the turned piece
    const n = 60, E = new Float32Array(27), c = Math.cos(yaw), s = Math.sin(yaw); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), p = i * 2.399963, d = [Math.cos(p) * r, y, Math.sin(p) * r], w = [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c], b = sh(w), o = sh(d); const L = [0, 0, 0]; for (let k = 0; k < 9; k++) for (let q = 0; q < 3; q++) L[q] += room[k][q] * b[k]; for (let k = 0; k < 9; k++) for (let q = 0; q < 3; q++) E[k * 3 + q] += L[q] * o[k] * 4 * Math.PI / n; } return E;
  }
  /** A small picture of sewn thread. st: [ax ay bx by] in cm, y down; col: 0..1 linear rgb + kind (0 satin, 1 rows). */
  const quads = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quads); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  function patch(hw, hh, size = 1024) {
    const a = hw >= hh ? size : Math.max(64, Math.round(size * hw / hh / 4) * 4), b = hw >= hh ? Math.max(64, Math.round(size * hh / hw / 4) * 4) : size, lv = Math.floor(Math.log2(Math.max(a, b))) + 1;
    const T = [0, 1].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, lv, gl.RGBA8, a, b); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; });
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); T.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.viewport(0, 0, a, b); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    let vao = null, buf = null, n = 0, done = 0, rad = 0.021;
    const mips = () => { for (const t of T) { gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); } };
    return {
      T, hw, hh, tex: a, get n() { return n; }, get done() { return done; },
      set(st, col, r = 0.021) {
        rad = r; n = st.length / 4; const d = new Float32Array(n * 8); for (let i = 0; i < n; i++) { d[i * 8] = st[i * 4]; d[i * 8 + 1] = -st[i * 4 + 1]; d[i * 8 + 2] = st[i * 4 + 2]; d[i * 8 + 3] = -st[i * 4 + 3]; d.set(col.subarray(i * 4, i * 4 + 4), i * 8 + 4); }
        vao ??= gl.createVertexArray(); buf ??= gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, quads); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); for (const l of [1, 2]) { gl.enableVertexAttribArray(l); gl.vertexAttribDivisor(l, 1); } this.clear();
      },
      clear() { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, a, b); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); done = 0; mips(); },
      /** Sews on to stitch number k; what is sewn stays. */
      sew(k) { const pat = pat_(); k = Math.min(n, Math.round(k)); if (k < done) this.clear(); if (k === done) return; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, a, b); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(pat.p); gl.uniform2f(pat.U.half_, hw, hh); gl.uniform1f(pat.U.rad, rad); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (const l of [1, 2]) gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, done * 32 + (l - 1) * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, k - done); done = k; gl.bindFramebuffer(gl.FRAMEBUFFER, null); mips(); },
      free() { T.forEach((t) => gl.deleteTexture(t)); gl.deleteFramebuffer(f); },
    };
  }
  return {
    gl, patch, lin, /** Prepares the drawing beside the page's own work. */
    async warm(sheetOnly) { const L = (sheetOnly ? [flag_, top_, pat_] : [main_, top_, wall_, flat_, pat_]).map((f) => (f.begin(), f)); const nap = (ms) => new Promise((r) => setTimeout(r, ms)); for (let i = 0; par && i < 200 && !L.every((f) => gl.getProgramParameter(f.begin().p, par.COMPLETION_STATUS_KHR)); i++) await nap(25); for (const f of L) { f(); await nap(0); } },
    load(c) {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, c.V, gl.STATIC_DRAW);
      for (const [l, n, t, z, o] of [[0, 3, gl.FLOAT, false, 0], [1, 4, gl.BYTE, true, 12], [2, 2, gl.FLOAT, false, 16], [3, 4, gl.UNSIGNED_BYTE, true, 24], [4, 4, gl.UNSIGNED_BYTE, true, 28], [5, 2, gl.UNSIGNED_BYTE, true, 32]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, z, 36, o); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, c.I, gl.STATIC_DRAW);
      const sv = gl.createVertexArray(); gl.bindVertexArray(sv); gl.bindBuffer(gl.ARRAY_BUFFER, strip); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, c.st, gl.STATIC_DRAW); [1, 2, 3].forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 36, i * 12); gl.vertexAttribDivisor(l, 1); });
      gl.bindVertexArray(null); return { ...c, vao, sv, sb: gl.getParameter(gl.ARRAY_BUFFER_BINDING), V: null, count: c.I.length, m: c.st.length / 9 };
    },
    /** Top stitching that lies under the embroidery is not drawn. */
    cover(p, at, d) {
      const n = at.n, h = norm(cross([0, 1, 0], n)), v = cross(n, h), q = 0.12, W = Math.ceil(d.w / q) + 4, H = Math.ceil(d.h / q) + 4, on = new Uint8Array(W * H), cell = (x, y) => { const a = Math.round((x + d.w / 2) / q) + 2, b = Math.round((y + d.h / 2) / q) + 2; return a > 0 && b > 0 && a < W - 1 && b < H - 1 ? b * W + a : -1; };
      for (let i = 0; i < d.st.length; i += 4) { const x0 = d.st[i], y0 = -d.st[i + 1], x1 = d.st[i + 2], y1 = -d.st[i + 3], k = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / q)); for (let j = 0; j <= k; j++) { const c = cell(x0 + (x1 - x0) * j / k, y0 + (y1 - y0) * j / k); if (c >= 0) on[c] = on[c - 1] = on[c + 1] = 1; } }
      const keep = []; for (let i = 0; i < p.st.length; i += 9) { const m = [0, 1, 2].map((k) => (p.st[i + k] + p.st[i + 3 + k]) / 2 - at.at[k]), z = dot(m, n); if (Math.abs(z) < 2.4) { const c = cell(dot(m, h), dot(m, v)); if (c >= 0 && on[c]) continue; } for (let k = 0; k < 9; k++) keep.push(p.st[i + k]); }
      gl.bindBuffer(gl.ARRAY_BUFFER, p.sb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(keep), gl.STATIC_DRAW); p.m = keep.length / 9;
    },
    /** The sheet of cloth. w: width of the picture in cm; t: seconds; amp: height of the folds in cm. */
    flag(o) {
      const W = canvas.width, H = canvas.height, w = o.w, h = w * H / W, D = w * 1.7, fg = flag_(), f = 2 * D / h, nr = 4, fr = D * 3, PJ = new Float32Array([f * H / W, 0, 0, 0, 0, f, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, 2 * fr * nr / (nr - fr), 0]), VP = mul(PJ, look([0, 0, D], [0, 0, 0])), U = fg.U, b = o.bulb, dir = norm([b[0] * 0.35 - w * 0.16, b[1] * 0.35 + h * 0.34, 13]);
      if (!sheet) { const nx = 150, ny = 96, v = new Float32Array((nx + 1) * (ny + 1) * 2), I = new Uint16Array(nx * ny * 6); let k = 0; for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) { v[k++] = x / nx; v[k++] = y / ny; } k = 0; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * (nx + 1) + x; I.set([i, i + 1, i + nx + 2, i, i + nx + 2, i + nx + 1], k); k += 6; } const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); sheet = { a, n: I.length }; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(fg.p); const E = rotateRoom(0).map((v) => v * 0.33);
      gl.uniformMatrix4fv(U.VP, false, VP); gl.uniform4f(U.sheet, -w * 0.56, -h * 0.56, w * 0.56, h * 0.56); gl.uniform1f(U.time, o.t); gl.uniform1f(U.amp, o.amp); gl.uniform3fv(U.touch, o.touch ?? [0, 0, 0]); gl.uniform3fv(U.bulb, b); gl.uniform4fv(U.calm, o.calm); gl.uniform3fv(U.E, E); gl.uniform3f(U.eye, 0, 0, D); gl.uniform3fv(U.lamp, dir); gl.uniform3fv(U.tint, lin(o.tint)); gl.uniform3f(U.lampc, 1.02, 0.97, 0.9); gl.uniform1f(U.fab, 2); gl.uniform2f(U.band, 9e9, 9e9);
      gl.uniform1i(U.tc, 1); gl.uniform1i(U.tn, 2); gl.uniform1f(U.has, o.sewn ? 1 : 0); if (o.sewn) { const q = o.sewn; gl.uniform4f(U.place, o.calm[0], o.calm[1], q.hw, q.hh); gl.uniform2f(U.turn, 1, 0); gl.uniform1f(U.tex, q.tex); q.T.forEach((t, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.activeTexture(gl.TEXTURE0); }
      gl.bindVertexArray(sheet.a); gl.drawElements(gl.TRIANGLES, sheet.n, gl.UNSIGNED_SHORT, 0);
      if (o.needle) strands(o.needle, { VP, R: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), piv: [0, 0, 0], eye: [0, 0, D], E, K: new Float32Array(9).map((_, i) => sh(dir)[i] * 3.2), lamp: dir, n: [0, 0, 1], tint: '#f7f5f0' });
      gl.bindVertexArray(null);
    },
    /** o: { piece, yaw, target, dist, fov, tint, thread, fab, lamp, wall, stitches } */
    draw(o) {
      const main = main_(), top = top_(), wall = wall_(), flat = flat_();
      const W = canvas.width, H = canvas.height, { piece: p, yaw = 0, target: t = [0, 30, 0], dist = 260, pitch = 0.05, pan = 0, fov = 0.36, fab = 0, piv = [0, 0, 0] } = o, lamp = norm(o.lamp ?? [-0.72, 0.58, 0.55]), col = lin(o.tint);
      const eye = [t[0] + Math.sin(pan) * Math.cos(pitch) * dist, t[1] + Math.sin(pitch) * dist, t[2] + Math.cos(pan) * Math.cos(pitch) * dist], f = 1 / Math.tan(fov / 2), nr = 20, fr = 700, PJ = new Float32Array([f * H / W, 0, 0, 0, 0, f, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, 2 * fr * nr / (nr - fr), 0]), VP = mul(PJ, look(eye, t));
      const c = Math.cos(yaw), s = Math.sin(yaw), R = new Float32Array([c, 0, -s, 0, 1, 0, s, 0, c]), ol = [lamp[0] * c - lamp[2] * s, lamp[1], lamp[0] * s + lamp[2] * c], b = sh(ol), K = new Float32Array(9).map((_, i) => b[i] * (i ? i < 4 ? 0.94 : 0.72 : 1) * Math.PI * 1.3), E = rotateRoom(yaw).map((v) => v * 0.33);
      const wz = o.wall ?? -34, SM = (() => { // flat shadow: along the lamp, onto the wall
        const x = [1, 0, 0], q = 1 / (o.reach ?? 70); return new Float32Array([q, 0, 0, 0, 0, q, 0, 0, -lamp[0] / lamp[2] * q, -lamp[1] / lamp[2] * q, 0, 0, (-t[0] + lamp[0] / lamp[2] * wz) * q, (-t[1] + lamp[1] / lamp[2] * wz) * q, 0, 1]); })();
      const mesh = (g, vp) => { gl.useProgram(g.p); const U = g.U; gl.uniformMatrix4fv(U.VP, false, vp); gl.uniformMatrix3fv(U.R, false, R); gl.uniform3fv(U.piv, piv); if (U.E) { gl.uniform3fv(U.E, E); gl.uniform1fv(U.K, K); gl.uniform1fv(U.sc, p.sc); } gl.bindVertexArray(p.vao); };
      gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, sf); gl.viewport(0, 0, SZ, SZ); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); mesh(flat, SM); gl.drawElements(gl.TRIANGLES, p.count, gl.UNSIGNED_SHORT, 0); gl.bindTexture(gl.TEXTURE_2D, st); gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(wall.p); gl.uniformMatrix4fv(wall.U.IVP, false, inv(VP)); gl.uniform3fv(wall.U.eye, eye); gl.uniform1f(wall.U.wall, wz); gl.uniformMatrix4fv(wall.U.SM, false, SM); gl.uniform3fv(wall.U.paint, lin(paint)); gl.uniform1i(wall.U.sh, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, st); gl.bindVertexArray(quad); gl.depthMask(false); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
      mesh(main, VP); const U = main.U; gl.uniform3fv(U.eye, eye); gl.uniform3fv(U.lamp, lamp); gl.uniform3fv(U.tint, col); gl.uniform3f(U.lampc, 1.02, 0.97, 0.90); gl.uniform1f(U.fab, fab); gl.uniform2fv(U.band, p.band ?? [9, 9]); gl.uniform3fv(U.rib, p.rib ?? [9, 9, 9]); gl.uniform1i(U.tc, 1); gl.uniform1i(U.tn, 2); gl.uniform1f(U.has, o.sewn ? 1 : 0); if (o.sewn) { const { patch: q, at } = o.sewn; gl.uniform4f(U.place, at.c[0], at.c[1], q.hw * (at.flip ? -1 : 1), q.hh); gl.uniform2f(U.turn, Math.cos(at.rot ?? 0), Math.sin(at.rot ?? 0)); gl.uniform1f(U.tex, q.tex); q.T.forEach((t, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.activeTexture(gl.TEXTURE0); } gl.drawElements(gl.TRIANGLES, p.count, gl.UNSIGNED_SHORT, 0);
      const cmpx = dist * Math.tan(fov / 2) * 2 / H, fade = Math.min(1, Math.max(0, (0.125 - cmpx) / 0.06)); if (p.m && fade) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.useProgram(top.p); gl.uniform1f(top.U.fade, fade); const Q = top.U; gl.uniformMatrix4fv(Q.VP, false, VP); gl.uniformMatrix3fv(Q.R, false, R); gl.uniform3fv(Q.piv, piv); gl.uniform3fv(Q.eye, eye); gl.uniform3fv(Q.E, E); gl.uniform1fv(Q.K, K); gl.uniform1f(Q.rad, Math.max(0.042, dist * Math.tan(fov / 2) / H * 1.1)); gl.uniform3fv(Q.lamp, lamp); gl.uniform3f(Q.lampc, 1.02, 0.97, 0.90); gl.uniform3fv(Q.tint, col.map((v) => v * 1.12 + 0.012)); gl.bindVertexArray(p.sv); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 10, p.m); gl.disable(gl.BLEND); gl.depthMask(true); }
      if (o.needle) strands(o.needle, { VP, R, piv, eye, E, K, lamp, n: [-s, 0.25, c], tint: o.threadTint ?? '#f4f1ea' });
      gl.bindVertexArray(null);
    },
  };
}
