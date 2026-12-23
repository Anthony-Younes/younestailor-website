// Turns any shape (a typed name in any script, or a drawing) into embroidery stitches,
// then sews them in order. No library. Used by the concept only.

const TAU = Math.PI / 180;

/** mask: ImageData. Returns stitches as a Float32Array [x1,y1,x2,y2, ...] in sewing order. */
export function digitise(mask, { angle = -24, gap = 2.2, maxLen = 30, rtl = false, brick = false } = {}) {
  const { width: W, height: H, data } = mask;
  const cos = Math.cos(angle * TAU), sin = Math.sin(angle * TAU);
  const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && data[((y | 0) * W + (x | 0)) * 4 + 3] > 110;
  const diag = Math.hypot(W, H), cx = W / 2, cy = H / 2;

  // 1. Cross every stroke with slanted parallel lines; keep the pieces that fall inside the shape.
  const rows = [];
  for (let v = -diag / 2; v < diag / 2; v += gap) {
    const runs = []; let start = null;
    for (let u = -diag / 2; u <= diag / 2; u += 0.5) {
      const hit = inside(cx + u * cos - v * sin, cy + u * sin + v * cos);
      if (hit && start === null) start = u;
      if (!hit && start !== null) { if (u - start > 1.2) runs.push({ a: start, b: u, v }); start = null; }
    }
    rows.push(runs);
  }

  // 2. Join runs that touch from one line to the next into columns: this follows each pen stroke,
  //    the way a digitiser lays satin columns.
  const cols = []; let open = [];
  for (const runs of rows) {
    const next = [];
    for (const r of runs) {
      const from = open.filter(c => c.last.a < r.b && c.last.b > r.a);
      const kids = from.length === 1 ? runs.filter(q => from[0].last.a < q.b && from[0].last.b > q.a).length : 0;
      const jump = from.length === 1 && Math.abs((from[0].last.b - from[0].last.a) - (r.b - r.a)) > 26;
      if (from.length === 1 && kids === 1 && !jump) { from[0].runs.push(r); from[0].last = r; next.push(from[0]); }
      else { const c = { runs: [r], last: r }; cols.push(c); next.push(c); }
    }
    open = next;
  }

  // 3. Sew in reading order, letter by letter.
  for (const c of cols) {
    let m = 0; for (const r of c.runs) m += cx + (r.a + r.b) / 2 * cos - r.v * sin;
    c.x = m / c.runs.length;
  }
  cols.sort((p, q) => rtl ? q.x - p.x : p.x - q.x);

  // 4. Long crossings are split into brick-laid stitches (fill); short ones stay whole (satin).
  const out = [];
  for (const c of cols) c.runs.forEach((r, i) => {
    const len = r.b - r.a, back = i % 2;
    let cuts = [r.a, r.b];
    if (brick && len > maxLen * .8) { // one even brick pattern over the whole area, like a tatami fill
      cuts = [r.a]; const step = maxLen, shift = (Math.round(r.v / gap) % 4 + 4) % 4 * step * .27;
      for (let u = Math.ceil((r.a - shift) / step) * step + shift; u < r.b; u += step) if (u - r.a > 7 && r.b - u > 7) cuts.push(u);
      cuts.push(r.b);
    } else if (len > maxLen * 1.7) {
      cuts = [r.a]; let u = r.a + maxLen * (0.35 + (i % 3) * 0.33);
      while (u < r.b - 6) { cuts.push(u); u += maxLen; }
      cuts.push(r.b);
    }
    if (back) cuts.reverse();
    for (let k = 1; k < cuts.length; k++) {
      const a = cuts[k - 1], b = cuts[k];
      out.push(cx + a * cos - r.v * sin, cy + a * sin + r.v * cos, cx + b * cos - r.v * sin, cy + b * sin + r.v * cos);
    }
  });
  return new Float32Array(out);
}

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (c, t, k) => `rgb(${c.map(v => Math.round(v + (t - v) * k)).join()})`;

/** Woven cloth, drawn once as a small repeating tile. */
export function cloth(ctx, w, h, colour, scale = 1) {
  const s = Math.round(6 * scale), t = document.createElement('canvas'); t.width = t.height = s * 16;
  const c = t.getContext('2d'), base = rgb(colour); let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.fillStyle = colour; c.fillRect(0, 0, t.width, t.height);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) {
    const px = x * s + (y % 2 ? s / 2 : 0), py = y * s / 2, n = rnd();
    c.strokeStyle = mix(base, 255, .05 + n * .07); c.lineWidth = s * .3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(px + s * .15, py + s * .42); c.lineTo(px + s * .7, py + s * .08); c.stroke();
    c.strokeStyle = mix(base, 0, .22 + n * .1); c.lineWidth = s * .13;
    c.beginPath(); c.moveTo(px + s * .2, py + s * .56); c.lineTo(px + s * .76, py + s * .22); c.stroke();
  }
  ctx.fillStyle = ctx.createPattern(t, 'repeat'); ctx.fillRect(0, 0, w, h);
}

/** Draws stitches i0..i1 with thread shading. Shadows go to their own canvas, under the thread. */
export function sew(ctx, st, i0, i1, colour, width = 3, shade = null) {
  const base = rgb(colour); ctx.lineCap = 'round'; if (shade) { shade.lineCap = 'round'; shade.strokeStyle = 'rgba(0,0,0,.42)'; shade.lineWidth = width * 1.5; }
  for (let i = i0; i < i1; i++) {
    const o = i * 4, x1 = st[o], y1 = st[o + 1], x2 = st[o + 2], y2 = st[o + 3];
    const n = ((i * 7919) % 97) / 97, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    if (shade) { shade.beginPath(); shade.moveTo(x1 + width * .7, y1 + width * 1.5); shade.lineTo(x2 + width * .7, y2 + width * 1.5); shade.stroke(); }
    ctx.strokeStyle = mix(base, 0, .24 + n * .12); ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = mix(base, 255, n * .1); ctx.lineWidth = width * .64;
    ctx.beginPath(); ctx.moveTo(x1 + (mx - x1) * .14, y1 + (my - y1) * .14 - width * .1); ctx.lineTo(x2 + (mx - x2) * .14, y2 + (my - y2) * .14 - width * .1); ctx.stroke();
    ctx.strokeStyle = mix(base, 255, .55); ctx.lineWidth = width * .24; ctx.globalAlpha = .6;
    ctx.beginPath(); ctx.moveTo(x1 + (mx - x1) * .5, y1 + (my - y1) * .5 - width * .2); ctx.lineTo(x2 + (mx - x2) * .45, y2 + (my - y2) * .45 - width * .2); ctx.stroke();
    ctx.globalAlpha = 1;
  }
}
