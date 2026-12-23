// What gets sewn: a word in one of the lettering styles, or the visitor's own picture. Both end as stitches in centimetres.
import { away } from './away.js';

export const isAr = (s) => /[\u0600-\u06ff]/.test(s);
/** Lettering: a Latin and an Arabic font under one name (css/tools.css). [font, weight, letter spacing of Latin] */
export const LOOKS = [['Sew 0', 700], ['Sew 1', 700], ['Sew 2', 700, 0.02], ['Sew 3', 800]];
const lin = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); };
const breathe = () => new Promise((r) => setTimeout(r));
/** Thread: 0.4 mm on small work, a little thicker on large work so the number of stitches stays sensible. */
const thread = (w) => (w > 15 ? 0.058 : w > 9 ? 0.044 : 0.036);

function pack(list, w, h) { // list: [stitches in cm, rgb, kind]
  const n = list.reduce((s, l) => s + l[0].length / 4, 0), st = new Float32Array(n * 4), col = new Float32Array(n * 4); let at = 0;
  for (const [s, c, k] of list) { st.set(s, at * 4); for (let i = 0; i < s.length / 4; i++) col.set([...c, k], (at + i) * 4); at += s.length / 4; }
  return { st, col, w, h, n };
}

/** Lowest small letter that still sews well, in cm: below LOW the text breaks into lines, below LEAST the page says so. A cautious
    rule of thumb, not the shop's own limit: the shop decides when it sees the text. */
const LOW = 0.42, LEAST = 0.36;
/** The words in n lines of about the same width. */
function inLines(words, n, width) {
  if (n === 1) return [words.join(' ')]; let best = null;
  for (let i = 1; i <= words.length - n + 1; i++) { const l = [words.slice(0, i).join(' '), ...inLines(words.slice(i), n - 1, width)], w = Math.max(...l.map(width)); if (!best || w < best.w) best = { l, w }; }
  return best.l;
}
export async function word(text, { look = 0, W, H, color }) {
  const ar = isAr(text), [name, weight, sp = 0] = LOOKS[look] ?? LOOKS[0], font = (s) => `${weight} ${s}px "${name}"`;
  await document.fonts.load(font(40), text); const m = paper(8, 8), R = 200; m.font = font(R); if (sp && !ar) m.letterSpacing = `${sp * R}px`; m.direction = ar ? 'rtl' : 'ltr'; m.textAlign = 'center';
  const box = (t) => { const b = m.measureText(t); return { l: b.actualBoundingBoxLeft, r: b.actualBoundingBoxRight, a: b.actualBoundingBoxAscent, d: b.actualBoundingBoxDescent }; }, wide = (t) => { const b = box(t); return b.l + b.r; }, low = box(ar ? 'د' : /\p{Ll}/u.test(text) ? 'x' : 'H').a / (ar || /\p{Ll}/u.test(text) ? 1 : 1.4);
  const words = text.split(/\s+/), lay = (n) => { const L = inLines(words, n, wide).map((t) => ({ t, ...box(t) })), step = Math.max(0.8 * R, ...L.slice(1).map((b, i) => L[i].d + b.a + 0.14 * R)), tw = Math.max(...L.map((b) => b.l + b.r)), th = L[0].a + step * (n - 1) + L[n - 1].d; return { L, step, tw, th, k: Math.min(W / tw, H / th) }; };
  let o = lay(1); if (!(o.tw > 1)) return null; for (let n = 2; n <= Math.min(3, words.length) && o.k * low < LOW; n++) { const t = lay(n); if (t.k > o.k * 1.12) o = t; }
  const { L, step, k } = o, w = o.tw * k, h = o.th * k, pitch = thread(w), q = Math.min(Math.max(1.75 / pitch, 26), 760 / w), px = R * k * q, all = [];
  for (const [n, b] of L.entries()) { // every line on its own sheet, one after the other, as it is sewn
    const cw = Math.ceil((b.l + b.r) * k * q) + 14, ch = Math.ceil((b.a + b.d) * k * q) + 14, x = paper(cw, ch), y0 = (L[0].a + step * n - (b.a - b.d) / 2) * k - h / 2;
    x.font = font(px); if (sp && !ar) x.letterSpacing = `${sp * px}px`; x.direction = m.direction; x.textAlign = 'center'; const e = x.measureText(b.t); x.fillText(b.t, cw / 2 + (e.actualBoundingBoxLeft - e.actualBoundingBoxRight) / 2, ch / 2 + (e.actualBoundingBoxAscent - e.actualBoundingBoxDescent) / 2);
    const d = x.getImageData(0, 0, cw, ch).data, A = new Uint8Array(cw * ch); for (let i = 0; i < A.length; i++) A[i] = d[i * 4 + 3];
    await breathe(); let s = await away('satin', A, cw, ch, { pitch: pitch * q, max: 0.95 * q, pull: 0.012 * q }); if (ar) s = fromRight(s); for (let i = 0; i < s.length; i += 2) { s[i] = (s[i] + 0.5 - cw / 2) / q; s[i + 1] = (s[i + 1] + 0.5 - ch / 2) / q + y0; } all.push([s, lin(color), 0]);
  }
  return { ...pack(all, w, h), rad: pitch * 0.585, small: k * low < LEAST, lines: L.length };
}
/** Arabic is sewn from right to left. */
function fromRight(s) { const n = s.length / 4, o = new Float32Array(s.length); for (let i = 0; i < n; i++) o.set(s.subarray((n - 1 - i) * 4, (n - i) * 4), i * 4); return o; }

/** Any drawn shape, w × h cm. draw(context, pixels per cm). */
export async function shape(draw, { w, h, color, pitch = thread(w), fine = 1.9 }) {
  const q = fine / pitch, cw = Math.ceil(w * q) + 14, ch = Math.ceil(h * q) + 14, x = paper(cw, ch); x.translate(7, 7); draw(x, q); const d = x.getImageData(0, 0, cw, ch).data, A = new Uint8Array(cw * ch); for (let i = 0; i < A.length; i++) A[i] = d[i * 4 + 3];
  await breathe(); const s = await away('satin', A, cw, ch, { pitch: pitch * q, max: 0.95 * q, pull: 0.012 * q }); for (let i = 0; i < s.length; i += 2) { s[i] = (s[i] + 0.5 - cw / 2) / q; s[i + 1] = (s[i + 1] + 0.5 - ch / 2) / q; }
  return { ...pack([[s, lin(color), 0]], w, h), rad: pitch * 0.585 };
}

/* ── The visitor's own picture. Everything happens on this device; nothing is sent anywhere. ── */
const lab = (r, g, b) => { const f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, R = f(r), G = f(g), B = f(b), l = Math.cbrt(0.4122 * R + 0.5363 * G + 0.0514 * B), m = Math.cbrt(0.2119 * R + 0.6807 * G + 0.1074 * B), s = Math.cbrt(0.0883 * R + 0.2817 * G + 0.6299 * B); return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; };
const far = (a, b) => Math.hypot((a[0] - b[0]) * 1.1, (a[1] - b[1]) * 1.6, (a[2] - b[2]) * 1.6);

/** Reads a file into { w, h, id: colour number per pixel (255 = cloth), colors: ['#rrggbb'] }. Throws 'type' or 'big' or 'empty'. */
export async function readPicture(file, most = 6) {
  if (!/^image\/(png|jpe?g|webp|gif|avif|bmp)$/.test(file.type)) throw Error('type'); if (file.size > 25e6) throw Error('big');
  const bmp = await createImageBitmap(file).catch(() => { throw Error('type'); }), k = Math.min(1, 460 / Math.max(bmp.width, bmp.height)), w = Math.max(8, Math.round(bmp.width * k)), h = Math.max(8, Math.round(bmp.height * k)), x = paper(w, h); x.imageSmoothingQuality = 'high';
  if (k < 0.5) { const s = paper(Math.round(bmp.width * k * 2), Math.round(bmp.height * k * 2)); s.imageSmoothingQuality = 'high'; s.drawImage(bmp, 0, 0, s.canvas.width, s.canvas.height); x.drawImage(s.canvas, 0, 0, w, h); } else x.drawImage(bmp, 0, 0, w, h); bmp.close?.();
  const d = x.getImageData(0, 0, w, h).data, n = w * h, L = new Float32Array(n * 3), on = new Uint8Array(n).fill(1); let clear = 0;
  for (let i = 0; i < n; i++) { L.set(lab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]), i * 3); if (d[i * 4 + 3] < 128) { on[i] = 0; clear++; } }
  const at = (i) => [L[i * 3], L[i * 3 + 1], L[i * 3 + 2]];
  if (clear < n * 0.02) { // no transparent ground: take an even ground away, starting from the rim
    const rim = []; for (let i = 0; i < w; i++) rim.push(i, n - 1 - i); for (let j = 0; j < h; j++) rim.push(j * w, j * w + w - 1); const mid = [0, 1, 2].map((c) => rim.map((i) => L[i * 3 + c]).sort((a, b) => a - b)[rim.length >> 1]), near = rim.filter((i) => far(at(i), mid) < 0.09);
    if (near.length > rim.length * 0.6) { const q = [...near]; for (const i of q) on[i] = 0; for (let p = 0; p < q.length; p++) { const i = q[p], X = i % w; for (const j of [X ? i - 1 : -1, X < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < n && on[j] && far(at(j), mid) < 0.10) { on[j] = 0; q.push(j); } }
      for (let i = 0; i < n; i++) if (on[i] && far(at(i), mid) < 0.055) on[i] = 0; } // holes inside letters
  }
  const pts = []; for (let i = 0; i < n; i += 1 + (n > 60000)) if (on[i]) pts.push(i); if (pts.length < n * 0.002) throw Error('empty');
  // the colours: start with the most different ones, then settle
  let C = [at(pts[pts.length >> 1])]; const flat = pts.filter((i) => { const X = i % w; return X && X < w - 1 && i >= w && i < n - w && on[i - 1] && on[i + 1] && far(at(i - 1), at(i + 1)) < 0.05 && far(at(i - w), at(i + w)) < 0.05; }), use = flat.length > pts.length * 0.15 ? flat : pts;
  while (C.length < most) { let best = 0, b = -1; for (let j = 0; j < use.length; j += 3) { const p = at(use[j]), m = Math.min(...C.map((c) => far(c, p))); if (m > best) { best = m; b = use[j]; } } if (best < 0.10) break; C.push(at(b)); }
  for (let r = 0; r < 9; r++) { const S = C.map(() => [0, 0, 0, 0]); for (let j = 0; j < use.length; j += 2) { const p = at(use[j]); let b = 0, m = 9; C.forEach((c, k2) => { const f = far(c, p); if (f < m) { m = f; b = k2; } }); const s = S[b]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; } C = C.map((c, k2) => S[k2][3] ? S[k2].slice(0, 3).map((v) => v / S[k2][3]) : c); await breathe(); }
  for (let a = 0; a < C.length; a++) for (let b = C.length - 1; b > a; b--) if (far(C[a], C[b]) < 0.075) C.splice(b, 1);
  let id = new Uint8Array(n).fill(255); const T = C.map(() => [0, 0, 0, 0]);
  for (let i = 0; i < n; i++) if (on[i]) { const p = at(i); let b = 0, m = 9; C.forEach((c, k2) => { const f = far(c, p); if (f < m) { m = f; b = k2; } }); id[i] = b; const t = T[b]; if (m < 0.12) { t[0] += d[i * 4]; t[1] += d[i * 4 + 1]; t[2] += d[i * 4 + 2]; t[3]++; } }
  for (let r = 0; r < 2; r++) { const o = id.slice(); for (let y = 1; y < h - 1; y++) for (let X = 1; X < w - 1; X++) { const i = y * w + X, c = {}; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const v = id[i + a * w + b]; c[v] = (c[v] ?? 0) + 1; } let best = id[i], m = c[best]; for (const v in c) if (c[v] > m && c[v] >= 5) { m = c[v]; best = +v; } o[i] = best; } id = o; }
  const count = C.map(() => 0); for (const v of id) if (v < 255) count[v]++; const all = count.reduce((a, b) => a + b, 0); let x0 = w, y0 = h, x1 = 0, y1 = 0; for (let i = 0; i < n; i++) if (id[i] < 255 && count[id[i]] > all * 0.004) { const X = i % w, Y = (i / w) | 0; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  return { w, h, id, box: [x0, y0, x1 + 1, y1 + 1], order: C.map((_, i) => i).filter((i) => count[i] > all * 0.004).sort((a, b) => count[b] - count[a]), colors: T.map((t) => '#' + [0, 1, 2].map((c) => Math.round(t[c] / Math.max(1, t[3])).toString(16).padStart(2, '0')).join('')) };
}

export async function picture(p, { W, H }) {
  const [x0, y0, x1, y1] = p.box, pw = x1 - x0, ph = y1 - y0, k = Math.min(W / pw, H / ph), w = pw * k, h = ph * k, pitch = thread(w) * 1.06, q = Math.min(1.7 / pitch, 1000 / Math.max(w, h)), cw = Math.ceil(w * q) + 12, ch = Math.ceil(h * q) + 12, s = q * k, list = [];
  for (const [o, c] of p.order.entries()) {
    const m = paper(p.w, p.h), im = m.createImageData(p.w, p.h); for (let i = 0; i < p.id.length; i++) im.data[i * 4 + 3] = p.id[i] === c ? 255 : 0; m.putImageData(im, 0, 0);
    const x = paper(cw, ch); x.imageSmoothingQuality = 'high'; if ('filter' in x) x.filter = `blur(${Math.max(0.6, s * 0.55).toFixed(2)}px)`; x.drawImage(m.canvas, 6 - x0 * s, 6 - y0 * s, p.w * s, p.h * s); const d = x.getImageData(0, 0, cw, ch).data, A = new Uint8Array(cw * ch); for (let i = 0; i < A.length; i++) A[i] = d[i * 4 + 3];
    const [thin, wide] = split(A, cw, ch, 0.42 * q), rgb = lin(p.colors[c]); await breathe();
    if (wide) list.push([toCm(await away('rows', wide, cw, ch, { pitch: pitch * q, max: 0.42 * q, angle: [0.45, -0.5, 1.2, 0.1, -1.1, 0.8][o % 6], pull: 0.014 * q })), rgb, 1]);
    await breathe(); if (thin) list.push([toCm(await away('satin', thin, cw, ch, { pitch: pitch * q, max: 0.95 * q, pull: 0.014 * q })), rgb, 0]);
  }
  function toCm(t) { for (let i = 0; i < t.length; i += 2) { t[i] = (t[i] + 0.5 - cw / 2) / q; t[i + 1] = (t[i + 1] + 0.5 - ch / 2) / q; } return t; }
  return { ...pack(list, w, h), rad: pitch * 0.6 };
}
/** Narrow parts get satin stitches, wide areas get rows: decided for every separate part of the shape. */
function split(A, w, h, r) {
  const n = w * h, D = new Uint16Array(n), part = new Int32Array(n).fill(-1), max = []; for (let i = 0; i < n; i++) D[i] = A[i] > 127 ? 60000 : 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (D[i]) D[i] = Math.min(D[i], D[i - 1] + 5, D[i - w] + 5, D[i - w - 1] + 7, D[i - w + 1] + 7); }
  for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; if (D[i]) D[i] = Math.min(D[i], D[i + 1] + 5, D[i + w] + 5, D[i + w + 1] + 7, D[i + w - 1] + 7); }
  const size = []; for (let i = 0; i < n; i++) if (D[i] && part[i] < 0) { const k = max.length, q = [i]; part[i] = k; let m = 0; for (let p = 0; p < q.length; p++) { const j = q[p]; m = Math.max(m, D[j]); for (const o of [j - 1, j + 1, j - w, j + w]) if (D[o] && part[o] < 0) { part[o] = k; q.push(o); } } max.push(m / 5); size.push(q.length); }
  let a = null, b = null; for (let i = 0; i < n; i++) { let k = part[i]; if (k < 0) { for (const o of [i - 1, i + 1, i - w, i + w]) if (part[o] >= 0) { k = part[o]; break; } if (k < 0) continue; } if (size[k] < 14) continue; if (max[k] > r) (b ??= new Uint8Array(n))[i] = A[i]; else (a ??= new Uint8Array(n))[i] = A[i]; }
  return [a, b];
}
