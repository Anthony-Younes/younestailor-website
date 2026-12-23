// Draws embroidery as real 3D thread: every stitch is a small round strand with its own direction,
// height and sheen, lit by one lamp. No library. WebGL 2.
import { digitise } from './stitch.js';

const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
const walk = (d, step) => { probe.setAttribute('d', d); const L = probe.getTotalLength(), n = Math.max(2, Math.round(L / step)), o = []; for (let i = 0; i <= n; i++) { const p = probe.getPointAtLength(L * i / n); o.push([p.x, p.y]); } return o; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const hash = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };

/** How far each covered pixel is from the edge of its shape: gives the padding its round shoulders. */
function depth({ width: w, height: h, data }) {
  const d = new Float32Array(w * h); for (let i = 0; i < d.length; i++) d[i] = data[i * 4 + 3] > 110 ? 1e3 : 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41); }
  for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41); }
  return (x, y) => d[Math.min(h - 1, Math.max(0, y | 0)) * w + Math.min(w - 1, Math.max(0, x | 0))];
}

/** One region of a drawing becomes stitches: [ax ay az bx by bz r g b arch part radius slopeX slopeY] */
function stitch(R, out) {
  const [r, g, b] = rgb(R.c), k = R.k ?? 0, z = R.z ?? 0;
  const put = (ax, ay, az, bx, by, bz, arch, rad, sx = 0, sy = 0) => { const v = .94 + hash(out.length) * .12; out.push([ax, ay, az, bx, by, bz, r * v, g * v, b * v, arch, k, rad, sx, sy]); };
  if (R.f || R.img) {
    let x0 = 1e4, y0 = 1e4, x1 = -1e4, y1 = -1e4; const pad = 3;
    if (R.img) { const [x, y, s] = R.img; x0 = x; y0 = y; x1 = x + s; y1 = y + s * 1.07; } else for (const [x, y] of walk(R.f, 7)) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const q = R.img ? 3 : 1, w = Math.ceil((x1 - x0 + pad * 2) * q), h = Math.ceil((y1 - y0 + pad * 2) * q), c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.scale(q, q); x.translate(pad - x0, pad - y0); if (R.img) x.drawImage(R.src, x0, y0, x1 - x0, y1 - y0); else x.fill(new Path2D(R.f));
    const m = x.getImageData(0, 0, w, h), st = digitise(m, { angle: R.a ?? -24, gap: (R.g ?? (R.img ? 1.7 : 3)) * q, maxLen: (R.m ?? 28) * q, brick: !R.img && (R.m ?? 28) < 45 }), d = depth(m), puff = R.p ?? 8, rad = R.img ? 1.05 : 1.75;
    const up = (px, py) => { const t = Math.min(1, d(px, py) / q / (puff * 1.35)); return z + puff * Math.sqrt(1 - (1 - t) ** 2) + (R.fold?.(px / q + x0 - pad, py / q + y0 - pad) ?? 0); };
    const tuck = (ax, ay, bx, by) => { if (d(ax, ay) > 4) return [ax, ay]; const l = Math.hypot(bx - ax, by - ay) || 1, c = Math.min(5, l * .4); return [ax + (bx - ax) / l * c, ay + (by - ay) / l * c]; };
    if (!R.img && puff > 4) { const U = digitise(m, { angle: (R.a ?? -24) + 90, gap: 5.2, maxLen: 60, brick: true }), low = (px, py) => z - 2 + (up(px, py) - z) * .62; for (let i = 0; i < U.length; i += 4) { const v = .5, [ax, ay] = tuck(U[i], U[i + 1], U[i + 2], U[i + 3]), [bx, by] = tuck(U[i + 2], U[i + 3], U[i], U[i + 1]); if (Math.hypot(bx - ax, by - ay) > 4 && d((ax + bx) / 2, (ay + by) / 2) > 3) out.push([ax + x0 - pad, ay + y0 - pad, low(ax, ay), bx + x0 - pad, by + y0 - pad, low(bx, by), r * v, g * v, b * v, 0, k, 3.2, 0, 0]); } }
    for (let i = 0; i < st.length; i += 4) {
      const l = Math.hypot(st[i + 2] - st[i], st[i + 3] - st[i + 1]) / q, mx = (st[i] + st[i + 2]) / 2, my = (st[i + 1] + st[i + 3]) / 2, e = 3 * q;
      put(st[i] / q + x0 - pad, st[i + 1] / q + y0 - pad, up(st[i], st[i + 1]), st[i + 2] / q + x0 - pad, st[i + 3] / q + y0 - pad, up(st[i + 2], st[i + 3]), Math.min(puff * .5, l * .09), rad, (up(mx + e, my) - up(mx - e, my)) / 6, (up(mx, my + e) - up(mx, my - e)) / 6);
    }
    return;
  }
  for (const d of (R.s ?? R.r ?? R.t).split(/(?=M)/).filter(s => s.length > 3)) {
    if (R.s) { const P = walk(d, R.g ?? 2.7), n = P.length, w = R.w / 2; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], c = P[Math.min(n - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / l * w, ny = (c[0] - a[0]) / l * w, [x, y] = P[i], s = i % 2 ? 1 : -1; put(x - nx * s, y - ny * s, z, x + nx * s, y + ny * s, z, R.h ?? 5, R.rad ?? 1.6); } }
    else { const l = R.t ? 26 : R.l ?? 12, P = walk(d, R.t ? 26 : l * 1.6), n = P.length; for (let i = 1; i < n; i++) { const f = R.t ? 1 : l / (l * 1.6), [ax, ay] = P[i - 1], [bx, by] = P[i]; put(ax, ay, z, ax + (bx - ax) * f, ay + (by - ay) * f, z, R.t ? 0 : 2, R.rad ?? 1.5); } }
  }
}

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 q; layout(location=1) in vec3 a; layout(location=2) in vec3 b; layout(location=3) in vec4 c; layout(location=4) in vec3 m; layout(location=5) in vec2 sl;
uniform mat4 V; uniform vec2 F;  uniform float prog, soft, fat, flat_; uniform vec4 J[5]; uniform vec4 K[5]; uniform vec3 off; uniform float bend;
out vec3 N, S, T, C, E; out float s, z, u, len;
void main(){
  float k = clamp((prog*(1.+soft)-m.x)/soft,0.,1.);
  if(k<=0.){ gl_Position=vec4(2.,2.,2.,1.); return; }
  float t=q.x; vec3 d=b-a, p=a+d*t; p.z+=c.a*4.*t*(1.-t); vec3 g=normalize(d+vec3(0.,0.,c.a*4.*(1.-2.*t)));
  int i=int(m.y+.5); vec4 j=J[i], h=K[i]; float cs=cos(j.z), sn=sin(j.z); mat2 r=mat2(cs,sn,-sn,cs);
  p.xy=r*(p.xy-j.xy)+j.xy+h.xy; p.z+=h.z; g.xy=r*g.xy; z=p.z;
  p.z-=bend*(p.x-300.)*(p.x-300.)*.001; p.z+=(1.-k)*(1.-k)*90.; if(flat_>.5) p.z=0.;
  vec4 w=V*vec4(p.xy-300.,p.z,1.); w.xyz+=off; vec3 G=normalize(mat3(V)*g), e=normalize(-w.xyz);
  vec3 up=normalize(mat3(V)*vec3(r*-sl,1.)); up=normalize(mix(e,up,.8)); vec3 side=normalize(cross(G,e)), sd=normalize(cross(G,up)); float rad=m.z*fat*length(V[0].xyz)*mix(.7,1.,smoothstep(0.,.14,t)*smoothstep(1.,.86,t))*smoothstep(0.,.4,k);
  w.xyz+=side*q.y*rad; N=normalize(cross(sd,G)); S=sd; T=G; C=c.rgb; E=e; s=q.y; u=t; len=length(d);
  gl_Position=vec4(w.x*F.x,w.y*F.y,-w.z*.5-1.,-w.z);
}`;
const FS = `#version 300 es
precision highp float;
in vec3 N,S,T,C,E; in float s,z,u,len; uniform vec3 lamp; uniform float twist, dim; out vec4 o;
void main(){
  vec3 n=normalize(S*s+N*sqrt(max(0.,1.-s*s))), t=normalize(T);
  n=normalize(n+t*sin(u*len*1.9+s*2.2)*twist);
  vec3 H=normalize(lamp+E); float d=max(dot(n,lamp),0.), th=dot(t,H), sh=pow(max(0.,1.-th*th),34.)*pow(max(dot(n,lamp),0.),1.5);
  float ao=mix(.62,1.,smoothstep(0.,16.,z))*(1.-.5*pow(abs(s),5.));
  vec3 col=C*(.36+.84*d)*ao + (C*.9+vec3(.3))*sh*.78*ao;
  o=vec4(col*dim,1.)*1.;
}`;
const BVS = `#version 300 es
layout(location=0) in vec2 q; out vec2 v; void main(){ v=q*.5+.5; gl_Position=vec4(q,0.,1.); }`;
const BFS = `#version 300 es
precision mediump float; in vec2 v; uniform sampler2D t; uniform vec2 d; out vec4 o;
void main(){ float a=0.; a+=texture(t,v).a*.227; a+=(texture(t,v+d*1.385).a+texture(t,v-d*1.385).a)*.316; a+=(texture(t,v+d*3.231).a+texture(t,v-d*3.231).a)*.0703; o=vec4(0.,0.,0.,a); }`;
const CFS = `#version 300 es
precision mediump float; in vec2 v; uniform sampler2D t; uniform vec2 d; uniform float k; out vec4 o;
void main(){ float a=texture(t,v-d).a*.62+texture(t,v-d*.32).a*.38; o=vec4(0.,0.,0.,a*k); }`;

export function threads(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); const U = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); U[n] = gl.getUniformLocation(p, n); } return { p, U }; };
  const main = prog(VS, FS), blur = prog(BVS, BFS), comp = prog(BVS, CFS), SEG = 5;
  const strip = gl.createBuffer(), v = []; for (let i = 0; i <= SEG; i++) v.push(i / SEG, -1, i / SEG, 1); gl.bindBuffer(gl.ARRAY_BUFFER, strip); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const pack = list => { // list of stitches to one instance buffer
    const n = list.length, f = new Float32Array(n * 15); list.forEach((s, i) => { f.set(s.slice(0, 10), i * 15); f.set([i / n, s[10], s[11], s[12], s[13]], i * 15 + 10); });
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, strip); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
    [[1, 3, 0], [2, 3, 3], [3, 4, 6], [4, 3, 10], [5, 2, 13]].forEach(([l, s, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 60, o * 4); gl.vertexAttribDivisor(l, 1); }); return { vao, n };
  };
  let W = 0, H = 0, T = [];
  const target = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  return {
    gl,
    /** Only the tacked outline: ready at once, so all three objects are there from the first frame. */
    outline(O) {
      const line = []; for (const d of O.line) stitch({ r: d, c: O.chalk ?? '#8a8783', l: 15, z: 3, rad: 3.1 }, line);
      const p = pack(line); return { vao: p.vao, n: 0, line: p, from: 1, pivot: O.pivot ?? [300, 300], bend: O.bend ?? 0 };
    },
    /** Turns a drawing into stitches. Yields between regions so the page never stalls. */
    async load(O, src, { line } = this.outline(O)) {
      const list = []; for (const R of O.parts) { stitch(R, list); await new Promise(r => setTimeout(r)); }
      const from = list.length; if (O.mark) stitch({ ...O.mark, src }, list);
      return { ...pack(list), line, from: from / list.length, pivot: O.pivot ?? [300, 300], bend: O.bend ?? 0 };
    },
    size(w, h) { if (w === W && h === H) return; W = canvas.width = w; H = canvas.height = h; for (const x of T) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } const a = Math.max(2, w >> 2), b = Math.max(2, h >> 2); T = [target(a, b), target(a, b)]; },
    /** scene: [{ mesh, x, y, scale, rx, ry, rz, prog, line, J, K, dim }] in canvas pixels */
    draw(scene, { lamp = [-.45, .62, .64], shade = .5, drop = [10, 16] } = {}) {
      const D = Math.max(W, H) * 1.9, l = Math.hypot(...lamp), px = Math.min(W, H) / 600;
      const each = flat => { gl.useProgram(main.p); const U = main.U; gl.uniform2f(U.F, 2 * D / W, 2 * D / H); gl.uniform3f(U.lamp, lamp[0] / l, lamp[1] / l, lamp[2] / l); gl.uniform1f(U.flat_, flat ? 1 : 0); gl.uniform3f(U.off, 0, 0, 0);
        for (const o of scene) {
          const { mesh: M, scale: s, rx = 0, ry = 0, rz = 0 } = o, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
          // y points down on the board, up on screen
          const m = [cy * cz, sx * sy * cz + cx * sz, -cx * sy * cz + sx * sz, 0, cy * sz, sx * sy * sz - cx * cz, -cx * sy * sz - sx * cz, 0, sy, -sx * cy, cx * cy, 0].map(v => v * s);
          gl.uniformMatrix4fv(U.V, false, [...m, o.x - W / 2, H / 2 - o.y, -D + (o.z ?? 0), 1]); gl.uniform1f(U.dim, o.dim ?? 1); gl.uniform1f(U.bend, M.bend); gl.uniform1f(U.twist, s > 1 ? .16 : .1 * s); gl.uniform1f(U.fat, flat ? 1.5 : 1);
          const J = new Float32Array(20), K = new Float32Array(20); for (let i = 0; i < 5; i++) { J.set([M.pivot[0], M.pivot[1], o.J?.[i] ?? 0, 0], i * 4); K.set(o.K?.[i] ?? [0, 0, 0, 0], i * 4); } gl.uniform4fv(U.J, J); gl.uniform4fv(U.K, K);
          if (o.line > 0 && !flat) { gl.uniform1f(U.prog, o.line); gl.uniform1f(U.soft, .3); gl.bindVertexArray(M.line.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, SEG * 2 + 2, M.line.n); }
          if (o.prog > 0) { gl.uniform1f(U.prog, o.prog); gl.uniform1f(U.soft, .05); gl.bindVertexArray(M.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, SEG * 2 + 2, M.n); }
        } };
      gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0);
      const [A, B] = T; gl.bindFramebuffer(gl.FRAMEBUFFER, A.f); gl.viewport(0, 0, A.w, A.h); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); each(true);
      gl.useProgram(blur.p); gl.bindVertexArray(quad); for (let i = 0; i < 4; i++) { const [s, t] = i % 2 ? [B, A] : [A, B]; gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.bindTexture(gl.TEXTURE_2D, s.t); const k = i < 2 ? 1 : 2; gl.uniform2f(blur.U.d, i % 2 ? 0 : k / A.w, i % 2 ? k / A.h : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(comp.p); gl.bindTexture(gl.TEXTURE_2D, A.t); gl.uniform1f(comp.U.k, shade); gl.uniform2f(comp.U.d, drop[0] * px * 1.6 / W, -drop[1] * px * 1.6 / H); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); each(false);
    }
  };
}
