// The visit scene: what is open right now, today's button, the clock, copying the address, and the way to the shop being sewn.
import { status, words } from './hours.js';

const $ = (id) => document.getElementById(id);

export function visit({ still, W, lang }) {
  const now = $('now'), line = $('line'), days = $('days'), map = $('map'), copy = $('copy');
  function tick(date) {
    const s = status(date instanceof Date ? date : new Date(), W.closed), [a, b] = words(s, lang, W.now, W.days);
    if (line) line.textContent = b ? `${a}. ${b}` : a;
    if (now) { now.firstElementChild.textContent = a; now.lastElementChild.textContent = b; }
    if ($('hh')) { $('hh').style.rotate = ((s.m / 2) % 360) + 'deg'; $('mh').style.rotate = (s.m % 60) * 6 + 'deg'; }
    if (days) [...days.children].forEach((l, i) => { l.classList.toggle('today', i === s.d); i === s.d ? l.setAttribute('aria-current', 'date') : l.removeAttribute('aria-current'); });
  }
  if (line || now || days) { tick(); setInterval(tick, 20000); document.addEventListener('visibilitychange', () => document.hidden || tick()); }

  copy?.addEventListener('click', async () => {
    const label = copy.dataset.label ??= copy.textContent; let ok = true;
    try { await navigator.clipboard.writeText('Younes Tailor, ' + $('address').textContent); }
    catch { const r = document.createRange(); r.selectNodeContents($('address')); getSelection().removeAllRanges(); getSelection().addRange(r); ok = document.execCommand?.('copy'); }
    if (ok) { copy.textContent = $('said').textContent = W.now.copied; setTimeout(() => { copy.textContent = label; $('said').textContent = ''; }, 2600); }
  });

  if (map && !still) { map.classList.add('off'); const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); map.classList.remove('off'); } }, { threshold: 0.45 }); o.observe(map); }
  return { tick };
}
