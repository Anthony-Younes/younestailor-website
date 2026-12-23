// The shop window: a piece you can turn around, a word or your own picture sewn where it would go, and a WhatsApp message
// that says exactly that. The words of the page stay in the page; this file reads them.
import { fill } from './hours.js';

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
const isAr = (s) => /[\u0600-\u06ff]/.test(s);
/** Whole piece in view: point looked at, height and width in cm, turn, height of the eye. */
const FRAME = { cap: [[0, 0.6, 1.5], 30, 30, 0.5, 0.17], polo: [[0, 27.5, 0], 86, 70, 0.32, 0.03], hoodie: [[0, 25.5, 0], 95, 80, 0.3, 0.03], towel: [[0, 23, -18], 74, 68, 0, 0.02], apron: [[0, 23, 0], 100, 52, 0.28, 0.03] };
/** Pieces and first pictures; a changed file needs a new folder, browsers keep them for a month. */
const HOLD = '/assets/pieces/';
const FIRST = { cap: 'front', polo: 'left', hoodie: 'chest', towel: 'front', apron: 'chest' }, SIZE = { s: 0.62, m: 0.8, l: 1 };

export function tool(root, { W, lang, still, phone, chat }) {
  const q = (s) => root.querySelector(s), rtl = lang === 'ar', T = W.tool, group = (n) => [...(q(`[data-group="${n}"]`)?.querySelectorAll('button') ?? [])];
  const canvas = q('canvas'), name = q('[name=text]'), file = q('[type=file]'), send = q('.send'), far = q('.far'), turn = q('.turn'), keep = q('.keep'), wait = q('.wait'), poster = q('.poster');
  const S = { piece: root.dataset.piece, kind: root.dataset.kind, text: '', look: 0, place: FIRST[root.dataset.piece], size: 'm', cloth: 1, thread: 0, pic: null, own: false, asked: false }; // own: the picture is the visitor's, not our sample; asked: he chose a size himself
  const V = { piece: S.piece, place: S.place }; // the piece that stands there now
  let busyWith = S.piece, G = null, D2 = null, P = null, patch = null, made = null, sized = null, run = 0, busy = 0; // sized: the measures in the message, only while they are true

  /* the message and the link */
  const pick = (n, v) => group(n).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === String(v))), at = (n) => group(n).find((b) => b.getAttribute('aria-pressed') === 'true');
  const shown = () => S.text || T.sample, num = (v) => (Math.round(v * 2) / 2).toFixed(v < 10 ? 1 : 0).replace(/[.]0$/, '').replace('.', lang === 'fr' ? ',' : '.');
  const measure = () => (sized ? fill(T.about, { w: num(sized.w), h: num(sized.h) }) : ''), low = (t) => (rtl ? t : t.charAt(0).toLowerCase() + t.slice(1));
  const link = () => `${location.origin}${location.pathname}#sew=${[S.piece, S.cloth, S.thread, S.look, S.place, S.size, encodeURIComponent(S.text)].join(',')}`;
  function write() {
    const place = low(T.places[S.place]), m = sized ? fill(T.say.about, { w: num(sized.w), h: num(sized.h) }) : S.asked ? low(at('size').textContent) : '', o = { p: at('piece').dataset.say, n: S.text, c: low(at('cloth').title), t: low(at('thread').title), l: low(group('look').find((b) => !b.hidden && b.dataset.v === String(S.look))?.dataset.name ?? '') };
    o.w = m ? fill(PLACES[S.piece].length > 1 ? T.say.where : T.say.size, { a: place, m }) : place;
    chat(send, S.kind === 'picture' ? fill(T.say.picture, o) : !S.text ? fill(W.say.piece, o) : G ? `${fill(T.say.text, o)}\n${fill(T.say.link, { u: link() })}` : fill(W.say.name, o));
    q('.measure').textContent = measure(); canvas.setAttribute('aria-label', fill(S.kind === 'picture' ? T.altPicture : T.alt, { ...o, p: at('piece').textContent, n: shown() }));
  }
  const PLACES = { cap: ['front'], polo: ['left', 'right', 'sleeve', 'sleeveR', 'back'], hoodie: ['chest', 'left', 'right', 'sleeve', 'sleeveR', 'back'], towel: ['front'], apron: ['chest'] };

  /* the camera: a goal, and a spring that carries it there */
  const cam = { yaw: 0, pitch: 0.1, dist: 300, x: 0, y: 25, z: 0, lx: 0 }, goal = { ...cam }, vel = {}; let close = false, raf = 0, last = 0, drag = null, seen = false, sewing = null, back = false;
  const FOV = 0.36, tanF = Math.tan(FOV / 2), KEYS = ['yaw', 'pitch', 'dist', 'x', 'y', 'z', 'lx'];
  const spot = () => P.places[V.place] ?? P.places[FIRST[V.piece]], face = (p) => -Math.atan2(p.n[0], p.n[2]);
  const around = (yaw, [x, y, z]) => { const c = Math.cos(yaw), s = Math.sin(yaw); return [x * c + z * s, y, -x * s + z * c]; };
  const nearest = (a, b) => a + Math.round((b - a) / TAU) * TAU;
  function aim(to = close, jump = false) {
    if (!P) return;
    close = to; const as = canvas.width / canvas.height, [t, h, w, yaw, pitch] = FRAME[V.piece], p = spot(), f = face(p); far.textContent = close ? T.far : T.near;
    if (close && made) { const lean = V.place === 'back' ? 0.12 : -Math.sign(p.n[0] || 1) * 0.02 - 0.1; goal.yaw = nearest(f + lean, cam.yaw); [goal.x, goal.y, goal.z] = around(goal.yaw, p.at); goal.dist = clamp(Math.max(made.w * (phone() ? 1.32 : 1.75) / (2 * tanF * as), made.h * 2.3 / (2 * tanF)), 26, 210) + 4; goal.pitch = V.piece === 'cap' ? 0.2 : 0.07; }
    else { const b = back ? Math.PI : 0, turned = V.place === 'back' && !back ? Math.PI : b; goal.yaw = nearest((V.place.startsWith('sleeve') && !b ? f * 0.62 : yaw * (V.place === 'right' ? 1 : -1)) + turned, cam.yaw); [goal.x, goal.y, goal.z] = t; goal.dist = Math.max(h / (2 * tanF), w / (2 * tanF * as)) * 1.03; goal.pitch = pitch; }
    if (jump || still) for (const k of KEYS) { cam[k] = goal[k]; vel[k] = 0; } wake();
  }
  const wake = () => { if (!raf && G && P) { last = 0; raf = requestAnimationFrame(tick); } };
  function tick(now) {
    raf = 0; const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016); last = now; let moving = !!drag;
    if (drag?.spin) { goal.yaw += drag.spin * dt; drag.spin *= Math.exp(-3.2 * dt); if (!drag.held && Math.abs(drag.spin) < 0.02) drag = null; }
    for (const k of KEYS) { const st = drag && k === 'yaw' ? 260 : k === 'lx' ? 26 : 34, v = vel[k] ?? 0, a = (goal[k] - cam[k]) * st - v * 2 * Math.sqrt(st); vel[k] = v + a * dt; cam[k] += vel[k] * dt; const e = k === 'dist' ? 0.03 : k === 'yaw' || k === 'pitch' || k === 'lx' ? 0.0004 : 0.004; if (Math.abs(goal[k] - cam[k]) > e || Math.abs(vel[k]) > e * 6) moving = true; else { cam[k] = goal[k]; vel[k] = 0; } }
    if (sewing) { sewing.t0 ||= now; const p = clamp((now - sewing.t0 - sewing.delay) / sewing.ms, 0, 1); patch.sew(patch.n * p); moving = true; if (p >= 1) { sewing = null; root.dataset.sewn = patch.n; } }
    paint(); if (moving && seen) raf = requestAnimationFrame(tick);
  }
  function needle() { // the needle at the working point, and its thread
    if (!sewing || !patch.done || patch.done >= patch.n) return null; const p = spot(), i = Math.max(0, patch.done - 1), [sx, sy] = [made.st[i * 4 + 2], -made.st[i * 4 + 3]], g = p.g, nx = 9, ny = 5, u = clamp((sx / p.w + 1) / 2, 0, 1) * (nx - 1), v = clamp((sy / p.h + 1) / 2, 0, 1) * (ny - 1), a = Math.min(nx - 2, u | 0), b = Math.min(ny - 2, v | 0), fu = u - a, fv = v - b, at = (x, y, k) => g[(y * nx + x) * 3 + k];
    const Q = [0, 1, 2].map((k) => (at(a, b, k) * (1 - fu) + at(a + 1, b, k) * fu) * (1 - fv) + (at(a, b + 1, k) * (1 - fu) + at(a + 1, b + 1, k) * fu) * fv), n = p.n, up = 0.35 + 0.55 * Math.abs(Math.sin(performance.now() / 42)), tip = Q.map((c, k) => c + n[k] * up * 0.8), L = Math.max(4, cam.dist * 0.3), top = tip.map((c, k) => c + n[k] * L * 0.5 + (k === 1 ? L * 0.6 : 0)), r = clamp(cam.dist / 1500, 0.03, 0.12);
    return { needle: [tip, top], thread: [Q, tip.map((c, k) => c + (top[k] - c) * 0.18 + (k === 0 ? 0.25 : 0)), top.map((c, k) => c + (k === 0 ? L * 0.16 : 0))], r };
  }
  function paint() {
    const w = canvas.clientWidth * dpr(), h = canvas.clientHeight * dpr(); if (canvas.width !== Math.round(w) || canvas.height !== Math.round(h)) { canvas.width = Math.round(w); canvas.height = Math.round(h); }
    G.draw({ piece: P, fab: P.fab, yaw: cam.yaw, target: [cam.x, cam.y, cam.z], dist: cam.dist, pitch: cam.pitch, fov: FOV, tint: at('cloth').dataset.c, wall: V.piece === 'cap' ? -26 : -34, reach: V.piece === 'cap' ? 34 : 74, lamp: [-0.72 + cam.lx, 0.58, 0.55 + Math.abs(cam.lx) * 0.2], sewn: patch && { patch, at: spot() }, needle: needle(), threadTint: S.kind === 'text' ? at('thread').dataset.c : '#f4f1ea' });
  }
  const dpr = () => Math.min(devicePixelRatio || 1, phone() ? 1.75 : 1.75);

  /* what is sewn: made again whenever word, picture, place or size change */
  async function make(how = 'sew') { // 'sew': watch it being sewn; 'at once'
    const me = ++run; sized = null; write(); if (!P || busyWith !== V.piece) return; V.place = P.places[S.place] ? S.place : FIRST[V.piece]; const p = spot(), k = SIZE[S.size]; let d = null; const { word, picture } = await import('./design.js');
    try { d = S.kind === 'picture' ? (S.pic ? await picture(S.pic, { W: p.w * 2 * k, H: p.h * 2 * k }) : await word(T.stand, { look: 0, W: p.w * 2 * k, H: p.h * 2 * k, color: at('thread').dataset.c })) : await word(shown(), { look: S.look, W: p.w * 2 * k, H: p.h * 2 * k, color: at('thread').dataset.c }); } catch { d = null; }
    if (me !== run) return; made = d; sized = d && !d.small && (S.kind === 'text' || S.own) ? d : null; q('.fit').hidden = !(S.kind === 'text' && d?.small); patch?.free(); patch = null; if (!d) { write(); wake(); return; }
    patch = G.patch(d.w / 2 + 0.35, d.h / 2 + 0.35, phone() ? 1024 : 2048); patch.set(d.st, d.col, d.rad); G.cover(P, spot(), d); write();
    if (how === 'sew' && !still && seen) sewing = { t0: 0, delay: how.delay ?? 0, ms: clamp(d.n * 0.9, 900, 2800) }; else { sewing = null; patch.sew(d.n); root.dataset.sewn = d.n; } aim(close); wake();
  }
  const shelf = new Map();
  async function dress(piece, how = 'sew') {
    const me = ++busy; busyWith = piece; wait.hidden = false; const { readCloth } = await import('./cloth.js'); if (!shelf.has(piece)) shelf.set(piece, readCloth(`${HOLD}${piece}.cloth`).then((c) => G.load(c)));
    let p; try { p = await shelf.get(piece); } catch { shelf.delete(piece); wait.hidden = true; return; } if (me !== busy) return; wait.hidden = true; const first = !P; P = p; V.piece = piece; V.place = P.places[S.place] ? S.place : FIRST[piece]; patch?.free(); patch = null; made = null; sewing = null; back = false;
    if (first) { aim(false, true); root.classList.add('live'); } else { aim(false); cam.yaw = goal.yaw + (still ? 0 : rtl ? 1.1 : -1.1); } await make(how); setTimeout(() => { if (me === busy && !drag && !back) aim(true); }, still ? 0 : first ? 500 : 1100);
  }

  /* the choices */
  function fit() { // only what this piece can have
    const L = PLACES[S.piece]; if (!L.includes(S.place)) S.place = FIRST[S.piece]; group('place').forEach((b) => { b.hidden = !L.includes(b.dataset.v); }); q('[data-row=place]').hidden = L.length < 2; pick('place', S.place); const ar = isAr(shown()); group('look').forEach((b) => { b.hidden = (b.dataset.ar === '1') !== ar; }); if (!group('look').some((b) => !b.hidden && b.dataset.v === String(S.look))) S.look = 0; group('look').forEach((b) => b.setAttribute('aria-pressed', !b.hidden && b.dataset.v === String(S.look)));
    q('[data-for=text]').hidden = S.kind !== 'text'; q('[data-for=picture]').hidden = S.kind !== 'picture'; q('[data-row=thread]').hidden = S.kind !== 'text'; name.dir = (S.text ? isAr(S.text) : rtl) ? 'rtl' : 'ltr';
  }
  const later = (() => { let t; return (f, ms) => { clearTimeout(t); t = setTimeout(f, ms); }; })();
  const go = { piece: (v) => { S.piece = v; sized = null; fit(); write(); D2 ? D2.dress() : dress(v); }, kind: (v) => { S.kind = v; fit(); make(); if (v === 'text') name.focus({ preventScroll: true }); }, look: (v) => { S.look = +v; fit(); make(); close || aim(true); }, place: (v) => { S.place = v; back = false; fit(); make(); aim(true); }, size: (v) => { S.size = v; S.asked = true; make(); aim(true); }, cloth: (v) => { S.cloth = +v; write(); D2 ? D2.dress(0) : wake(); }, thread: (v) => { S.thread = +v; D2 ? D2.dress() : make(); } };
  for (const n in go) group(n).forEach((b) => b.addEventListener('click', () => { if (b.getAttribute('aria-pressed') === 'true' && n !== 'kind') return; group(n).forEach((o) => o.setAttribute('aria-pressed', o === b)); go[n](b.dataset.v); }));
  name.addEventListener('input', () => { S.text = name.value.trim(); fit(); sized = null; write(); later(() => { D2 ? D2.dress() : make(); close || aim(true); }, 260); }); q('form').addEventListener('submit', (e) => { e.preventDefault(); name.blur(); });
  far.addEventListener('click', () => { if (D2) return D2.step(); back = false; aim(!close); }); turn.addEventListener('click', () => { back = !back; close = false; aim(false); });
  file.addEventListener('change', () => take(file.files[0])); q('.sample').addEventListener('click', async () => { const r = await fetch('/assets/sewn/drawing.webp').catch(() => null); if (r?.ok) take(new File([await r.blob()], 'drawing.webp', { type: 'image/webp' }), false); });
  async function take(f, own = true) { const say = q('.pic-note'); if (!f) return; wait.hidden = false; try { const { readPicture } = await import('./design.js'); S.pic = await readPicture(f); S.own = own; say.textContent = fill(T.colours, { n: S.pic.order.length }); q('.choose span').textContent = T.other; await make(); aim(true); } catch (e) { say.textContent = T.wrong[e.message] ?? T.wrong.type; } wait.hidden = true; file.value = ''; }
  /** The saved picture says whose it is and what it is. */
  const mark = new Image(); mark.src = '/assets/sewn/logo-white.svg';
  function stamp() {
    const w = canvas.width, h = canvas.height, s = Math.round(Math.max(56, w * 0.085)), c = Object.assign(document.createElement('canvas'), { width: w, height: h + s }), x = c.getContext('2d'); x.drawImage(canvas, 0, 0); x.fillStyle = '#1a1516'; x.fillRect(0, h, w, s);
    const lh = s * 0.66, lw = lh * 481 / 159, p = s * 0.34, from = (v, l) => (rtl ? w - v - l : v); if (mark.complete && mark.naturalWidth) x.drawImage(mark, from(p, lw), h + (s - lh) / 2, lw, lh);
    x.fillStyle = '#fff'; x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = rtl ? 'left' : 'right'; x.textBaseline = 'middle'; const max = w - lw - p * 3; let f = s * 0.25; const set = (b) => { x.font = `${b} ${f}px ${getComputedStyle(root).fontFamily}`; }; set(600); while (f > 9 && x.measureText(T.preview).width > max) { f *= 0.94; set(600); }
    const e = rtl ? p : w - p; x.fillText('younestailor.com', e, h + s * 0.34); set(400); x.fillText(T.preview, e, h + s * 0.68); return c;
  }
  keep.addEventListener('click', async () => {
    if (!G || !P) return; sewing = null; patch?.sew(patch.n); paint(); const out = await stamp(), blob = await new Promise((r) => out.toBlob(r, 'image/jpeg', 0.92)); wake(); const f = new File([blob], `younes-tailor-${S.piece}.jpg`, { type: 'image/jpeg' });
    if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [f] }); } catch { /* closed again */ } return; } const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });

  /* turning by hand; on a phone the page still scrolls up and down */
  canvas.addEventListener('pointerdown', (e) => { if (!G || e.button) return; drag = { id: e.pointerId, x: e.clientX, y0: cam.yaw, held: true, spin: 0, lx: e.clientX, lt: e.timeStamp }; goal.yaw = cam.yaw; if (close) { close = false; const [t, h, w, , pitch] = FRAME[V.piece], as = canvas.width / canvas.height; [goal.x, goal.y, goal.z] = t; goal.dist = Math.max(h / (2 * tanF), w / (2 * tanF * as)) * 1.03; goal.pitch = pitch; far.textContent = T.near; } canvas.setPointerCapture(e.pointerId); wake(); });
  canvas.addEventListener('pointermove', (e) => { if (drag?.held && e.pointerId === drag.id) { const k = 4.4 / canvas.clientWidth; goal.yaw += (e.clientX - drag.lx) * k; const dt = Math.max(1, e.timeStamp - drag.lt); drag.v = 0.6 * (drag.v ?? 0) + 0.4 * (e.clientX - drag.lx) * k / dt * 1000; drag.lx = e.clientX; drag.lt = e.timeStamp; wake(); } else if (e.pointerType === 'mouse' && !still) { goal.lx = (e.offsetX / canvas.clientWidth - 0.35) * 0.9; wake(); } });
  const drop = (e) => { if (!drag?.held || e.pointerId !== drag.id) return; const tap = Math.abs(e.clientX - drag.x) < 5; drag.held = false; drag.spin = still || e.timeStamp - drag.lt > 90 ? 0 : clamp(drag.v ?? 0, -7, 7); back = Math.cos(goal.yaw) < 0; if (tap && e.type === 'pointerup') { drag = null; back = false; aim(true); } else if (!drag.spin) drag = null; wake(); };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop); canvas.addEventListener('pointerleave', () => { goal.lx = 0; wake(); });

  /* a link elsewhere on the page puts a piece in the window: "try it on a cap" */
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[data-show]'); if (!a) return; const [p, k, w] = a.dataset.show.split(','), other = p !== S.piece;
    Object.assign(S, { piece: p, kind: k, place: w }); pick('piece', p); pick('kind', k); sized = null; back = false; fit(); write(); if (D2) D2.dress(); else if (G) { if (other || !P) dress(p); else { make(); aim(true); } }
  });

  /* a link from a customer opens exactly this design */
  const sent = location.hash.match(/^#sew=(.+)$/); if (sent) { const [p, c, t, l, a, z, ...n] = sent[1].split(','); if (PLACES[p]) Object.assign(S, { piece: p, cloth: +c in group('cloth') ? +c : 1, thread: +t in group('thread') ? +t : 0, look: +l || 0, place: PLACES[p].includes(a) ? a : FIRST[p], size: SIZE[z] ? z : 'm', kind: 'text' }); try { S.text = decodeURIComponent(n.join(',')).replace(/\s+/g, ' ').trim().slice(0, +name.maxLength || 24); } catch { S.text = ''; } name.value = S.text; for (const n2 of ['piece', 'cloth', 'thread', 'size', 'kind']) pick(n2, S[n2]); }
  else { S.text = name.value.trim(); for (const n2 of ['cloth', 'thread']) S[n2] = +at(n2).dataset.v; }
  fit(); write();
  const start = async () => {
    if (!sent && document.readyState !== 'complete') await new Promise((r) => { addEventListener('load', r, { once: true }); }); // the page itself comes first
    const { clothStage, canDraw } = await import('./cloth.js'); G = canDraw() ? clothStage(canvas) : null; if (!G) return flat(); const warm = G.warm(); new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }, { threshold: 0.05 }).observe(canvas); seen = true;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); G = null; root.classList.remove('live'); }); shelf.set(S.piece, import('./cloth.js').then((m) => m.readCloth(`${HOLD}${S.piece}.cloth`)).then((c) => G.load(c))); await warm; await dress(S.piece, sent ? 'at once' : 'sew'); new ResizeObserver(() => { if (P) aim(close, !drag); }).observe(canvas);
  };
  async function flat() { // no WebGL 2: the drawn window of before, with piece, word and colours
    root.classList.add('flat'); const { shopWindow } = await import('./window.js'); await document.fonts.load('700 40px "Sew 0"', 'Aé نور'); const c = canvas.cloneNode(); canvas.replaceWith(c); const w = shopWindow(c, { still, phone }), s = () => ({ item: S.piece, cloth: at('cloth').dataset.c, thread: at('thread').dataset.c, text: shown() }); let f = false; root.classList.add('live');
    D2 = { dress(ms = 1000) { w.show(s(), 'none', ms); f = false; far.textContent = T.far; write(); }, step() { f = !f; w.step(f); far.textContent = f ? T.near : T.far; } }; D2.dress(still ? 0 : 1400);
  }
  if (sent) { root.scrollIntoView({ behavior: 'auto' }); start(); } else { const o = new IntersectionObserver((l) => { if (l.some((e) => e.isIntersecting)) { o.disconnect(); start(); } }, { rootMargin: '300px 0px' }); o.observe(canvas); }
  return { S, get state() { return { made: made && { w: made.w, h: made.h, n: made.n }, sewing: !!sewing, cam: { ...cam }, live: !!G }; }, at: (o) => { Object.assign(S, o); }, link };
}
