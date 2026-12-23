// The shop's hours, read on the clock in Lebanon wherever the visitor is. No library, no network.
export const ZONE = 'Asia/Beirut';
export const WEEK = [[540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 1140], null]; // Monday first, in minutes; null = closed

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function read(date) {
  const p = Object.fromEntries(clock.formatToParts(date).map((x) => [x.type, x.value]));
  return { d: DAYS.indexOf(p.weekday), m: +p.hour * 60 + +p.minute, iso: `${p.year}-${p.month}-${p.day}` };
}

/** What is true right now: open or not, and when that changes. closed: extra closed days as '2026-12-25', confirmed by the shop. */
export function status(date = new Date(), closed = []) {
  const t = read(date);
  const hours = (i) => { // of the day i days from now
    const [y, m, d] = t.iso.split('-').map(Number), iso = new Date(Date.UTC(y, m - 1, d + i)).toISOString().slice(0, 10);
    return closed.includes(iso) ? null : WEEK[(t.d + i) % 7];
  };
  const today = hours(0), open = !!today && t.m >= today[0] && t.m < today[1];
  if (open) return { ...t, open, shuts: today[1], left: today[1] - t.m };
  if (today && t.m < today[0]) return { ...t, open, inDays: 0, day: t.d, opens: today[0] };
  for (let i = 1; i < 15; i++) if (hours(i)) return { ...t, open, inDays: i, day: (t.d + i) % 7, opens: hours(i)[0] };
  return { ...t, open };
}

export const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const time = (lang, m) => {
  const h = Math.floor(m / 60), r = String(m % 60).padStart(2, '0');
  return lang === 'fr' ? `${h} h${m % 60 ? ' ' + r : ''}` : `${String(h).padStart(2, '0')}:${r}`;
};

/** The same in words, for example [Open now, Closes at 19:00]. now and days come from the page, in its own language. */
export function words(s, lang, now, days) {
  if (s.open) return [now.open, s.left > 60 ? fill(now.until, { t: time(lang, s.shuts) }) : fill(now.soon[new Intl.PluralRules(lang).select(s.left)] ?? now.soon.other, { n: s.left })];
  if (s.opens === undefined) return [now.shut, ''];
  const d = lang === 'fr' ? days[s.day].toLowerCase() : days[s.day];
  return [now.shut, fill(s.inDays === 0 ? now.today : s.inDays === 1 ? now.tomorrow : now.on, { d, t: time(lang, s.opens) })];
}
