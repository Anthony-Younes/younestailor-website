// Turns a filled shape (letters, a logo) into satin stitches, the way it is prepared for the machine: the thread runs
// across every stroke, turns with it, fans in the corners and never leaves a gap. Works on the middle line of the shape,
// so Latin, Arabic and drawings are treated alike. No library.

/** Outline of the shape as closed rings of points, one step apart, on the 50% line of the picture. */
function outline(A, w, h) {
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : A[y * w + x]) - 127.5, seen = new Uint8Array((w + 2) * (h + 2) * 2), rings = [];
  // crossings on grid lines: key = 2*(y*(w+2)+x) + (0: to the right, 1: down)
  const key = (x, y, d) => 2 * ((y + 1) * (w + 2) + x + 1) + d, hor = (x, y) => (at(x, y) > 0) !== (at(x + 1, y) > 0), ver = (x, y) => (at(x, y) > 0) !== (at(x, y + 1) > 0);
  const pos = (x, y, d) => { const a = at(x, y), b = d ? at(x, y + 1) : at(x + 1, y), t = a / (a - b); return d ? [x, y + t] : [x + t, y]; };
  for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) {
    if (!ver(x, y) || seen[key(x, y, 1)]) continue; const ring = []; let cx = x, cy = y, d = 1, side = at(x, y) > 0 ? 1 : 0, guard = 0; // cell to the right of a vertical crossing
    // walk through cells; (qx,qy) is the cell's upper left corner
    let qx = x, qy = y, from = 'l'; let e = [x, y, 1];
    while (guard++ < 1e6) {
      if (seen[key(...e)]) break; seen[key(...e)] = 1; ring.push(pos(...e));
      const T = hor(qx, qy), B = hor(qx, qy + 1), L = ver(qx, qy), R = ver(qx + 1, qy), n = T + B + L + R; let to;
      if (n === 4) { const mid = at(qx, qy) + at(qx + 1, qy) + at(qx, qy + 1) + at(qx + 1, qy + 1) > 0, tl = at(qx, qy) > 0; const pair = mid === tl ? { l: 'b', b: 'l', t: 'r', r: 't' } : { l: 't', t: 'l', b: 'r', r: 'b' }; to = pair[from]; }
      else to = T && from !== 't' ? 't' : B && from !== 'b' ? 'b' : L && from !== 'l' ? 'l' : 'r';
      if (to === 't') { e = [qx, qy, 0]; qy--; from = 'b'; } else if (to === 'b') { e = [qx, qy + 1, 0]; qy++; from = 't'; } else if (to === 'l') { e = [qx, qy, 1]; qx--; from = 'r'; } else { e = [qx + 1, qy, 1]; qx++; from = 'l'; }
    }
    if (ring.length > 8) rings.push(ring);
  }
  return rings;
}
/** Evenly spaced points along a ring, a little smoothed so that single pixels do not show. */
function even(ring, step) {
  const n = ring.length; let r = ring; for (let k = 0; k < 2; k++) r = r.map((p, i) => { const a = r[(i + n - 1) % n], b = r[(i + 1) % n]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
  const L = [0]; for (let i = 1; i <= n; i++) { const a = r[i - 1], b = r[i % n]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const m = Math.max(8, Math.round(L[n] / step)), o = []; let j = 0; for (let i = 0; i < m; i++) { const s = L[n] * i / m; while (L[j + 1] < s) j++; const t = (s - L[j]) / (L[j + 1] - L[j] || 1), a = r[j], b = r[(j + 1) % n]; o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  return o;
}

/** A: alpha of the picture (0..255), w×h. pitch: distance of two threads, max: longest stitch, all in pixels. Returns [ax, ay, bx, by, ...]. */
export function satin(A, w, h, { pitch, max, keep = 0.9, pull = 0.4 }) {
  const rings = outline(A, w, h).map((r) => even(r, 1)), P = [], ringOf = [], start = [], size = []; rings.forEach((r, k) => { start.push(P.length); size.push(r.length); for (const p of r) { P.push(p); ringOf.push(k); } });
  if (!P.length) return new Float32Array(0);
  // for every pixel inside: the nearest point of the outline
  const N = new Int32Array(w * h).fill(-1), D = new Float32Array(w * h).fill(1e9), inside = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) inside[i] = A[i] > 127.5;
  const put = (x, y, k) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x, dx = P[k][0] - x, dy = P[k][1] - y, d = dx * dx + dy * dy; if (d < D[i]) { D[i] = d; N[i] = k; } };
  P.forEach((p, k) => { const x = Math.floor(p[0]), y = Math.floor(p[1]); for (let a = -1; a < 3; a++) for (let b = -1; b < 3; b++) put(x + a, y + b, k); });
  const pull1 = (x, y, dx, dy) => { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) return; const k = N[Y * w + X]; if (k >= 0) put(x, y, k); };
  for (let r = 0; r < 2; r++) {
    for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) { pull1(x, y, -1, 0); pull1(x, y, 0, -1); pull1(x, y, -1, -1); pull1(x, y, 1, -1); } for (let x = w - 1; x >= 0; x--) pull1(x, y, 1, 0); }
    for (let y = h - 1; y >= 0; y--) { for (let x = w - 1; x >= 0; x--) { pull1(x, y, 1, 0); pull1(x, y, 0, 1); pull1(x, y, 1, 1); pull1(x, y, -1, 1); } for (let x = 0; x < w; x++) pull1(x, y, -1, 0); }
  }
  // the middle line runs between two pixels whose nearest outline points lie far apart along the outline
  const gap = (a, b) => { if (ringOf[a] !== ringOf[b]) return 1e9; const L = size[ringOf[a]], d = Math.abs(a - b); return Math.min(d, L - d); }, T = 5;
  const node = new Map(), links = []; // nodes are corners between four pixels
  const link = (u, v, l, r) => { const k = links.length; links.push({ u, v, l, r, used: false }); for (const n of [u, v]) { if (!node.has(n)) node.set(n, []); node.get(n).push(k); } };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!inside[i]) continue;
    if (x + 1 < w && inside[i + 1] && gap(N[i], N[i + 1]) > T) link(y * (w + 1) + x + 1, (y + 1) * (w + 1) + x + 1, N[i], N[i + 1]); // downwards: left pixel, right pixel
    if (y + 1 < h && inside[i + w] && gap(N[i], N[i + w]) > T) link((y + 1) * (w + 1) + x, (y + 1) * (w + 1) + x + 1, N[i + w], N[i]); // to the right: lower pixel is on the left hand
  }
  // branches between ends and crossings
  const walk = (n0, k0) => { const c = []; let n = n0, k = k0; for (;;) { const e = links[k]; e.used = true; const fwd = e.u === n; c.push(fwd ? [e.l, e.r] : [e.r, e.l]); n = fwd ? e.v : e.u; const nx = node.get(n); if (nx.length !== 2) break; const m = nx[0] === k ? nx[1] : nx[0]; if (links[m].used) break; k = m; } return { from: n0, to: n, c }; };
  let B = []; for (const [n, l] of node) if (l.length !== 2) for (const k of l) if (!links[k].used) B.push(walk(n, k)); for (const [n, l] of node) for (const k of l) if (!links[k].used) B.push({ ...walk(n, k), loop: true });
  const deg = (n) => node.get(n).length, xy = (n) => [n % (w + 1) - 0.5, Math.floor(n / (w + 1)) - 0.5], dist = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
  const flip = (b) => ({ from: b.to, to: b.from, c: b.c.map(([l, r]) => [r, l]).reverse(), loop: b.loop });
  // a stroke that ends in two corners is one stroke: drop the two short branches and run straight to its end
  const at = new Map(); const add = (n, b) => { if (!at.has(n)) at.set(n, []); at.get(n).push(b); }; B.forEach((b) => { if (!b.loop) { add(b.from, b); add(b.to, b); } });
  const gone = new Set(), ends = new Map();
  for (const [n, l] of at) {
    if (l.length !== 3) continue; const leaf = l.filter((b) => b.from !== b.to && deg(b.from === n ? b.to : b.from) === 1), main = l.filter((b) => !leaf.includes(b)); if (leaf.length !== 2 || main.length !== 1) continue;
    const m = main[0], e = (m.to === n ? m : flip(m)).c.at(-1), r = dist(e[0], e[1]) / 2; if (leaf.some((b) => b.c.length > r * 2.6 + 6)) continue;
    const t = leaf.map((b) => { const q = (b.from === n ? b : flip(b)).c.at(-1); return pinch(q[0], q[1]) ? q : [wrap(q[0] + half(q[0], q[1]), ringOf[q[0]])]; }); // the two corners of the end
    const best = (a, T) => T.reduce((c, q) => (gap(a, q) < gap(a, c) ? q : c)), way = [[t[0], t[1]], [t[1], t[0]]].map(([x, y]) => [best(e[0], x), best(e[1], y)]), far = way.map(([x, y]) => gap(e[0], x) + gap(e[1], y)), k = far[0] <= far[1] ? 0 : 1;
    if (far[k] > r * 12 + 60) continue; ends.set(n + ':' + key(m, n), way[k]); leaf.forEach((b) => gone.add(b));
  }
  function pinch(a, b) { return ringOf[a] !== ringOf[b] || gap(a, b) > dist(a, b) * 3 + 10; } // two letters touch here: near each other, but far apart along the outline
  function key(b, n) { return b.from === n ? 'f' + b.to : 't' + b.from; }
  function wrap(k, r) { const s = start[r], L = size[r]; return s + (((k - s) % L) + L) % L; }
  function half(a, b) { const L = size[ringOf[a]]; let d = b - a; if (d > L / 2) d -= L; if (d < -L / 2) d += L; return Math.round(d / 2); }
  const out = [], dots = [], groups = []; let side = 0; const group1 = (f) => { const a = out.length; f(); if (out.length > a) groups.push([Math.min(out[a], out[a + 2]), a, out.length]); };
  const point = (k, r) => { const s = start[r], L = size[r], u = ((k - s) % L + L) % L, i = Math.floor(u), t = u - i, a = P[s + i], b = P[s + (i + 1) % L]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const stitch = (a, b) => { // one thread from edge to edge; long ones are caught in the middle, never at the same place
    let [ax, ay] = a, [bx, by] = b; const l = Math.hypot(bx - ax, by - ay); if (l < pitch * 0.8) return; const ux = (bx - ax) / l, uy = (by - ay) / l; ax -= ux * pull; ay -= uy * pull; bx += ux * pull; by += uy * pull; const L = l + 2 * pull, n = Math.max(1, Math.ceil(L / max)); side ^= 1; const row = out.length / 4; let t0 = 0; const cut = [];
    for (let i = 1; i < n; i++) cut.push((i + ((row * 0.37) % 0.6) - 0.3) / n); cut.push(1); for (const t of cut) { const x0 = ax + ux * L * t0, y0 = ay + uy * L * t0, x1 = ax + ux * L * t, y1 = ay + uy * L * t; if (side) out.push(x0, y0, x1, y1); else out.push(x1, y1, x0, y0); t0 = t; }
  };
  // rungs: pairs of points on the two edges; laid at the thread's distance
  const lay = (R) => { let acc = pitch / 2; for (let i = 1; i < R.length; i++) { const [a0, b0] = R[i - 1], [a1, b1] = R[i], da = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]), db = Math.hypot(b1[0] - b0[0], b1[1] - b0[1]), d = Math.max((da + db) / 2, Math.max(da, db) * 0.72); if (d < 1e-6) continue; let s = pitch - acc; while (s <= d) { const t = s / d; stitch([a0[0] + (a1[0] - a0[0]) * t, a0[1] + (a1[1] - a0[1]) * t], [b0[0] + (b1[0] - b0[0]) * t, b0[1] + (b1[1] - b0[1]) * t]); s += pitch; } acc = d - (s - pitch); } };
  const smooth = (R, k) => { for (let q = 0; q < k; q++) R = R.map((r, i) => { if (!i || i === R.length - 1) return r; const a = R[i - 1], b = R[i + 1]; return [0, 1].map((s) => [(a[s][0] + 2 * r[s][0] + b[s][0]) / 4, (a[s][1] + 2 * r[s][1] + b[s][1]) / 4]); }); return R; };
  // the end of a stroke: both edges run on to the corner, or to the tip
  const along = (a, b) => { const L = size[ringOf[a]]; let d = b - a; if (d > L / 2) d -= L; if (d < -L / 2) d += L; return d; };
  const close = (e, c) => { const R = [], r0 = ringOf[e[0]], sh = along; if (ringOf[e[0]] !== ringOf[e[1]] || (!c && pinch(e[0], e[1]))) return R; const full = sh(e[0], e[1]); if (Math.abs(full) < 3) return R; const da = c ? sh(e[0], c[0]) : full / 2, db = c ? sh(e[1], c[1]) : -full / 2; const n = Math.max(2, Math.ceil(Math.max(Math.abs(da), Math.abs(db)))); for (let i = 1; i <= n; i++) R.push([point(e[0] + da * i / n, r0), point(e[1] + db * i / n, r0)]); return R; };
  // what bulges out beyond the two corners of an end: rows along that edge
  const cap = (e, c, back) => {
    const a = P[c[0]], b = P[c[1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = along(c[0], c[1]), m = [(P[e[0]][0] + P[e[1]][0]) / 2, (P[e[0]][1] + P[e[1]][1]) / 2]; if (ringOf[c[0]] !== ringOf[c[1]] || L < pitch || Math.abs(d) > L * 4 + 20) return;
    const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, to = ([x, y]) => [(x - a[0]) * ux + (y - a[1]) * uy, (y - a[1]) * ux - (x - a[0]) * uy], s = to(m)[1] > 0 ? -1 : 1, U = []; for (let i = 0; i <= Math.abs(d); i++) { const u = to(point(c[0] + i * Math.sign(d), ringOf[c[0]])); U.push([u[0], u[1] * s]); }
    const H = Math.max(...U.map((u) => u[1])), V = []; for (let v = pitch * 0.55; v < H; v += pitch) V.push(v); if (back) V.reverse();
    for (const v of V) { const X = []; for (let i = 0; i + 1 < U.length; i++) { const p = U[i], q = U[i + 1]; if ((p[1] > v) !== (q[1] > v)) X.push(p[0] + (q[0] - p[0]) * (v - p[1]) / (q[1] - p[1])); } X.sort((p, q) => p - q); for (let i = 0; i + 1 < X.length; i += 2) { const f = (x) => [a[0] + x * ux - v * s * uy, a[1] + x * uy + v * s * ux]; stitch(f(X[i]), f(X[i + 1])); } }
  };
  const group = new Map(), find = (n) => { while (group.get(n) !== n) n = group.get(n); return n; }; for (const n of node.keys()) group.set(n, n); for (const b of B) group.set(find(b.from), find(b.to));
  const parts = new Map(); for (const b of B) { const g = find(b.from); if (!parts.has(g)) parts.set(g, []); parts.get(g).push(b); }
  const inside2 = ([x, y], Q) => { let k = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if ((Q[i][1] > y) !== (Q[j][1] > y) && x < (Q[j][0] - Q[i][0]) * (y - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) k = !k; return k; };
  const blob = new Set(); for (const [, l] of parts) {
    const leaf = l.filter((b) => !b.loop && (deg(b.from) === 1) !== (deg(b.to) === 1)), core = l.filter((b) => !leaf.includes(b)), wide = Math.max(...l.flatMap((b) => b.c.map((c) => dist(c[0], c[1])))); if (l.some((b) => b.loop) || (l.length > 1 && !leaf.length) || core.reduce((n, b) => n + b.c.length, 0) > wide * (l.length === 1 ? 0.75 : 0.45)) continue;
    const e = l[0].c[0], r = ringOf[e[0]]; if (l.some((b) => b.c.some((c) => ringOf[c[0]] !== r || ringOf[c[1]] !== r))) continue; const Q = P.slice(start[r], start[r] + size[r]), c0 = l[0].c[l[0].c.length >> 1], m0 = [(P[c0[0]][0] + P[c0[1]][0]) / 2, (P[c0[0]][1] + P[c0[1]][1]) / 2]; let inn = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if ((Q[i][1] > m0[1]) !== (Q[j][1] > m0[1]) && m0[0] < (Q[j][0] - Q[i][0]) * (m0[1] - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) inn = !inn; if (!inn || rings.some((o, k) => k !== r && size[k] > 8 && inside2(o[0], Q))) continue; // only a filled shape without holes is a dot
    l.forEach((b) => blob.add(b)); const an = -0.42, c = Math.cos(an), t = Math.sin(an), U = Q.map(([x, y]) => [x * c + y * t, -x * t + y * c]), lo = Math.min(...U.map((u) => u[1])), hi = Math.max(...U.map((u) => u[1]));
    dots.push([Q[0][0], () => { for (let v = lo + pitch * 0.6; v < hi; v += pitch) { const X = []; for (let i = 0; i < U.length; i++) { const a = U[i], b = U[(i + 1) % U.length]; if ((a[1] > v) !== (b[1] > v)) X.push(a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1])); } X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) stitch([X[i] * c - v * t, X[i] * t + v * c], [X[i + 1] * c - v * t, X[i + 1] * t + v * c]); } }]);
  }
  // order: as one would sew, from one side to the other, branch after branch
  B = B.filter((b) => !gone.has(b) && !blob.has(b)); for (const [n, l] of at) if (l.some((b) => blob.has(b))) at.delete(n); const used = new Set(), mid = (b) => { const e = b.c[b.c.length >> 1]; return (P[e[0]][0] + P[e[1]][0]) / 2; };
  const joinAt = new Map(); // at a crossing one pair of strokes runs through and covers the middle
  for (const [n, l0] of at) { const l = l0.filter((b) => !gone.has(b)); if (l.length !== 3) continue; const e = l.map((b) => (b.from === n ? b : flip(b))), dir = e.map((b) => { const q = xy(n), k = Math.min(b.c.length - 1, 8), m = b.c[k], x = (P[m[0]][0] + P[m[1]][0]) / 2 - q[0], y = (P[m[0]][1] + P[m[1]][1]) / 2 - q[1], L = Math.hypot(x, y) || 1; return [x / L, y / L]; }); let best = null; for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) { const d = dir[i][0] * dir[j][0] + dir[i][1] * dir[j][1]; if (!best || d < best.d) best = { d, i, j }; } joinAt.set(n, [e[best.i], e[best.j], l[best.i], l[best.j]]); }
  const rungs = (b) => b.c.map(([l, r]) => [P[l], P[r]]);
  B.sort((a, b) => mid(a) - mid(b));
  for (const b0 of B) group1(() => {
    if (used.has(b0)) return; used.add(b0); let b = b0; if (!b.loop) { const f = b.c[0], t = b.c.at(-1); if ((P[f[0]][0] + P[f[1]][0]) > (P[t[0]][0] + P[t[1]][0])) b = flip(b); }
    let R = smooth(rungs(b), 3); if (b.loop) { lay(R); return; }
    const ending = (x, n) => { const c = ends.get(n + ':' + key(b0, n)), e = x.c.at(-1); if (c) return close(e, c); if (deg(n) === 1) return close(e); return []; };
    const tail = ending(b, b.to), head = ending(flip(b), b.from).map(([p, q]) => [q, p]).reverse(), c0 = ends.get(b.from + ':' + key(b0, b.from)), c1 = ends.get(b.to + ':' + key(b0, b.to)); R = [...head, ...R, ...tail];
    if (c0) cap(flip(b).c.at(-1), c0, true); lay(R); if (c1) cap(b.c.at(-1), c1, false);
  });
  for (const [n, l0] of at) { const l = l0.filter((b) => !gone.has(b)); if (l.length !== 4) continue; const q = xy(n), k = [...new Set(l.flatMap((b) => { const c = (b.from === n ? b : flip(b)).c[0]; return c; }))].map((i) => P[i]).sort((a, b) => Math.atan2(a[1] - q[1], a[0] - q[0]) - Math.atan2(b[1] - q[1], b[0] - q[0])); const u = []; for (const a of k) if (!u.some((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 4)) u.push(a); if (u.length === 4) group1(() => lay([[u[0], u[1]], [u[3], u[2]]])); }
  for (const [n, [e1, e2]] of joinAt) { // the triangle in the middle of a crossing
    const a = e1.c[0], b = e2.c[0]; let s = null; for (const i of [0, 1]) for (const j of [0, 1]) { const d = dist(a[i], b[j]); if (!s || d < s.d) s = { d, i, j }; } const p = P[a[s.i]], q = P[a[1 - s.i]], r = P[b[1 - s.j]]; group1(() => lay([[p, q], [P[b[s.j]], r]]));
  }
  dots.forEach((d) => group1(d[1]));
  // last look: a spot inside the shape that stayed bare gets its own short rows, across its narrow side
  const full = new Uint8Array(w * h), rad = Math.max(1, pitch * 0.62); for (let i = 0; i < out.length; i += 4) { const [ax, ay, bx, by] = out.slice(i, i + 4), n = Math.ceil(Math.hypot(bx - ax, by - ay)) || 1; for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; for (let Y = Math.max(0, Math.ceil(y - rad)); Y <= y + rad && Y < h; Y++) for (let X = Math.max(0, Math.ceil(x - rad)); X <= x + rad && X < w; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= rad * rad) full[Y * w + X] = 1; } }
  for (let i = 0; i < w * h; i++) {
    if (!inside[i] || full[i] || D[i] < 1.4) continue; const q = [i]; full[i] = 1; for (let k = 0; k < q.length; k++) for (const j of [q[k] - 1, q[k] + 1, q[k] - w, q[k] + w]) if (j >= 0 && j < w * h && inside[j] && !full[j]) { full[j] = 1; q.push(j); }
    if (q.length < pitch * pitch * 2.2) continue; let mx = 0, my = 0, xx = 0, yy = 0, xy2 = 0; for (const j of q) { mx += j % w; my += Math.floor(j / w); } mx /= q.length; my /= q.length; for (const j of q) { const x = j % w - mx, y = Math.floor(j / w) - my; xx += x * x; yy += y * y; xy2 += x * y; }
    const an = Math.atan2(2 * xy2, xx - yy) / 2, c = Math.cos(an), t = Math.sin(an), row2 = new Map(); for (const j of q) { const x = j % w - mx, y = Math.floor(j / w) - my, v = Math.round((x * c + y * t) / pitch), u = y * c - x * t, r = row2.get(v) ?? [u, u]; row2.set(v, [Math.min(r[0], u), Math.max(r[1], u)]); }
    group1(() => { for (const [v, [a, b]] of [...row2].sort((m, n) => m[0] - n[0])) stitch([mx + v * pitch * c - (a - 0.8) * t, my + v * pitch * t + (a - 0.8) * c], [mx + v * pitch * c - (b + 0.8) * t, my + v * pitch * t + (b + 0.8) * c]); });
  }
  groups.sort((a, b) => a[0] - b[0]); const O = new Float32Array(out.length); let n = 0; for (const [, a, b] of groups) for (let i = a; i < b; i++) O[n++] = out[i];
  return O;
}

/** Parallel rows for wide areas, caught at staggered places so no line shows. */
export function rows(A, w, h, { pitch, max, angle = 0.5, pull = 0.4 }) {
  const c = Math.cos(angle), s = Math.sin(angle), R = Math.hypot(w, h) / 2, out = []; let row = 0;
  const on = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < w && y < h && A[y * w + x] > 127.5; };
  for (let v = -R; v < R; v += pitch, row++) { let from = null; const end = (u) => { let a = from - pull, b = u + pull; from = null; if (b - a < pitch) return; const seg = []; let t = Math.ceil((a / max) - ((row * 0.381966) % 1)) + ((row * 0.381966) % 1); let p = a; for (let q = t * max; q < b; q += max) { if (q - p > max * 0.22 && b - q > max * 0.22) { seg.push([p, q]); p = q; } } seg.push([p, b]); if (row & 1) seg.reverse(); for (const [m, n] of seg) { const [i, j] = row & 1 ? [n, m] : [m, n]; out.push(w / 2 + i * c - v * s, h / 2 + i * s + v * c, w / 2 + j * c - v * s, h / 2 + j * s + v * c); } };
    for (let u = -R; u <= R; u += 0.7) { const i = on(w / 2 + u * c - v * s, h / 2 + u * s + v * c); if (i && from === null) from = u; else if (!i && from !== null) end(u); } if (from !== null) end(R); }
  return new Float32Array(out);
}
