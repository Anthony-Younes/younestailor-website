// The shop window: choose a piece, type a name, see it sewn where it would really go.
import { digitise, sew } from './stitch.js';
import { WEAR, dress } from './wear.js';

const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, ease = t => t * t * (3 - 2 * t), clamp = v => Math.min(1, Math.max(0, v));
const isAr = s => /[\u0600-\u06ff]/.test(s), face = (ar, s) => ar ? `${s}px Lalezar` : `700 ${s}px Besley`;

export function shopWindow(canvas, { still, phone }) {
  const cx = canvas.getContext('2d', { alpha: false }); let S = null, run = 0, cam = 0;
  function build({ item, cloth, thread, text }) {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, phone() ? 2 : 1.5), W = canvas.width = Math.round(r.width * d), H = canvas.height = Math.round(r.height * d), it = WEAR[item], [ax, ay, aw, ah, bend, zoom0] = it.at;
    const zoom = Math.min(zoom0, W * .9 / (aw * H / 640)), whole = layer(W, H), close = layer(W, H), fit = Math.min(1, W / (H / 640 * 590)); dress(whole.getContext('2d'), W, H, it, cloth, [0, 0, fit]);
    const z = dress(close.getContext('2d'), W, H, it, cloth, [ax, ay, zoom]), ar = isAr(text), px = Math.max(1, z / 1.7);
    // write the name where it goes, following the curve of the piece
    const m = layer(W, H), x = m.getContext('2d', { willReadFrequently: true }); x.textAlign = 'center'; x.direction = ar ? 'rtl' : 'ltr'; x.font = face(ar, 100);
    const b = x.measureText(text), q = Math.min(aw * z / (b.actualBoundingBoxLeft + b.actualBoundingBoxRight), ah * z / (b.actualBoundingBoxAscent + b.actualBoundingBoxDescent)); x.font = face(ar, q * 100);
    x.fillText(text, W / 2 + (b.actualBoundingBoxLeft - b.actualBoundingBoxRight) / 2 * q, H / 2 + (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2 * q);
    if (bend) { const c = layer(W, H), y = c.getContext('2d'), hw = aw * z / 2; for (let i = 0; i < W; i += 2) { const t = (i - W / 2) / hw; y.drawImage(m, i, 0, 2, H, i, -t * t * bend * z, 2, H); } x.clearRect(0, 0, W, H); x.drawImage(c, 0, 0); }
    const t = Math.max(1.5, Math.min(2.3 * d, q * 100 / 34)); // thread stays in proportion to the letters
    S = { W, H, d, whole, close, fit, zoom, at: [ax, ay], st: digitise(x.getImageData(0, 0, W, H), { gap: t * .75, maxLen: t * 11, rtl: ar }), w: t, col: thread, shade: layer(W, H), thread: layer(W, H), done: 0 };
  }
  function paint(c, at, slide = 0, old = null) { // c: 0 the whole piece, 1 up close
    const { W, H, fit, zoom, at: [ax, ay] } = S, k = fit * (zoom / fit) ** c, u = H / 640, e = c === 0 ? 0 : (1 - (fit / zoom) ** c) / (1 - fit / zoom), px = ax * e, py = ay * e;
    const put = (l, x0, y0, z0) => { const s = k / z0, x = W / 2 + (x0 - px) * u * k, y = H / 2 + (y0 - py) * u * k; cx.drawImage(l, x - W / 2 * s + slide, y - H / 2 * s, W * s, H * s); };
    cx.imageSmoothingQuality = 'high'; if (old) cx.drawImage(old, slide - Math.sign(slide) * W, 0); put(S.whole, 0, 0, fit); if (c > .02) put(S.close, ax, ay, zoom); put(S.shade, ax, ay, zoom); put(S.thread, ax, ay, zoom);
    const n = S.st.length / 4; if (at > 0 && at < n && c > .98) { const x = S.st[at * 4], y = S.st[at * 4 + 1]; cx.strokeStyle = S.col; cx.lineWidth = S.w * .62; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + 6 * S.d, y * .5, x + 26 * S.d, -10); cx.stroke(); }
  }
  function stitchTo(to) { if (to > S.done) { sew(S.thread.getContext('2d'), S.st, S.done, to, S.col, S.w, S.shade.getContext('2d')); S.done = to; } }
  const all = () => S.st.length / 4;
  return {
    /** move: 'none' | 'in' | 'next' | 'prev' */
    show(state, move = 'none', ms = 1100) {
      const me = ++run, old = move === 'next' || move === 'prev' ? layer(canvas.width, canvas.height) : null; if (old) { old.getContext('2d').drawImage(canvas, 0, 0); } build(state);
      if (still || !ms) { stitchTo(all()); cam = 1; paint(1, all()); return; }
      const dir = move === 'prev' ? -1 : 1, slideT = old ? 560 : 0, wait = move === 'none' ? 0 : 260, zoomT = move === 'none' ? 0 : 760; let t0 = 0;
      const tick = t => {
        if (me !== run) return; t0 ||= t; const a = t - t0, sl = old ? (1 - ease(clamp(a / slideT))) * S.W * dir : 0, c = zoomT ? ease(clamp((a - slideT - wait) / zoomT)) : 1, p = clamp((a - slideT - wait - zoomT) / ms);
        cam = c; stitchTo(Math.floor(all() * p)); paint(c, S.done, sl, sl ? old : null); if (p < 1) requestAnimationFrame(tick);
      }; requestAnimationFrame(tick);
    },
    /** Step back to see the whole piece, or come close again. */
    step(back) { const me = ++run, from = cam, to = back ? 0 : 1; stitchTo(all()); if (still) { cam = to; paint(cam, all()); return; } let t0 = 0; const tick = t => { if (me !== run) return; t0 ||= t; const p = clamp((t - t0) / 700); cam = from + (to - from) * ease(p); paint(cam, all()); if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); },
    first(state) { build(state); cam = 0; paint(0, 0); }, get far() { return cam < .5; }
  };
}
