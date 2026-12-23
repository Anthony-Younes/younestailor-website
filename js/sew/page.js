// Every page except Home: menu, the form that writes the WhatsApp message, films, Google's map on request, and the visit scene.
import { visit } from './visit.js';
import { press } from './press.js';

const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const W = JSON.parse(document.getElementById('words').textContent);
visit({ still, W, lang: root.lang }); press({ still });

/* the tools, where a page has them */
const chat = (a, text) => { a.href = `https://wa.me/9613128413?text=${encodeURIComponent(text)}`; }, phone = matchMedia('(max-width: 900px)'), box = (s) => document.querySelector(s), ways = { W, lang: root.lang, still, chat, phone: () => phone.matches };
if (box('.tool')) import('./tool.js').then((m) => m.tool(box('.tool'), ways));
if (box('#order')) import('./order.js').then((m) => m.order(box('#order'), ways));
if (box('#cut')) import('./cut.js').then((m) => { const t = m.cut(box('#cut'), ways); let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; t.size(); } }); });

/* phone menu: closes with Escape, with a tap outside, and after a choice */
const menu = document.querySelector('[data-menu]');
if (menu) {
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
  document.addEventListener('click', (e) => { if (menu.open && (!menu.contains(e.target) || e.target.closest('a'))) menu.open = false; });
}

/* the form: shows the fields that fit the service, then writes the message */
const form = document.querySelector('[data-enquiry]');
if (form) {
  const service = form.querySelector('#f-service'), off = (el, x) => { el.hidden = x; el.disabled = x; };
  const apply = () => {
    const branch = service.selectedOptions[0]?.dataset.branch ?? 'other';
    form.querySelectorAll('fieldset.branch').forEach((f) => off(f, f.dataset.branch !== branch));
    form.querySelectorAll('[data-only]').forEach((f) => off(f, f.dataset.only !== service.value));
    form.querySelectorAll('[data-note]').forEach((p) => { p.hidden = p.dataset.note !== branch; });
  };
  // a cap has no sleeve: only the places that the chosen piece has
  const item = form.querySelector('#f-item'), spots = [...form.querySelectorAll('[data-at] input')], where = spots[0]?.closest('fieldset');
  const place = () => {
    const at = item.selectedOptions[0]?.dataset.at ?? '0123';
    spots.forEach((s) => { const l = s.closest('label'); l.hidden = !at.includes(l.dataset.at); if (l.hidden) s.checked = false; });
    where.classList.toggle('none', !at);
  };
  if (where) { item.addEventListener('change', place); place(); }
  service.addEventListener('change', apply); apply();

  const unsure = form.querySelector('[data-unsure]'), qty = form.querySelector('#f-qty');
  unsure?.addEventListener('change', () => { qty.disabled = unsure.checked; if (unsure.checked) qty.value = ''; });
  document.querySelectorAll('[data-cta]').forEach((a) => a.addEventListener('click', () => setTimeout(() => service.focus({ preventScroll: true }), still ? 0 : 450)));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const lines = new Map(), add = (label, value) => { if (value) lines.set(label, [...(lines.get(label) ?? []), value]); };
    form.querySelectorAll('[data-label]').forEach((el) => {
      if (el.disabled || el.closest('[disabled]')) return;
      const label = el.dataset.label;
      if (el.tagName === 'SELECT') add(label, el.value ? el.selectedOptions[0].text.trim() : '');
      else if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked) add(label, 'flag' in el.dataset ? form.dataset.yes : el.value); }
      else add(label, el.value.trim());
    });
    const text = [form.dataset.intro, ...[...lines].map(([k, v]) => k + (/[?:؟]\s*$/.test(k) ? ' ' : form.dataset.colon) + v.join(form.dataset.sep))].join('\n');
    const link = `https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(text)}`, fallback = form.querySelector('[data-wa-fallback]');
    window.open(link, '_blank', 'noopener'); // one new tab; a visible link covers the rare blocked case
    fallback.querySelector('a').href = link; fallback.hidden = false;
  });
}

/* films: play while in view, with a button to stop them; still pictures when the visitor prefers no movement */
document.querySelectorAll('.reel').forEach((box) => {
  const film = box.querySelector('video'), b = box.querySelector('button'); let held = still;
  const label = () => { b.textContent = film.paused ? b.dataset.play : b.dataset.pause; };
  film.removeAttribute('controls'); film.muted = true; b.hidden = false; label(); film.addEventListener('play', label); film.addEventListener('pause', label);
  b.addEventListener('click', () => { held = !film.paused; held ? film.pause() : film.play().catch(() => {}); });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) film.pause(); else if (!held) film.play().catch(() => {}); }, { threshold: 0.25 }).observe(film);
});

/* Google's map loads only when asked for */
document.querySelectorAll('[data-map]').forEach((box) => box.querySelector('button').addEventListener('click', () => {
  const f = Object.assign(document.createElement('iframe'), { src: box.dataset.src, title: box.dataset.title, referrerPolicy: 'no-referrer-when-downgrade', allowFullscreen: true });
  box.replaceWith(f); f.focus();
}));
