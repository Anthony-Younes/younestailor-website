// Trousers on the table. Say how much shorter: the new length is chalked and pinned, then cut and hemmed.
// Units: 640 high, centred. One centimetre is 14 units, so the cloth, the tape and the slider agree.
import { cloth, sew } from './stitch.js';

const CM = 14, END = 236, GOLD = '#d6a03c', clamp = v => Math.min(1, Math.max(0, v)), ease = t => t * t * (3 - 2 * t);
const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const leg = (y, m = 1) => new Path2D(`M${-256 * m} -380 C${-262 * m} -120 ${-270 * m} 90 ${-275 * m} ${y} C${-196 * m} ${y + 7} ${-98 * m} ${y + 7} ${-19 * m} ${y} C${-15 * m} 60 ${-8 * m} -140 ${-4 * m} -380Z`);
// one row of stitches along a hem, for both legs: [x1, y1, x2, y2, ...]
const row = y => { const o = []; for (const s of [-1, 1]) for (let i = 0; i < 24; i++) { const x = s < 0 ? -270 + i * 10.3 : 24 + i * 10.3, b = t => y + 6 * (1 - ((Math.abs(t) - 147) / 128) ** 2); o.push(x, b(x), x + 7, b(x + 7)); } return new Float32Array(o); };

export function hemTable(canvas, { still }) {
  const cx = canvas.getContext('2d'); let W = 0, H = 0, z = 1, whole = null, run = 0, cm = 0, last = [0, 0];

  function trousers() { // drawn once per size, at full length
    whole = layer(W, H); const x = whole.getContext('2d'); x.translate(W / 2, H / 2); x.scale(z, z);
    const tile = layer(384, 384); cloth(tile.getContext('2d'), 384, 384, '#33486f', 3);
    for (const m of [1, -1]) {
      const p = leg(END, m), pat = x.createPattern(tile, 'repeat'); pat.setTransform(new DOMMatrix([.2, 0, 0, .2, 0, 0]));
      x.fillStyle = pat; x.fill(p); x.save(); x.clip(p); x.lineCap = 'round';
      const soft = (d, w, c, a) => { x.strokeStyle = c; x.globalAlpha = a / 8; const q = new Path2D(d); for (let i = 8; i > 0; i--) { x.lineWidth = w * i / 8; x.stroke(q); } x.globalAlpha = 1; };
      soft(`M${-262 * m} -380 L${-278 * m} 260`, 76, '#000', .5); soft(`M${-2 * m} -380 L${-14 * m} 260`, 90, '#000', .55); // round at the sides
      soft(`M${-150 * m} -380 C${-138 * m} -160 ${-160 * m} 40 ${-150 * m} 260`, 92, '#dfe8ff', .17); // worn light in the middle
      soft(`M${-236 * m} -292 C${-190 * m} -262 ${-140 * m} -236 ${-96 * m} -196`, 30, '#000', .13); soft(`M${-214 * m} -214 C${-180 * m} -196 ${-140 * m} -170 ${-110 * m} -128`, 24, '#000', .1);
      x.restore(); x.lineCap = 'round';
      for (const o of [11, 17]) { x.setLineDash([6.5, 4]); x.lineWidth = 1.7; const d = new Path2D(`M${(-256 + o) * m} -380 C${(-262 + o) * m} -120 ${(-270 + o) * m} 90 ${(-275 + o) * m} ${END - 3}`); x.translate(.6, 1); x.strokeStyle = 'rgba(0,0,0,.45)'; x.stroke(d); x.translate(-.6, -1); x.strokeStyle = GOLD; x.stroke(d); } x.setLineDash([]);
    }
  }
  function hemEdge(x, y) { // the turned edge: a darker fold and a line of light
    for (const m of [-1, 1]) { x.save(); x.clip(leg(y, m)); const d = new Path2D(`M${-280 * m} ${y - 20} C${-196 * m} ${y - 13} ${-98 * m} ${y - 13} ${-14 * m} ${y - 20}`), e = new Path2D(`M${-280 * m} ${y - 1} C${-196 * m} ${y + 6} ${-98 * m} ${y + 6} ${-14 * m} ${y - 1}`); x.lineCap = 'butt'; for (const [w, a] of [[9, .1], [5, .16], [2, .3]]) { x.lineWidth = w; x.strokeStyle = `rgba(0,0,0,${a})`; x.stroke(d); } x.lineWidth = 8; x.strokeStyle = 'rgba(0,0,0,.28)'; x.stroke(e); x.lineWidth = 1.6; x.strokeStyle = 'rgba(210,225,255,.3)'; x.translate(0, -5); x.stroke(e); x.restore(); }
  }
  function tape(x, at) { // the tape measure beside the leg, zero at the old hem
    x.save(); x.translate(306, 0); x.shadowColor = 'rgba(30,20,10,.32)'; x.shadowBlur = 9 * z; x.shadowOffsetY = 4 * z; x.fillStyle = '#f2c230'; x.fillRect(0, END - 12.7 * CM, 38, 12.7 * CM + 12); x.shadowColor = 'transparent';
    x.fillStyle = '#b9bdc2'; x.fillRect(0, END + 4, 38, 8); x.fillStyle = '#221c1d'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.font = '600 10.5px Hanken, sans-serif';
    for (let i = 0; i <= 24; i++) { const y = END - i * CM / 2; x.fillRect(0, y - .6, i % 2 ? 7 : 14, 1.2); if (i % 2 === 0 && i) x.fillText(i / 2, 33, y); }
    x.fillStyle = '#a3202c'; x.beginPath(); const y = END - at * CM; x.moveTo(-3, y); x.lineTo(-16, y - 7); x.lineTo(-16, y + 7); x.fill(); x.restore();
  }
  /** at: centimetres; q: 0 chalked, 1 cut and sewn */
  function paint(at, q) {
    last = [at, q]; const y = END - at * CM, cut = ease(clamp(q / .34)), sewn = clamp((q - .3) / .7), cur = q > 0 ? y : END; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H); cx.setTransform(z, 0, 0, z, W / 2, H / 2);
    const cast = (to, a) => { cx.save(); cx.globalAlpha = a; cx.shadowColor = 'rgba(30,22,18,.38)'; cx.shadowBlur = 20 * z; cx.shadowOffsetX = 7 * z; cx.shadowOffsetY = 12 * z; cx.fillStyle = '#33486f'; cx.fill(leg(to)); cx.fill(leg(to, -1)); cx.restore(); };
    const put = () => { cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(whole, 0, 0); cx.restore(); };
    cast(cur, 1); cx.save(); { const c = new Path2D(); c.addPath(leg(cur)); c.addPath(leg(cur, -1)); cx.clip(c); } put(); cx.restore();
    if (q > 0 && cut < 1 && at > 0) for (const m of [1, -1]) { cx.save(); cx.globalAlpha = 1 - cut; cx.translate(-147 * m, 44 * cut); cx.rotate(-.05 * m * cut); cx.translate(147 * m, 0); cx.beginPath(); cx.rect(m > 0 ? -300 : 0, y + 3, 300, END - y + 30); cx.clip(); cx.clip(leg(END, m)); cx.scale(1 / z, 1 / z); cx.drawImage(whole, -W / 2, -H / 2); cx.restore(); } // the part that goes
    hemEdge(cx, cur); const all = row(cur - 21), n = all.length / 4; sew(cx, all, 0, q > 0 ? Math.round(n * sewn) : n, GOLD, 2.5);
    if (q === 0 && at > 0) {
      cx.save(); { const c = new Path2D(); c.addPath(leg(END)); c.addPath(leg(END, -1)); cx.clip(c); } cx.fillStyle = 'rgba(255,255,255,.42)'; cx.fillRect(-300, y, 600, END - y + 20);
      let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; cx.strokeStyle = '#fff'; cx.lineCap = 'round'; for (let k = 0; k < 90; k++) { const a = -280 + k * 6.3; cx.globalAlpha = .55 + r() * .45; cx.lineWidth = 2.4 + r() * 2; cx.beginPath(); cx.moveTo(a, y + r() * 1.6 - .8); cx.lineTo(a + 5.6, y + r() * 1.6 - .8); cx.stroke(); } cx.restore();
      for (const px of [-232, -147, -62, 62, 147, 232]) { cx.save(); cx.translate(px, y); cx.rotate(.09); cx.lineCap = 'round'; cx.strokeStyle = 'rgba(0,0,0,.4)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(3, -22); cx.lineTo(3, 22); cx.stroke(); cx.strokeStyle = '#e9edf0'; cx.lineWidth = 1.7; cx.beginPath(); cx.moveTo(0, -25); cx.lineTo(0, 20); cx.stroke(); cx.fillStyle = px % 2 ? '#c23440' : '#f7f3ea'; cx.beginPath(); cx.arc(0, -27, 5, 0, 7); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.7)'; cx.beginPath(); cx.arc(-1.6, -28.6, 1.5, 0, 7); cx.fill(); cx.restore(); }
    }
    tape(cx, at);
  }
  function play(steps) { // [[ms, t => paint]] one after the other
    const me = ++run; let i = 0, t0 = 0; const tick = t => { if (me !== run) return; t0 ||= t; const [ms, f] = steps[i], p = clamp((t - t0) / ms); f(p); if (p === 1) { i++; t0 = 0; } if (i < steps.length) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  }
  const finish = () => at => [[380, () => paint(at, 0)], [1500, p => paint(at, Math.max(.001, p))]];
  let idle; const api = {
    size() { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = canvas.width = Math.round(r.width * d); H = canvas.height = Math.round(r.height * d); z = Math.min(H / 640, W / 690); trousers(); paint(...last); },
    /** While the slider moves: chalk and pins only. When it rests: cut and sew. */
    set(v) { cm = v; run++; clearTimeout(idle); if (still) { paint(cm, cm ? 1 : 0); return; } paint(cm, 0); if (cm) idle = setTimeout(() => play(finish()(cm)), 420); },
    /** The first time it is seen, it shows itself. */
    demo(v) { cm = v; if (still) { paint(cm, 1); return; } play([[300, () => paint(0, 0)], [1000, p => paint(cm * ease(p), 0)], ...finish()(cm)]); },
    paint
  };
  api.size(); return api;
}
