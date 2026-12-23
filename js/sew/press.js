// The seam around a button is sewn from the side where the pointer comes in. With a mouse the button also leans
// a few pixels toward it and springs back. Touch gets one quick seam. Keyboard focus gets the whole seam at once.
export function press({ still }) {
  const from = (b, e) => { const r = b.getBoundingClientRect(), x = e.clientX - r.left + 8, y = e.clientY - r.top + 8, far = Math.hypot(Math.max(x, r.width + 16 - x), Math.max(y, r.height + 16 - y)); for (const [k, v] of [['--x', x], ['--y', y], ['--r', far + 2]]) b.style.setProperty(k, v.toFixed(0) + 'px'); };
  const host = e => { const a = e.target.closest?.('.btn, .ways a'); return a && (a.matches('.btn') ? a : a.querySelector('.patch')); };
  document.addEventListener('pointerover', e => { const b = host(e); if (b && !b.contains(e.relatedTarget) && e.pointerType === 'mouse') from(b, e); });
  document.addEventListener('pointerout', e => { const b = host(e); if (b && !b.contains(e.relatedTarget) && e.pointerType === 'mouse') from(b, e); });
  document.addEventListener('pointerdown', e => { const b = host(e); if (!b || e.pointerType === 'mouse') return; from(b, e); b.classList.add('tap'); setTimeout(() => b.classList.remove('tap'), 650); });
  if (still || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const seen = new Set(), eye = new IntersectionObserver(l => l.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); document.querySelectorAll('.btn, .patch').forEach(b => eye.observe(b));
  let hot = null, queued = false, x = 0, y = 0;
  const rest = b => { b.classList.remove('near'); b.style.removeProperty('--dx'); b.style.removeProperty('--dy'); };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; if (queued) return; queued = true;
    requestAnimationFrame(() => {
      queued = false; let best = null, k = 0;
      for (const b of seen) { const r = b.getBoundingClientRect(), dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), d = Math.hypot(dx, dy); if (d < 30 && (!best || d < k)) { best = b; k = d; } }
      if (hot && hot !== best) rest(hot); hot = best; if (!best) return;
      const r = best.getBoundingClientRect(), pull = 1 - k / 30, lean = (v, h) => Math.max(-1, Math.min(1, v / h)) * 6 * pull;
      best.classList.add('near'); best.style.setProperty('--dx', lean(x - r.left - r.width / 2, r.width / 2 + 30).toFixed(1) + 'px'); best.style.setProperty('--dy', lean(y - r.top - r.height / 2, r.height / 2 + 30).toFixed(1) + 'px');
    });
  }, { passive: true });
  document.addEventListener('pointerleave', () => { if (hot) rest(hot); hot = null; });
}
