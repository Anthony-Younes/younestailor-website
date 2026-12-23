// The three services as embroidered objects. One is sewn and in front; the others wait as tacked outlines.
import { threads } from './thread.js';
import { polo, machine, shears } from './shapes.js';

const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
const wrap = a => a - TAU * Math.round(a / TAU);
// the path of the little wave on the machine, so the hoop can carry it under the needle
const wave = document.createElementNS('http://www.w3.org/2000/svg', 'path'); wave.setAttribute('d', machine.mark.s); const waveL = wave.getTotalLength();

export async function stage(canvas, { still, onPick }) {
  const T = threads(canvas); if (!T) return null;
  const y = new Image(); y.src = '/assets/sewn/y.svg'; await y.decode();
  const items = [polo, machine, shears].map(O => ({ O, sewn: 0, line: 1, t: 1e9, spin: 0, mesh: T.outline(O) }));
  let active = 0, phi = 0, goal = 0, vel = 0, drag = null, seen = false, raf = 0, last = 0, look = [0, 0], eye = [0, 0], swayT = 0;
  const load = async i => { const it = items[i]; it.job ??= T.load(it.O, y, it.mesh).then(m => { it.mesh = m; it.full = true; if (it === items[active] && seen) { it.t = 0; it.sewn = 0; } wake(); }); return it.job; };

  function size() { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); T.size(Math.round(r.width * d), Math.round(r.height * d)); }
  function place(i) {
    const W = canvas.width, H = canvas.height, tall = H > W * .82, a = wrap(i * TAU / 3 - phi), k = (1 + Math.cos(a)) / 2, f = ease(clamp((k - .25) / .75));
    const big = Math.min(W / (tall ? 650 : 860), H / (tall ? 790 : 640)) * (items[i].O.fit ?? 1), small = Math.min(W / (tall ? 1900 : 2050), H / 1500);
    return { x: W * .5 + Math.sin(a) * W * (tall ? .4 : .44), y: H * (tall ? .6 : .53) - (1 - f) * H * (tall ? .49 : .27), z: (f - 1) * 500, scale: small + (big - small) * f, f, a };
  }
  function pose(it, i, now) { // each object does what it does in the shop
    const s = it.t / 1000, J = [0, 0, 0, 0, 0], K = Array.from({ length: 5 }, () => [0, 0, 0, 0]), from = it.mesh.from; let prog = it.sewn * from, busy = it.t < 5200;
    if (i === 0) prog = it.sewn < 1 ? it.sewn * from : from + (1 - from) * clamp((s - 1.5) / 1.5);
    if (i === 1) {
      const m = still ? 1 : clamp((s - 1.35) / 3), p = wave.getPointAtLength(waveL * m), run = m > 0 && m < 1; prog = it.sewn < 1 ? it.sewn * from : from + (1 - from) * m;
      const dx = still ? 0 : (300 - p.x) * ease(clamp((s - .9) / .4)) * (1 - ease(clamp((s - 4.5) / .6))), dy = still ? 0 : (512 - p.y) * ease(clamp((s - .9) / .4)) * (1 - ease(clamp((s - 4.5) / .6)));
      K[2] = [dx, dy, 0, 0]; K[1] = [0, run ? -10 + Math.cos(s * 38) * 14 : -26 * ease(clamp((s - 4.35) / .4)), 0, 0];
    }
    if (i === 2) {
      const cut = still ? 1 : clamp((s - 1.5) / 2), snip = Math.abs(Math.cos(Math.PI * 2 * cut)), open = .05 + .2 * (cut >= 1 ? 1 - ease(clamp((s - 3.5) / .7)) * .45 : snip), g = ease(cut) * 13;
      J[1] = -open; J[2] = open; J[3] = -.035 * ease(cut); J[4] = .035 * ease(cut); K[3] = [6 * ease(cut), -g, 0, 0]; K[4] = [6 * ease(cut), g, 0, 0];
    }
    return { J, K, prog, busy };
  }
  function frame(now) {
    raf = 0; const dt = Math.min(48, now - (last || now - 16)); last = now; let moving = false;
    if (!drag) { const d = goal - phi; vel += d * dt * .00018 - vel * dt * .0125; phi += vel * dt; if (still) { phi = goal; vel = 0; } moving = Math.abs(d) > .0008 || Math.abs(vel) > .00002; }
    eye = eye.map((v, i) => v + (look[i] - v) * clamp(dt * .006)); if (Math.hypot(look[0] - eye[0], look[1] - eye[1]) > .004) moving = true;
    const scene = [];
    items.forEach((it, i) => {
      const on = i === active && seen && it.full, P = place(i), want = on ? 1 : 0, rate = still ? 1 : dt / (on ? 1250 : 380);
      if (on && it.sewn < 1) { it.sewn = Math.min(1, it.sewn + rate); moving = true; } if (!on && it.sewn > 0) { it.sewn = Math.max(0, it.sewn - rate); moving = true; }
      it.t += dt; const Q = pose(it, i, now); if (on && Q.busy && !still) moving = true;
      const turn = on && !still ? (1 - ease(clamp(it.t / 1500))) * -.85 : 0, sway = on && !still ? Math.sin(it.t / 1150) * .13 * (1 - clamp((it.t - 4200) / 1000)) : 0;
      scene.push({ mesh: it.mesh, x: P.x, y: P.y, z: P.z, scale: P.scale, ry: -.2 * P.f + turn + sway + eye[0] * .42 * P.f + (1 - P.f) * -Math.sin(P.a) * .3, rx: .1 + eye[1] * -.26 * P.f, rz: i === 2 ? -.3 : 0, prog: Q.prog, line: it.sewn > .4 ? 0 : 1, J: Q.J, K: Q.K });
    });
    T.draw(scene, { lamp: [-.42 + eye[0] * .5, .6 - eye[1] * .35, .66], shade: .42, drop: [9, 15] });
    if (moving || drag) wake(); else last = 0;
  }
  const wake = () => { raf ||= requestAnimationFrame(frame); };
  function pick(i, tell = true) { i = (i + 3) % 3; if (i !== active) { active = i; items[i].t = 0; items[i].sewn = 0; } goal += wrap(i * TAU / 3 - goal); load(i); if (tell) onPick?.(i); wake(); }

  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, phi, id: e.pointerId, moved: 0 }; });
  addEventListener('pointermove', e => {
    if (drag && e.pointerId === drag.id) { const w = canvas.getBoundingClientRect().width, d = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(d)); if (drag.moved > 6) { phi = drag.phi - d / w * 2.6; wake(); } }
    if (e.pointerType === 'mouse' && seen && !still) { const r = canvas.getBoundingClientRect(); if (e.clientY > r.top - 60 && e.clientY < r.bottom + 60) { look = [clamp((e.clientX - r.left) / r.width * 2 - 1, -1.2, 1.2), clamp((e.clientY - r.top) / r.height * 2 - 1, -1.2, 1.2)]; wake(); } }
  }, { passive: true });
  const drop = e => {
    if (!drag) return; const d = drag; drag = null; vel = 0; goal = Math.round(phi / (TAU / 3)) * TAU / 3;
    if (d.moved > 6) { const w = canvas.getBoundingClientRect().width, dx = e.clientX - d.x; let i = ((Math.round(goal / (TAU / 3)) % 3) + 3) % 3; if (i === active && Math.abs(dx) > w * .12) { i = (active + (dx < 0 ? 1 : 2)) % 3; } pick(i); }
    else if (e.type === 'pointerup') { // a tap: on an object behind, bring it forward; on the one in front, let it work again
      const r = canvas.getBoundingClientRect(), s = canvas.width / r.width, px = (e.clientX - r.left) * s, py = (e.clientY - r.top) * s; let hit = -1, best = 1e9;
      items.forEach((_, i) => { const P = place(i), dd = Math.hypot(px - P.x, py - P.y) / (300 * P.scale); if (dd < 1.15 && dd - P.f * .2 < best) { best = dd - P.f * .2; hit = i; } });
      if (hit >= 0 && hit !== active) pick(hit); else if (hit === active) { items[active].t = 900; wake(); }
    }
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  size(); wake(); load(0).then(() => load(1)).then(() => load(2));
  return {
    /** Where the waiting objects stand, in page pixels: [{ i, x, y }] left then right. */
    spots() {
      const W = canvas.width, H = canvas.height, d = W / canvas.getBoundingClientRect().width, tall = H > W * .82, D = Math.max(W, H) * 1.9, f = D / (D + 500), small = Math.min(W / (tall ? 1900 : 2050), H / 1500);
      return [2, 1].map(k => { const i = (active + k) % 3, x = Math.sin(k * TAU / 3) * W * (tall ? .4 : .44), y = H * (tall ? .11 : .26) - H / 2; return { i, x: (W / 2 + x * f) / d, y: (H / 2 + (y + [290, 312, 215][i] * small) * f) / d }; });
    },
    pick, resize() { size(); wake(); }, show() { if (!seen) { seen = true; items[active].t = 0; } wake(); }, wake,
    /** For tests: draw the scene as it is after ms milliseconds. */
    async at(i, ms) { await Promise.all([0, 1, 2].map(load)); cancelAnimationFrame(raf); raf = 1; seen = true; active = i; phi = goal = i * TAU / 3; items.forEach((it, j) => { it.sewn = j === i ? clamp(ms / 1250) : 0; it.t = j === i ? ms : 1e9; }); last = 0; frame(performance.now()); cancelAnimationFrame(raf); raf = 1; }
  };
}
