// An order for a team: every chosen piece has its own number, and the message writes itself.
// Until something is chosen, the button keeps the general message that stands in the page.
import { fill } from './hours.js';

export function order(form, { W, lang, chat }) {
  const q = (s) => form.querySelector(s), kinds = [...q('.picks').children], rows = [...q('.counts').children], by = q('[type=date]'), late = q('.late'), send = q('.btn');
  const plain = send.href, field = (r) => r.querySelector('input'), num = (r) => Math.max(1, Math.min(999, Math.round(+field(r).value) || 1));
  const today = new Date(Date.now() + 7200000).toISOString().slice(0, 10); by.min = today; // Beirut
  function write() {
    const v = by.value, past = !!v && v < today; by.parentElement.classList.toggle('set', !!v); late.hidden = !past; by.setAttribute('aria-invalid', past);
    const chosen = rows.filter((r) => !r.hidden).map((r) => fill(W.say.each, { n: num(r), k: lang === 'ar' ? r.dataset.k : r.dataset.k.toLowerCase() }));
    const d = v && !past ? new Date(v + 'T12:00').toLocaleDateString({ en: 'en-GB', ar: 'ar-LB-u-nu-latn', fr: 'fr-FR' }[lang], { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    if (!chosen.length && !d) { send.href = plain; return; }
    chat(send, fill(W.say.team, { k: chosen.join(lang === 'ar' ? '، ' : ', ') || '__', by: d ? fill(W.say.by, { d }) : '' }));
  }
  kinds.forEach((b, i) => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); rows[i].hidden = !on; write(); }));
  rows.forEach((r) => {
    const [less, more] = r.querySelectorAll('button'), f = field(r), step = (d) => { const v = +f.value || 0; f.value = Math.max(1, Math.min(999, d > 0 ? (v < 10 ? v + 1 : v + 5) : v <= 10 ? v - 1 : v - 5)); write(); };
    less.onclick = () => step(-1); more.onclick = () => step(1); f.oninput = write; f.onfocus = () => f.select(); f.onchange = () => { f.value = num(r); write(); };
  });
  by.addEventListener('input', write); form.addEventListener('submit', (e) => e.preventDefault()); write();
}
