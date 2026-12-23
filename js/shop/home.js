// Home: the page sews. The logo on red cloth, the needle on scroll, the services in 3D thread, a name on a piece, a hem on the table.
// The words are in the page (src/content-home.mjs); this file only adds what moves. Every scene is loaded when the visitor gets near it.
import { digitise, cloth, sew } from './stitch.js';
import { fill } from './hours.js';
import { visit } from './visit.js';
import { press } from './press.js';

const $ = (id) => document.getElementById(id), lang = document.documentElement.lang, rtl = lang === 'ar';
const W = JSON.parse($('words').textContent), WA = 'https://wa.me/9613128413?text=', SEWN = '/assets/sewn/';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 900px)');
const chat = (a, text) => { a.href = WA + encodeURIComponent(text); };

const breathe = () => new Promise((done) => setTimeout(done)); // between two heavy steps, so a slow phone can answer a tap
const logo = new Image(); logo.src = SEWN + 'logo.svg';
const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mask = (w, h, draw) => { const x = layer(w, h).getContext('2d', { willReadFrequently: true }); draw(x); return x.getImageData(0, 0, w, h); };
const isAr = (s) => /[\u0600-\u06ff]/.test(s), face = (ar, s) => ar ? `${s}px Lalezar` : `700 ${s}px Besley`;

/* ── The first screen: the logo, sewn on red cloth ──────────────────── */
function hoop(canvas) {
  const cx = canvas.getContext('2d'); let run = 0, H;
  return {
    async set({ colour, box, draw }) {
      const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, phone.matches ? 2 : 1.5);
      const w = canvas.width = Math.round(r.width * d), h = canvas.height = Math.round(r.height * d), ground = layer(w, h);
      cloth(ground.getContext('2d'), w, h, colour, d); cx.drawImage(ground, 0, 0); await breathe();
      H = { d, st: digitise(mask(w, h, (x) => draw(x, w, box[0] * d, box[1] * d, d)), { gap: 1.75 * d, maxLen: 26 * d }), ground, shade: layer(w, h), thread: layer(w, h) };
    },
    sew(col, ms) {
      const me = ++run, { st, d } = H, n = st.length / 4, t2 = H.thread.getContext('2d'), s2 = H.shade.getContext('2d'), w = 2.35 * d; let done = 0, t0 = 0;
      const paint = (at) => {
        for (const l of [H.ground, H.shade, H.thread]) cx.drawImage(l, 0, 0);
        if (at < n) { const x = st[at * 4], y = st[at * 4 + 1]; cx.strokeStyle = col; cx.lineWidth = 1.5 * d; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + 6 * d, y * 0.5, x + 26 * d, -10); cx.stroke(); }
      };
      if (still || !ms) { sew(t2, st, 0, n, col, w, s2); paint(n); return; }
      const tick = (t) => { if (me !== run) return; t0 ||= t; const p = Math.min(1, (t - t0) / ms), to = Math.floor(n * p); if (to > done) { sew(t2, st, done, to, col, w, s2); done = to; } paint(done); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    },
  };
}
const front = hoop($('hero'));

async function openPage(ms) {
  const r = $('hero').getBoundingClientRect(), top = document.querySelector('.hero h1').getBoundingClientRect().bottom - r.top, bot = document.querySelector('.go').getBoundingClientRect().top - r.top;
  await front.set({ colour: '#6f1c24', box: [top, bot], draw: (x, w, a, b) => { const k = Math.min(w * (phone.matches ? 0.9 : 0.86) / 4811, (b - a) * 0.88 / 1590); x.drawImage(logo, (w - 4811 * k) / 2, (a + b) / 2 - 795 * k, 4811 * k, 1590 * k); } });
  front.sew('#f7f5f0', ms);
}

/* ── How a logo gets sewn: close enough to see thread, then back ────── */
const sc = $('scene'), sx = sc.getContext('2d', { alpha: false }); let S = null, last = -1;
function sceneBuild() {
  const r = sc.getBoundingClientRect(), small = phone.matches, d = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5), w0 = sc.width = Math.round(r.width * d), Hh = sc.height = Math.round(r.height * d);
  const w = Math.round(Math.min(w0 * (small ? 0.86 : 0.6), Hh * 1.9)), probe = layer(1, 1).getContext('2d'); probe.font = face(rtl, 100);
  const b = probe.measureText(W.word), q = w / (b.actualBoundingBoxLeft + b.actualBoundingBoxRight), up = b.actualBoundingBoxAscent * q, h = Math.round(up + b.actualBoundingBoxDescent * q) + 40, fw = w + 40;
  const write = (x) => { x.font = face(rtl, q * 100); x.textAlign = 'left'; x.direction = 'ltr'; x.fillStyle = '#fff'; x.fillText(W.word, 20 + b.actualBoundingBoxLeft * q, 20 + up); };
  const near = small ? 3.2 : 5.2, k = small ? near : 1.7, st = digitise(mask(fw, h, write), { gap: 1.5 * d, maxLen: 24 * d, rtl });
  const flat = layer(fw * 2, h * 2), f = flat.getContext('2d'); f.scale(2, 2); write(f);
  const tile = layer(384, 384); cloth(tile.getContext('2d'), 384, 384, '#1f1a1b', 4);
  const L = [layer(fw * k, h * k), layer(fw * k, h * k)], X = L.map((l) => { const c = l.getContext('2d'); c.scale(k, k); return c; });
  S = { W: w0, Hh, d, small, near, k, w: fw, h, st, n: st.length / 4, flat, pat: sx.createPattern(tile, 'repeat'), L, X, done: 0 }; last = -1;
}
const ease = (t) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
function sceneDraw(p) {
  if (!S || Math.abs(p - last) < 0.0004) return; last = p;
  const { W: w0, Hh, d, st, n, near, small } = S, zoom = 1 + (near - 1) * ease((p - 0.1) / 0.2) * (1 - ease((p - 0.62) / 0.24));
  let at = Math.round(n * Math.max(0, Math.min(1, (p - 0.24) / 0.56))); const now = at; if (small) at = Math.max(at, S.done); // on phones, sewn stays sewn
  const z = (zoom - 1) / (near - 1); let fx = 0, fy = 0, c = 0; for (let i = Math.max(0, now - 40); i <= Math.min(n - 1, now + 40); i += 8) { fx += st[i * 4]; fy += st[i * 4 + 1]; c++; }
  const cx = S.w / 2 + (fx / c - S.w / 2) * z, cy = S.h / 2 + (fy / c - S.h / 2) * z, ox = w0 / 2 - cx * zoom, oy = Hh / 2 - cy * zoom;
  S.pat.setTransform(new DOMMatrix([zoom / 4 * d, 0, 0, zoom / 4 * d, ox, oy])); sx.setTransform(1, 0, 0, 1, 0, 0); sx.fillStyle = S.pat; sx.fillRect(0, 0, w0, Hh);
  sx.setTransform(zoom, 0, 0, zoom, ox, oy);
  if (at < n) { sx.globalAlpha = 0.3; sx.drawImage(S.flat, 0, 0, S.w, S.h); sx.globalAlpha = 1; }
  if (small || zoom < 1.75) { // from here, use the sewn picture
    if (at < S.done) { S.L.forEach((l, i) => S.X[i].clearRect(0, 0, S.w, S.h)); S.done = 0; }
    if (at > S.done) { sew(S.X[1], st, S.done, at, '#f4f1ea', 2.05 * d, S.X[0]); S.done = at; }
    for (const l of S.L) sx.drawImage(l, 0, 0, S.w, S.h);
  } else { // up close, draw only the stitches in view, as lines, so the thread stays sharp
    const x0 = cx - w0 / 2 / zoom - 30, x1 = cx + w0 / 2 / zoom + 30, y0 = cy - Hh / 2 / zoom - 30, y1 = cy + Hh / 2 / zoom + 30, vis = [];
    for (let i = 0; i < at; i++) { const a = st[i * 4], b = st[i * 4 + 1]; if (a > x0 && a < x1 && b > y0 && b < y1) vis.push(a, b, st[i * 4 + 2], st[i * 4 + 3]); }
    sx.strokeStyle = 'rgba(0,0,0,.5)'; sx.lineWidth = 3 * d; sx.lineCap = 'round'; sx.beginPath();
    for (let i = 0; i < vis.length; i += 4) { sx.moveTo(vis[i] + 1.4 * d, vis[i + 1] + 2.4 * d); sx.lineTo(vis[i + 2] + 1.4 * d, vis[i + 3] + 2.4 * d); } sx.stroke();
    sew(sx, vis, 0, vis.length / 4, '#f4f1ea', 2.05 * d);
  }
  if (now > 0 && now < n) { // thread, needle and foot at the working point
    const x = st[now * 4], y = st[now * 4 + 1]; sx.strokeStyle = '#f4f1ea'; sx.lineWidth = 1.3 * d; sx.beginPath(); sx.moveTo(x, y); sx.quadraticCurveTo(x + 5 * d, y - 40 * d, x + 3 * d, y - 260 * d); sx.stroke();
    const g = sx.createLinearGradient(x - 3 * d, 0, x + 3 * d, 0); g.addColorStop(0, '#7d8288'); g.addColorStop(0.4, '#f3f5f6'); g.addColorStop(1, '#6a6f75');
    sx.fillStyle = g; sx.beginPath(); sx.moveTo(x, y + 2 * d); sx.lineTo(x + 2.2 * d, y - 12 * d); sx.lineTo(x + 2.2 * d, y - 300 * d); sx.lineTo(x - 2.2 * d, y - 300 * d); sx.lineTo(x - 2.2 * d, y - 12 * d); sx.fill();
    sx.strokeStyle = g; sx.lineWidth = 2.6 * d; sx.beginPath(); sx.ellipse(x, y + d, 11 * d, 5 * d, 0, 0, 7); sx.stroke();
  }
  if (!small && !still) { const i = p < 0.16 ? 0 : p < 0.36 ? 1 : p < 0.8 ? 2 : 3; document.querySelectorAll('.steps li').forEach((l, j) => l.classList.toggle('on', i === j)); }
}
let queued = false;
function onScroll() {
  if (queued) return; queued = true;
  requestAnimationFrame(() => {
    queued = false; const r = (phone.matches ? sc : $('logo')).getBoundingClientRect(), h = innerHeight; if (r.bottom < -50 || r.top > h + 50) return;
    sceneDraw(still ? 1 : phone.matches ? Math.max(0, Math.min(1, (h * 0.75 - r.top) / (h * 0.95))) : Math.max(0, Math.min(1, -r.top / (r.height - h))));
  });
}
addEventListener('scroll', onScroll, { passive: true });

/* ── The three services: loaded when the visitor starts to scroll ───── */
const near = (el, f, margin = '350px 0px') => { const o = new IntersectionObserver((l) => { if (l.some((e) => e.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: margin }); o.observe(el); };
const once = (el, f, threshold) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); f(); } }, { threshold }); o.observe(el); };
const rows = [...$('sv').children]; let S3 = null, flat = null, service = 0, naming;
const tags = [0, 1].map(() => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tag seam off'; b.onclick = () => { serve(+b.dataset.i); S3?.pick(+b.dataset.i, false); }; return b; });
function name() {
  S3?.spots().forEach((p, k) => {
    const b = tags[k]; b.dataset.i = p.i; b.textContent = rows[p.i].querySelector('h3 a').textContent;
    b.style.cssText = phone.matches ? `${k ? 'right' : 'left'}:12px;top:${p.y}px;translate:0` : `left:${p.x}px;top:${p.y}px`; b.classList.remove('off');
  });
}
function serve(i) {
  const same = i === service; service = i; if (flat) flat.src = `${SEWN}service-${i}.webp`;
  if (S3 && !same) { tags.forEach((b) => b.classList.add('off')); clearTimeout(naming); naming = setTimeout(name, still ? 0 : 420); }
  rows.forEach((l, j) => { l.classList.toggle('on', i === j); l.querySelector('h3 a').setAttribute('aria-expanded', i === j); });
}
rows.forEach((l, i) => {
  const a = l.querySelector('h3 a'); a.setAttribute('role', 'button'); // the name brings its object forward; the link to the full page stands in the text below it
  a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); serve(i); S3?.pick(i, false); });
  a.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); a.click(); } });
});
document.querySelectorAll('.go a').forEach((a, i) => a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); serve(i); S3?.pick(i, false); $('services').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); history.replaceState(null, '', a.hash); }));
let started = false;
const start3d = async () => {
  if (started) return; started = true;
  const { stage } = await import('./stage.js'); S3 = await stage($('stage'), { still, onPick: serve }).catch(() => null);
  if (!S3) { flat = Object.assign(new Image(), { alt: '', id: 'stage', className: 'flat' }); $('stage').replaceWith(flat); serve(service); return; } // no WebGL on this device: a still of the same object
  $('box').append(...tags); $('services').classList.add('live'); if (service) S3.pick(service, false); name(); once($('stage'), () => S3.show(), 0.35);
};
once($('stage'), start3d, 0.2); addEventListener('scroll', start3d, { once: true, passive: true }); // not while the first screen is still loading

/* ── The shop window: a piece, a name, a thread ─────────────────────── */
const group = (id) => [...$(id).children], on = (id) => group(id).find((b) => b.getAttribute('aria-pressed') === 'true');
let win = null, wait; const later = (f, ms) => { clearTimeout(wait); wait = setTimeout(f, ms); };
const typed = () => $('name').value.trim(), state = () => ({ item: on('pieces').dataset.v, cloth: on('cloths').dataset.c, thread: on('threads').dataset.c, text: typed() || W.sample });
function farLabel(f) { $('far').textContent = f ? W.near : W.far; $('far').dataset.far = f ? 1 : ''; }
async function dressUp(move, ms) { if (isAr(typed())) await document.fonts.load('40px Lalezar', 'نور'); win?.show(state(), move, ms); farLabel(false); }
function send() { chat($('send'), fill(W.say.name, { n: typed() || '…', p: on('pieces').dataset.say, c: on('cloths').title, t: on('threads').title })); }
for (const id of ['pieces', 'cloths', 'threads']) group(id).forEach((b, i, all) => b.addEventListener('click', () => {
  const was = all.indexOf(on(id)); if (was === i) return; all.forEach((o) => o.setAttribute('aria-pressed', o === b));
  dressUp(id === 'pieces' ? (i < was ? 'prev' : 'next') : 'none', id === 'cloths' ? 0 : 1000); send();
}));
const lean = () => { $('name').dir = (typed() ? isAr(typed()) : rtl) ? 'rtl' : 'ltr'; };
$('name').addEventListener('input', () => { lean(); later(() => { dressUp('none', 1100); send(); }, 260); });
$('try').addEventListener('submit', (e) => { e.preventDefault(); dressUp('none', 1300); });
$('far').addEventListener('click', () => { const f = !$('far').dataset.far; win?.step(f); farLabel(f); });
near($('win'), async () => { const { shopWindow } = await import('./window.js'); await Promise.all([document.fonts.load('700 40px Besley'), rtl || isAr(typed()) ? document.fonts.load('40px Lalezar', 'نور') : 0]); win = shopWindow($('win'), { still, phone: () => phone.matches }); win.first(state()); once($('win'), () => dressUp('in', 1500), 0.4); });

/* ── An order for a team: pieces, number, date, and the message writes itself ── */
const whole = () => Math.max(1, Math.min(999, Math.round(+$('many').value) || 1));
function order() {
  const v = $('by').value, d = v && new Date(v + 'T12:00').toLocaleDateString({ en: 'en-GB', ar: 'ar-LB-u-nu-latn', fr: 'fr-FR' }[lang], { day: 'numeric', month: 'long', year: 'numeric' });
  const k = group('kinds').filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent).join(rtl ? '، ' : ', ') || '…';
  chat($('team-send'), fill(W.say.team, { k, n: whole(), by: d ? fill(W.say.by, { d }) : '' }));
}
group('kinds').forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); order(); }));
const add = (d) => { const v = +$('many').value || 0; $('many').value = Math.max(1, Math.min(999, d > 0 ? (v < 10 ? v + 1 : v + 5) : v <= 10 ? v - 1 : v - 5)); order(); };
$('more').onclick = () => add(1); $('less').onclick = () => add(-1); $('many').oninput = $('by').oninput = order; $('many').onchange = () => { $('many').value = whole(); order(); };
$('by').min = new Date(Date.now() + 7200000).toISOString().slice(0, 10); $('order').addEventListener('submit', (e) => e.preventDefault());

/* ── Trousers: the tape says how much, the table shows it ───────────── */
let table = null; const cms = () => String(+$('cm').value).replace('.', lang === 'fr' ? ',' : '.');
function length(move) { $('cmout').textContent = `${cms()} ${W.cm}`; $('cm').setAttribute('aria-valuetext', $('cmout').textContent); chat($('cut-send'), +$('cm').value ? fill(W.say.hem, { n: cms() }) : W.say.tailoring); if (move) table?.set(+$('cm').value); }
$('cm').addEventListener('input', () => length(true)); $('cut').addEventListener('submit', (e) => e.preventDefault());
near($('hem'), async () => { const { hemTable } = await import('./hem.js'); table = hemTable($('hem'), { still }); once($('hem'), () => table.demo(+$('cm').value), 0.5); });
if (!still) { $('jobs').classList.add('wait'); once($('jobs'), () => $('jobs').classList.remove('wait'), 0.3); }

/* ── Film, resize, start ────────────────────────────────────────────── */
const film = document.querySelector('.work video'); film.removeAttribute('controls'); near(film, () => { film.poster = film.dataset.poster; }, '900px 0px');
if (!still) new IntersectionObserver(([e]) => e.isIntersecting ? film.play().catch(() => {}) : film.pause(), { threshold: 0.2 }).observe(film);
let wide = innerWidth; addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; later(() => { openPage(0); dressUp('none', 0); sceneBuild(); onScroll(); S3?.resize(); name(); table?.size(); }, 200); });

visit({ still, W, lang }); press({ still }); lean(); length(); order(); send();
serve(Math.max(0, rows.findIndex((l) => '#' + l.id === location.hash)));
await Promise.all([logo.decode(), document.fonts.load('700 40px Besley'), rtl ? document.fonts.load('40px Lalezar', 'نور') : 0]);
await openPage(2600);
const prepare = () => { if (S) return; sceneBuild(); sceneDraw(still ? 1 : 0); onScroll(); }; // the second scene: once the logo is sewn, or at the first scroll
if (scrollY > 40 || still) prepare(); else { addEventListener('scroll', prepare, { once: true, passive: true }); setTimeout(prepare, 2900); }
setTimeout(() => { import('./stage.js'); import('./window.js'); import('./hem.js'); }, 3200); // fetch the next scenes once the logo is sewn
