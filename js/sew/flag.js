// The first screen: the logo is sewn onto red cloth that hangs and moves a little; the lamp follows the pointer.
// Draws only while it is in view, comes to rest when nobody touches it, and stands still when less movement is preferred.
import { clothStage } from './cloth.js';
import { shape } from './design.js';

export async function flag(canvas, { logo, mark, still, phone, ms = 2600 }) {
  const G = clothStage(canvas, { smooth: false }); if (!G) return null; const warm = G.warm(true); await mark.decode?.().catch(() => {}); // its size counts, so it has to be there
  let P = null, D = null, w = 34, calm = [0, 0, 10, 4], raf = 0, last = 0, t = 0, seen = true, sewing = null, rest = 0, run = 0; const bulb = { x: -9, y: 7, tx: -9, ty: 7 }, touch = { x: 0, y: 0, z: 0, tz: 0 };
  const dpr = () => Math.min(devicePixelRatio || 1, phone() ? 1.75 : 1.5);
  function size() { const r = canvas.getBoundingClientRect(), d = dpr(); canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d); w = r.width / (phone() ? 27 : 42); return r; }
  async function make(sew) {
    const me = ++run, r = size(), k = w / r.width, m = mark.getBoundingClientRect(), lw = m.width * k, lh = m.height * k; calm = [(m.left + m.width / 2 - r.left - r.width / 2) * k, -(m.top + m.height / 2 - r.top - r.height / 2) * k, lw / 2, lh / 2];
    const d = await shape((x, q) => x.drawImage(logo, 0, 0, lw * q, lh * q), { w: lw, h: lh, color: '#f7f5f0', pitch: phone() ? 0.034 : 0.056 }); await warm; if (me !== run) return; const old = P; D = d; P = G.patch(lw / 2 + 0.3, lh / 2 + 0.3, 2048); P.set(d.st, d.col, d.rad); old?.free();
    if (sew && !still) sewing = { t0: 0, ms }; else { sewing = null; P.sew(P.n); mark.classList.add('sewn'); } wake();
  }
  const wake = () => { rest = 0; if (!raf && P) raf = requestAnimationFrame(tick); };
  function tick(now) {
    raf = 0; const slow = phone() && !sewing; if (slow && last && now - last < 30) { raf = requestAnimationFrame(tick); return; } const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; rest += dt; const calmDown = still ? 0 : Math.min(1, Math.max(0, (14 - rest) / 4)); t += dt * calmDown;
    if (sewing) { sewing.t0 ||= now; const p = Math.min(1, (now - sewing.t0) / sewing.ms); P.sew(P.n * p); rest = 0; if (p > 0.55) mark.classList.add('sewn'); if (p >= 1) { sewing = null; canvas.dataset.sewn = P.n; } }
    const f = 1 - Math.exp(-dt * 5); bulb.x += (bulb.tx - bulb.x) * f; bulb.y += (bulb.ty - bulb.y) * f; touch.z += (touch.tz - touch.z) * (1 - Math.exp(-dt * 7)); paint(); if (seen && !still && (calmDown > 0 || sewing)) raf = requestAnimationFrame(tick); else last = 0;
  }
  function needle() {
    if (!sewing || !P.done || P.done >= P.n) return null; const i = P.done - 1, x = calm[0] + D.st[i * 4 + 2], y = calm[1] - D.st[i * 4 + 3], up = 0.3 + 0.6 * Math.abs(Math.sin(performance.now() / 40)), L = w * 0.30;
    return { needle: [[x, y, up], [x + 0.2, y + L * 0.55, L * 0.42]], thread: [[x, y, 0.3], [x + 0.5, y + L * 0.2, up + 0.8], [x + L * 0.3, y + L * 1.6, L * 0.8]], r: 0.075 };
  }
  function paint() { G.flag({ w, t: t + 3, amp: still ? 0.75 : 0.85, tint: '#6f1c24', bulb: [bulb.x, bulb.y, 13], touch: [touch.x, touch.y, touch.z], calm, sewn: P, needle: needle() }); }
  const at = (e) => { const r = canvas.getBoundingClientRect(), k = w / r.width; return [(e.clientX - r.left - r.width / 2) * k, -(e.clientY - r.top - r.height / 2) * k]; }, area = canvas.parentElement;
  if (!still) {
    area.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; [bulb.tx, bulb.ty] = at(e); touch.x = bulb.tx; touch.y = bulb.ty; touch.tz = 0.55; wake(); }, { passive: true });
    area.addEventListener('pointerleave', () => { touch.tz = 0; bulb.tx = -9; bulb.ty = 7; wake(); });
    area.addEventListener('pointerdown', (e) => { [touch.x, touch.y] = at(e); bulb.tx = touch.x; bulb.ty = touch.y; touch.z = 0; touch.tz = 1.1; setTimeout(() => { touch.tz = 0; }, 260); wake(); }, { passive: true });
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }, { threshold: 0.02 }).observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); });
  await make(true); return { resize: () => make(false), wake };
}
