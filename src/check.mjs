// Checks the written files. Run: node src/build.mjs && node src/check.mjs. Prints a report; exits 1 if anything fails.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PATHS } from './content-pages.mjs';
import { HOME } from './content-home.mjs';
import { FACTS } from './content-ui.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SITE = FACTS.site, LANGS = ['en', 'ar', 'fr'];
const fails = [], ok = [], fail = (m) => fails.push(m);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8'), exists = (p) => fs.existsSync(path.join(ROOT, p));
const decode = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const visible = (html) => decode(html.slice(html.indexOf('<body')).replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

const pages = Object.entries(PATHS).flatMap(([key, by]) => LANGS.map((lang) => ({ key, lang, url: by[lang], by })));
for (const p of pages) { const f = path.join(p.url, 'index.html'); if (!exists(f)) { fail(`missing ${p.url}`); p.html = ''; } else p.html = read(f); p.text = visible(p.html); }
const nf = read('404.html'), sheet = read('llms.txt');

// 1. one H1, own title and description, canonical, hreflang, language links that keep the page
const titles = new Map(), descs = new Map();
for (const { url, lang, by, html } of pages) {
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail(`${url}: not exactly one h1`);
  const title = decode((html.match(/<title>([^<]*)/) || [])[1] || ''), desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  if (!title || !desc) fail(`${url}: title or description missing`);
  if (titles.has(title)) fail(`${url}: same title as ${titles.get(title)}`); titles.set(title, url);
  if (descs.has(desc)) fail(`${url}: same description as ${descs.get(desc)}`); descs.set(desc, url);
  if (desc.length < 70 || desc.length > 175) fail(`${url}: description has ${desc.length} characters`);
  if (!html.includes(`<link rel="canonical" href="${SITE + url}">`)) fail(`${url}: canonical`);
  if (!new RegExp(`<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"`).test(html)) fail(`${url}: language or direction`);
  for (const [h, l] of [...LANGS.map((x) => [x, x]), ['x-default', 'en']]) if (!html.includes(`<link rel="alternate" hreflang="${h}" href="${SITE + by[l]}">`)) fail(`${url}: hreflang ${h}`);
  for (const l of LANGS.filter((x) => x !== lang)) if (!html.includes(`href="${by[l]}" hreflang="${l}"`)) fail(`${url}: no language link to ${by[l]}`);
}
ok.push(`${pages.length} pages: one H1, own title and description, canonical, hreflang (en, ar, fr, x-default), language links that keep the page`);

// 2. every internal file, page and anchor exists
let links = 0;
for (const { url, html } of [...pages, { url: '/404.html', html: nf }]) {
  for (const [, target] of html.matchAll(/(?:href|src|data-poster)="(\/[^"]*)"/g)) {
    links++; const [file, hash] = target.split('?')[0].split('#'), f = file.endsWith('/') ? path.join(file, 'index.html') : file;
    if (!exists(f)) fail(`${url}: ${target} does not exist`); else if (hash && !read(f).includes(`id="${hash}"`)) fail(`${url}: no #${hash} on ${file}`);
  }
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) if (!html.includes(`id="${id}"`)) fail(`${url}: no #${id}`);
  const ids = [...html.replace(/<noscript>[\s\S]*?<\/noscript>/g, '').matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); for (const i of new Set(ids)) if (ids.filter((x) => x === i).length > 1) fail(`${url}: id ${i} used twice`);
}
for (const f of fs.readdirSync(path.join(ROOT, 'js/sew'))) for (const [, t] of read('js/sew/' + f).matchAll(/['"`](\.\/[\w-]+\.js|\/assets\/[^'"`$]+\.\w+)['"`]/g)) if (!exists(t.startsWith('./') ? 'js/sew/' + t.slice(2) : t)) fail(`js/sew/${f}: ${t} does not exist`);
const PIECES = { cap: ['front'], polo: ['left', 'right', 'sleeve', 'sleeveR', 'back'], hoodie: ['chest', 'left', 'right', 'sleeve', 'sleeveR', 'back'], towel: ['front'], apron: ['chest'] };
for (const { url, html } of pages) for (const [, v] of html.matchAll(/data-show="([^"]*)"/g)) { const [p, k, w] = v.split(','); if (!PIECES[p]?.includes(w) || !['text', 'picture'].includes(k) || !html.includes('id="tool"')) fail(`${url}: the link "${v}" shows nothing in the shop window`); }
ok.push(`${links} internal links, pictures, films, letters and scripts exist; anchors too; no id twice on a page`);

// 2b. an iPhone adds padding to the width of a date field: the field itself must have none
const tools = read('css/tools.css'); if (!/#by \{[^}]*padding: 0;/.test(tools) || !pages.filter((p) => p.html.includes('type="date"')).every((p) => /<div class="date"[^>]*><input id="by"/.test(p.html))) fail('css/tools.css: the date field needs its box (.date) and no padding of its own');

// 3. copy rules
const banned = [/not just [^.]*it'?s/i, /\bpassion/i, /\bcrafted\b/i, /\belevat/i, /\bjourney\b/i, /bespoke experience/i, /\bseamless/i, /we pride ourselves/i, /saved design/i, /last batch/i, /motif enregistré/i, /série précédente/i, /التصميم المحفوظ/, /الدفعة السابقة/, /our story/i, /heritage/i, /scrubs/i, /concept study/i, /Étude de concept/i, /دراسة تصميم/];
const addresses = LANGS.map((l) => HOME[l].visit.address);
for (const { url, text, html } of pages) {
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  let t = `${text} ${desc}`; for (const a of [...addresses, 'Blat, Jbeil (Byblos) District', 'caza de Jbeil (Byblos)']) t = t.split(a).join('');
  if (/Jbeil/i.test(t)) fail(`${url}: "Jbeil" outside the address line`);
  for (const b of banned) if (b.test(t)) fail(`${url}: ${b}`);
  if (/[!！]/.test(t)) fail(`${url}: exclamation mark`);
  if (!/Blat|بلاط/.test(text)) fail(`${url}: Blat not visible`);
}
ok.push('Copy: "Jbeil" only in the address line, no banned phrases, no exclamation marks, Blat visible on every page');

// 4. facts, one identity, and the data for search engines
for (const { url, lang, html, text, key } of pages) {
  const v = HOME[lang].visit;
  for (const s of [FACTS.phoneDisplay, FACTS.email, v.address, ...FACTS.social.map((x) => x.url)]) if (!decode(html).includes(s)) fail(`${url}: "${s}" missing`);
  if (['home', 'visit', 'about', 'uniforms'].includes(key)) for (const s of [v.near, v.pay]) if (!text.includes(s)) fail(`${url}: "${s}" missing`);
  let g; try { g = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph']; } catch { fail(`${url}: structured data does not parse`); continue; }
  const b = g[0], h = b.openingHoursSpecification[0];
  if (JSON.stringify(b['@type']) !== '["LocalBusiness","ProfessionalService"]' || b['@id'] !== SITE + '/#business' || b.name !== FACTS.name || b.telephone !== FACTS.phoneE164 || b.email !== FACTS.email || b.paymentAccepted !== 'Cash, Whish Money') fail(`${url}: business data`);
  if (h.opens !== '09:00' || h.closes !== '19:00' || h.dayOfWeek.length !== 6 || h.dayOfWeek.includes('Sunday')) fail(`${url}: hours in the data`);
  if ((b.specialOpeningHoursSpecification ?? []).length !== FACTS.closed.length) fail(`${url}: closed days in the data`);
  if (b.makesOffer.length !== 4 || JSON.stringify(b.sameAs) !== JSON.stringify(FACTS.social.map((x) => x.url))) fail(`${url}: services or social links in the data`);
  for (const i of b.image) if (!exists(i.replace(SITE, ''))) fail(`${url}: picture ${i} in the data does not exist`);
  if (/aggregateRating|"review"|"price"|priceRange|"rating"/i.test(JSON.stringify(g))) fail(`${url}: rating, review or price in the data`);
  for (const q of (g.find((n) => n['@type'] === 'FAQPage')?.mainEntity ?? [])) if (!text.includes(q.name.replace(/\s+/g, ' ')) || !text.includes(q.acceptedAnswer.text.replace(/\s+/g, ' '))) fail(`${url}: question in the data but not on the page: ${q.name}`);
  for (const [a] of html.matchAll(/<a [^>]*href="https:\/\/www\.(?:instagram|facebook|tiktok)\.com[^>]*>/g)) if (!/target="_blank" rel="noopener"/.test(a)) fail(`${url}: social link without new tab`);
}
ok.push('Facts: same name, address, phone, email, hours, services and social links on all pages and in their data; no ratings, reviews or prices; questions in the data stand on the page');

// 5. WhatsApp: one number, and no link opens an empty chat
let chats = 0;
for (const { url, html } of pages) for (const [, a] of html.matchAll(/href="(https:\/\/wa\.me\/[^"]*)"/g)) { chats++; if (!new RegExp(`^https://wa\\.me/${FACTS.wa}\\?text=[^&]{10,}`).test(decode(a))) fail(`${url}: WhatsApp link without a first line: ${a}`); }
const shop = FACTS.phoneE164.replace(/\D/g, '');
for (const { url, html } of [...pages, { url: '404', html: nf }, { url: 'llms.txt', html: sheet }]) for (const [n] of html.matchAll(/(?:\+|tel:|wa\.me\/)\s?961[\d\s-]{6,}\d/g)) if (n.replace(/\D/g, '') !== shop) fail(`${url}: a number that is not the shop's`);
ok.push(`${chats} WhatsApp links: all to ${FACTS.phoneDisplay}, all with the first line written; no other phone number anywhere`);

// 6. what the security rules allow: no script inside the page, no address on another host for scripts, styles, letters, pictures or films
for (const { url, html } of [...pages, { url: '/404.html', html: nf }]) {
  for (const [tag, body] of [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].map((m) => [m[1], m[2]])) if (!/type="application\/(ld\+)?json"/.test(tag) && (!/ src="\/js\//.test(tag) || body.trim())) fail(`${url}: script the security rules would block`);
  if (/ on[a-z]+="/.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) fail(`${url}: inline event handler`);
  if (/ (?:src|data-poster)="https?:/.test(html) || /<link[^>]+(?:stylesheet|preload)[^>]+href="https?:/.test(html)) fail(`${url}: file from another host`);
}
const csp = read('_headers'); if (!/script-src 'self';/.test(csp) || !/font-src 'self'/.test(csp) || !/img-src 'self' data:;/.test(csp)) fail('_headers: security rules changed');
ok.push('Security rules unchanged; nothing on the pages that they would block');

// 7. sitemap and redirects
const locs = [...read('sitemap.xml').matchAll(/<loc>([^<]+)/g)].map((m) => m[1]);
if (locs.length !== pages.length || pages.some((p) => !locs.includes(SITE + p.url))) fail('sitemap does not list exactly the pages');
const rules = read('_redirects').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/)), at = (from) => rules.findIndex((r) => r[0] === from), BLOCK = ['/CLAUDE.md', '/docs/*', '/src/*'];
BLOCK.forEach((p, i) => { if (rules[i]?.join(' ') !== `${p} /404.html 404!`) fail(`_redirects: ${p} not blocked at the top`); });
for (const pre of ['', '/ar', '/fr']) rules.forEach((r, i) => { if (r[0].startsWith(`${pre}/journal/`) && r[0] !== `${pre}/journal/*` && i > at(`${pre}/journal/*`)) fail(`_redirects: ${r[0]} stands below the catch-all`); });
const moves = rules.filter((r) => !BLOCK.includes(r[0])); for (const [from, to, code] of moves) if (code !== '301!' || !pages.some((p) => p.url === to.split('#')[0])) fail(`_redirects: ${from} ${to} ${code}`);
if (moves.length < 45) fail(`_redirects: only ${moves.length} moves left`); // 45 on 23 Dec 2026; an old address is never dropped
ok.push(`sitemap.xml lists the ${locs.length} pages; _redirects: ${moves.length} moves, all to live pages`);

// 8. the approved Home words (docs/decisions/home-copy.md) are the words in the content file and on the page
const flat = (o, at = '') => (typeof o === 'string' ? [[at, o]] : Object.entries(o).flatMap(([k, v]) => flat(v, at ? `${at}.${k}` : k)));
const doc = new Map(read('docs/decisions/home-copy.md').split(/\r?\n/).filter((l) => l.startsWith('| `')).map((l) => l.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim().replace(/\\\|/g, '|'))).map(([k, ...v]) => [k.replace(/`/g, ''), v]));
let words = 0;
LANGS.forEach((l, i) => { for (const [k, v] of flat(HOME[l])) { words++; if (doc.get(k)?.[i] !== v.trim()) fail(`home-copy.md, ${k}, ${l}: "${doc.get(k)?.[i]}" is not "${v}"`); } });
for (const { key, lang, text } of pages) if (key === 'home') { const h = HOME[lang]; for (const s of [h.h1, ...h.services.list.flatMap((x) => [x.name, x.text, x.link[1]]), ...h.logo.steps.flat(), h.team.title, h.team.text, h.work.title, h.tool.title, h.tool.note, h.tailoring.title, h.tailoring.text, ...h.tailoring.jobs, h.visit.title, h.contact.title, ...h.faq.flat(), h.slogan]) if (!text.includes(s.replace(/\s+/g, ' '))) fail(`Home ${lang}: "${s}" not on the page`); }
ok.push(`Home: ${words} texts in three languages are word for word the approved ones`);

// 9. contrast of the colour pairs in use
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const [WALL, TEE, NAVY, COTTON, WHITE, SHIRT, TAPE] = ['#6f1c24', '#1a1516', '#1f305d', '#e6e3dc', '#ffffff', '#f3f1ec', '#f2c230'];
const pairs = [['white on red cloth', WHITE, WALL], ['white on black', WHITE, TEE], ['white on navy', WHITE, NAVY], ['navy on white (chosen piece)', NAVY, WHITE], ['black on white', TEE, WHITE], ['black on cotton', TEE, COTTON], ['black on the shirt', TEE, SHIRT], ['black on the tape measure', '#221c1d', TAPE], ['service names in waiting, large, on cotton', '#696361', COTTON], ['red name on the map, large', WALL, COTTON], ['sea name, large', COTTON, NAVY]];
ok.push('Contrast: ' + pairs.map(([n, a, b]) => { const r = ratio(a, b); if (r < 4.5) fail(`contrast ${n} = ${r.toFixed(2)}`); return `${n} ${r.toFixed(1)}`; }).join(', '));

// 10. each page carries only its own styles and scripts
for (const { url, key, html } of pages) {
  const css = html.match(/<style>([\s\S]*?)<\/style>/)[1], home = key === 'home';
  if (css.includes('.hero{') !== home || html.includes('/js/sew/home.js') !== home || html.includes('/js/sew/page.js') === home || /rel="stylesheet"/.test(html)) fail(`${url}: wrong styles or scripts`);
  if (html.includes('id="days"') !== css.includes('.days{')) fail(`${url}: visit scene and its styles do not go together`);
}
ok.push('Styles stand in the page, Home and the other pages load only their own');

console.log('PASS\n- ' + ok.join('\n- '));
if (fails.length) { console.log(`\nFAIL (${fails.length})\n- ` + fails.join('\n- ')); process.exit(1); }
console.log('\nAll checks passed.');
