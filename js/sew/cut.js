// Trousers on the table: the tape says how much, the table shows it, the message asks for it.
import { fill } from './hours.js';

export function cut(form, { W, lang, still, chat }) {
  const tape = form.querySelector('#cm'), out = form.querySelector('#cmout'), send = form.querySelector('#cut-send'), canvas = document.getElementById('hem'); let table = null;
  const cms = () => String(+tape.value).replace('.', lang === 'fr' ? ',' : '.');
  function length(move) { out.textContent = `${cms()} ${W.cm}`; tape.setAttribute('aria-valuetext', out.textContent); chat(send, move && +tape.value ? fill(W.say.hem, { n: cms() }) : W.say.trousers); if (move) table?.set(+tape.value); } // our example length is never the customer's
  tape.addEventListener('input', () => length(true)); form.addEventListener('submit', (e) => e.preventDefault()); length();
  const when = (f, o) => { const w = new IntersectionObserver((l) => { if (l.some((e) => e.isIntersecting)) { w.disconnect(); f(); } }, o); w.observe(canvas); };
  when(async () => { const { hemTable } = await import('./hem.js'); table = hemTable(canvas, { still }); when(() => table.demo(+tape.value), { threshold: 0.5 }); }, { rootMargin: '350px 0px' });
  return { size: () => table?.size() };
}
