// Pieces used by more than one page: small helpers, drawn buttons and icons, the visit scene, the questions.
import { FACTS } from './content-ui.mjs';
import { HOME } from './content-home.mjs';
import { ICONS } from './icons.mjs';
import { ROUTE } from './map-route.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');

/** A WhatsApp link that already holds the first line of the message. say: a key of HOME[lang].say, or a sentence. */
export const waHref = (text) => `https://wa.me/${FACTS.wa}?text=${encodeURIComponent(text)}`;
export const wa = (lang, key, text) => `href="${esc(waHref(text ?? HOME[lang].say[key]))}"`;
export const outside = 'target="_blank" rel="noopener"';
export const ltr = (s) => `<span class="ltr" dir="ltr">${esc(s)}</span>`;

/** 540 → 09:00, in French 9 h */
export const clock = (lang, m) => {
  const h = Math.floor(m / 60), r = m % 60;
  return lang === 'fr' ? `${h} h${r ? ' ' + String(r).padStart(2, '0') : ''}` : `${String(h).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
};

const icon = (id, name) => `<symbol id="${id}" viewBox="0 0 256 256">${ICONS[name]}</symbol>`;
const CONTACT_ICONS = [['i-wa', 'whatsapp-logo'], ['i-ph', 'phone'], ['i-em', 'envelope-simple'], ['i-ig', 'instagram-logo'], ['i-fb', 'facebook-logo'], ['i-tt', 'tiktok-logo']];

/** Drawings used by reference: a pearl button with parallel stitches (open day), an empty buttonhole (closed day), contact icons. */
export const drawings = (contact) => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${contact ? CONTACT_ICONS.map(([a, b]) => icon(a, b)).join('') : ''}
<radialGradient id="pearl" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fffdf8"/><stop offset=".6" stop-color="#ece5d6"/><stop offset="1" stop-color="#c3b9a5"/></radialGradient>
<linearGradient id="steel" x1="0" x2="1"><stop offset="0" stop-color="#5d6268"/><stop offset=".42" stop-color="#eef1f3"/><stop offset="1" stop-color="#565b61"/></linearGradient>
<symbol id="sb" viewBox="0 0 48 48"><ellipse cx="25" cy="27.5" rx="20" ry="19" fill="#000" opacity=".2"/><circle cx="24" cy="24" r="19.5" fill="url(#pearl)" stroke="#a89f8d" stroke-width=".9"/><circle cx="24" cy="24" r="13.6" fill="none" stroke="#000" stroke-opacity=".13" stroke-width="2.4"/><g fill="#4b4240"><circle cx="19.4" cy="19.4" r="2.3"/><circle cx="28.6" cy="19.4" r="2.3"/><circle cx="19.4" cy="28.6" r="2.3"/><circle cx="28.6" cy="28.6" r="2.3"/></g><path d="M19.4 19.4V28.6M28.6 19.4V28.6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></symbol>
<symbol id="sh" viewBox="0 0 48 48"><path d="M8 24H40" stroke="#8f8778" stroke-width="11"/><path d="M8.5 24H39.5" stroke="#fbf9f4" stroke-width="10" stroke-dasharray="1.5 .9"/><path d="M6.4 18v12M41.6 18v12" stroke="#fbf9f4" stroke-width="3.2"/><path d="M11 24H37" stroke="#3c3431" stroke-width="2.6" stroke-linecap="round"/></symbol></defs></svg>`;

const ticks = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6, r = i % 3 ? 91 : 89, p = (k) => `${(100 + k * Math.sin(a)).toFixed(1)} ${(100 - k * Math.cos(a)).toFixed(1)}`;
  return `M${p(80)}L${p(r)}`;
}).join('');

/** The clock and the shirt whose buttons are the days. The scripts add what is true right now. */
export function shirt(lang) {
  const v = HOME[lang].visit, { days, now } = HOME[lang], range = fill(now.range, { a: clock(lang, 540), b: clock(lang, 1140) });
  const day = (name, open) => `<li${open ? '' : ' class="shut"'}><b>${esc(name)}</b><svg aria-hidden="true"><use href="#${open ? 'sb' : 'sh'}"/></svg><span>${esc(open ? range : now.closed)}</span></li>`;
  return `<div class="shirt">
<div><h2>${esc(v.title)}</h2>
<div class="now"><svg class="clock" id="clock" viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="104" cy="110" rx="95" ry="92" fill="#000" opacity=".16"/><circle cx="100" cy="100" r="96" fill="url(#pearl)" stroke="#a89f8d" stroke-width="2"/><circle cx="100" cy="100" r="70" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="7"/><path d="${ticks}" stroke="#6b615c" stroke-width="4" stroke-linecap="round"/><g fill="#3c3431"><circle cx="77" cy="77" r="9.5"/><circle cx="123" cy="77" r="9.5"/><circle cx="77" cy="123" r="9.5"/><circle cx="123" cy="123" r="9.5"/></g><path d="M77 78V123M123 78V123" stroke="#7d1822" stroke-width="10" stroke-linecap="round"/><path d="M76 77V122M122 77V122" stroke="#c43a46" stroke-width="5" stroke-linecap="round"/>
<g class="hand" id="hh"><path d="M95.5 122L93.6 112L96.2 64L100 44L103.8 64L106.4 112L104.5 122Z" fill="url(#steel)" stroke="#33373b" stroke-width=".8"/><path d="M100 109V116" stroke="#26292c" stroke-width="3" stroke-linecap="round"/></g>
<g class="hand" id="mh"><path d="M97 130L95.6 119L97.6 38L100 15L102.4 38L104.4 119L103 130Z" fill="url(#steel)" stroke="#33373b" stroke-width=".8"/><path d="M100 116V125" stroke="#26292c" stroke-width="2.4" stroke-linecap="round"/></g><circle cx="100" cy="100" r="5" fill="#33373b"/></svg>
<p id="now"><b>${esc(v.open)}</b><span>${esc(v.hours)}</span></p></div></div>
<div class="front"><svg class="collar" viewBox="0 0 330 116" aria-hidden="true"><defs><pattern id="wv" width="48" height="48" patternUnits="userSpaceOnUse"><image href="/assets/sewn/shirt.webp" width="48" height="48"/></pattern></defs><path d="M98 6C124 22 206 22 232 6C222 34 196 54 165 58C134 54 108 34 98 6Z" fill="#d9d3c6"/><path d="M98 6C124 22 206 22 232 6" fill="none" stroke="#b9b1a2" stroke-width="1.4"/><g id="leaf"><path d="M96 3C78 24 60 56 50 92L128 113C140 92 153 74 165 58C138 48 114 30 96 3Z" fill="url(#wv)" stroke="#c9c1b2" stroke-width="1.2"/><path d="M95 14C80 34 66 60 58 87L124 105C134 88 144 74 154 62" fill="none" stroke="#a79e8d" stroke-width="1.6" stroke-dasharray="6 4"/></g><use href="#leaf" transform="matrix(-1 0 0 1 330 0)"/></svg><ol class="days" id="days">${days.map((d, i) => day(d, i < 6)).join('')}</ol></div>
</div>`;
}

const sewnMap = (v) => `<div class="map" id="map"><img src="/assets/sewn/map.svg" alt="" width="1000" height="897" loading="lazy">
<svg viewBox="0 0 1000 897" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(v.mapAlt)}"><defs><path id="way" d="${ROUTE}"/></defs><mask id="sewn" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="897"><path d="${ROUTE}" pathLength="1" fill="none" stroke="#fff" stroke-width="26"/></mask>
<g class="way" fill="none" stroke-linejoin="round"><use href="#way" stroke="#000" stroke-opacity=".28" stroke-width="13" transform="translate(3 4)"/><use href="#way" stroke="#6f1c24" stroke-width="13"/><use href="#way" stroke="#c23440" stroke-width="11.5" stroke-dasharray="2.1 1.1"/><use href="#way" stroke="#ef8089" stroke-opacity=".55" stroke-width="4" stroke-dasharray="1.3 1.9"/></g>
<circle cx="278" cy="180" r="11" fill="#fbf9f4" stroke="#6f1c24" stroke-width="4"/>
<g class="big"><g class="pin1"><ellipse cx="741" cy="661" rx="17" ry="4" fill="#000" opacity=".25" transform="rotate(-14 741 661)"/><path d="M729 659L751 592" stroke="#4b5056" stroke-width="3.4" stroke-linecap="round"/><path d="M729.5 657L751 592" stroke="#eef1f3" stroke-width="1.3" stroke-linecap="round"/><circle cx="753" cy="586" r="15" fill="#a3202c"/><ellipse cx="748" cy="580" rx="5" ry="3.6" fill="#fff" opacity=".75" transform="rotate(-35 748 580)"/></g></g>
<text class="on town" x="298" y="146" fill="#1a1516">${esc(v.town)}</text><text class="on me" fill="#6f1c24">${esc(v.shop)}</text><text class="sea" x="150" y="500" text-anchor="middle" fill="#e6e3dc">${esc(v.sea)}</text></svg>
<small><a href="https://www.openstreetmap.org/copyright">${esc(v.credit)}</a></small></div>`;

/** Hours on the left, the way to the shop on the right. */
export function visitScene(lang) {
  const v = HOME[lang].visit;
  return `<section class="visit light" id="visit">
${shirt(lang)}
<div class="where">
${sewnMap(v)}
<div class="addr"><b>${esc(v.near)}</b><p id="address">${esc(v.address)}</p><p>${esc(v.pay)}</p>
<div class="row"><a class="btn" href="${esc(FACTS.directions)}">${esc(v.go)}</a><button class="btn line" type="button" id="copy">${esc(v.copy)}</button><a class="seam go2" href="${esc(FACTS.mapPlace)}" ${outside}>${esc(v.google)}</a></div><span id="said" class="vh" role="status"></span></div>
</div>
</section>`;
}

const way = (href, icon, name, text, extra = '') => `<li><a href="${esc(href)}"${extra}><i class="patch"><svg aria-hidden="true"><use href="#${icon}"/></svg></i><span><b>${esc(name)}</b><small dir="ltr">${esc(text)}</small></span></a></li>`;

/** All six ways to reach the shop, icons sewn on cloth patches. */
export function contactScene(lang) {
  const { contact: c, say } = HOME[lang], [insta, face, tik] = FACTS.social, blank = ` ${outside}`;
  return `<section class="talk" id="contact">
<img src="/assets/work/storefront-sign.webp" alt="${esc(c.signAlt)}" width="1200" height="1200" loading="lazy">
<div class="w"><h2>${esc(c.title)}</h2><ul class="ways">${way(waHref(say.hello), 'i-wa', 'WhatsApp', FACTS.phoneDisplay)}${way('tel:' + FACTS.phoneE164, 'i-ph', c.phone, FACTS.phoneDisplay)}${way('mailto:' + FACTS.email, 'i-em', c.email, FACTS.email)}${way(insta.url, 'i-ig', insta.name, '@younestailor', blank)}${way(face.url, 'i-fb', face.name, 'Younes Tailor', blank)}${way(tik.url, 'i-tt', tik.name, '@younes.tailor', blank)}</ul></div>
</section>`;
}

/** Questions with their answers open: nothing to unfold, easy to scan, easy to read out. */
export const questions = (title, items, ground = 'cotton') =>
  `<section class="ask ${ground} light w pad" id="questions"><h2>${esc(title)}</h2><div class="q">${items.map(([q, a]) => `<div><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}</div></section>`;

const option = (v, label, on, extra = '') => `<button type="button" data-v="${esc(v)}" aria-pressed="${on}"${extra}>${label}</button>`;
const PLACED = { cap: ['front'], polo: ['left', 'right', 'sleeve', 'sleeveR', 'back'], hoodie: ['chest', 'left', 'right', 'sleeve', 'sleeveR', 'back'], towel: ['front'], apron: ['chest'] };

/** The shop window: a piece to turn around, a word or a picture to sew on it. piece, kind: what stands there first. */
export function toolScene(lang, { piece = 'cap', kind = 'text', level = 2 } = {}) {
  const Z = HOME[lang].tool, swatch = (list, on) => list.map(([c, name], i) => option(i, '', i === on, ` data-c="${c}" style="background:${c}" aria-label="${esc(name)}" title="${esc(name)}"`)).join('');
  const row = (key, label, inner, cls = 'picks', extra = '') => `<div class="row-${key}" data-row="${key}"${extra}><span class="lab" id="l-${key}">${esc(label)}</span><div class="${cls}" data-group="${key}" role="group" aria-labelledby="l-${key}">${inner}</div></div>`;
  return `<section class="tool" id="tool" data-piece="${piece}" data-kind="${kind}">
<div class="a"><h${level}>${esc(Z.title)}</h${level}><div class="tabs" data-group="piece" role="group" aria-label="${esc(Z.piece)}">${Z.pieces.map(([k, t, say]) => option(k, esc(t), k === piece, ` data-say="${esc(say)}"`)).join('')}</div></div>
<div class="glass"><img class="poster" src="/assets/pieces/${piece}.webp" alt="" width="1000" height="900" loading="lazy" decoding="async"><canvas id="win" role="img" aria-label="${esc(Z.pieces.find((x) => x[0] === piece)[1])}"></canvas><p class="only">${esc(Z.preview)}</p><p class="wait" role="status" hidden>${esc(Z.wait)}</p>
<div class="turns"><button class="btn turn" type="button">${esc(Z.turn)}</button><button class="btn far" type="button">${esc(Z.near)}</button></div></div>
<form class="try">
<div class="tabs" data-group="kind" role="group" aria-label="${esc(Z.kind)}">${Z.kinds.map(([k, t]) => option(k, esc(t), k === kind)).join('')}</div>
<div data-for="text"${kind === 'text' ? '' : ' hidden'}><label for="name">${esc(Z.type)}</label><input id="name" name="text" maxlength="60" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="${esc(Z.sample)}" dir="auto">
${row('look', Z.look, [0, 1].map((ar) => (ar ? Z.looksAr : Z.looks).map((t, i) => option(i, `<b aria-hidden="true">${ar ? 'أبجد' : 'Aa'}</b><span>${esc(t)}</span>`, i === 0 && ar === (lang === 'ar' ? 1 : 0), ` data-ar="${ar}" data-name="${esc(t)}"${ar === (lang === 'ar' ? 1 : 0) ? '' : ' hidden'}`)).join('')).join(''), 'looks')}</div>
<div data-for="picture"${kind === 'picture' ? '' : ' hidden'}><label class="btn choose"><span>${esc(Z.choose)}</span><input type="file" accept="image/png,image/jpeg,image/webp"></label><button class="seam sample" type="button">${esc(Z.try)}</button><p class="note pic-note" aria-live="polite">${esc(Z.pick)}</p></div>
${row('place', Z.place, Object.entries(Z.places).map(([k, t]) => option(k, esc(t), k === (PLACED[piece].includes('chest') ? 'chest' : PLACED[piece][0]), PLACED[piece].includes(k) ? '' : ' hidden')).join(''), 'picks', PLACED[piece].length > 1 ? '' : ' hidden')}
${row('size', Z.size, Z.sizes.map(([k, t]) => option(k, esc(t), k === 'm')).join('') + '<output class="measure"></output>')}
<p class="note fit" role="status" hidden>${esc(Z.tight)}</p>
<div class="dyes">${row('cloth', Z.cloth, swatch(Z.cloths, { cap: 1, polo: 0, hoodie: 3, towel: 4, apron: 3 }[piece]), 'sw')}${row('thread', Z.thread, swatch(Z.threads, piece === 'towel' ? 3 : piece === 'hoodie' ? 1 : 0), 'sw', kind === 'text' ? '' : ' hidden')}</div>
<div class="ask-for"><a class="btn send" id="send" ${wa(lang, 'embroidery')}>${esc(Z.send)}</a><button class="keep seam" type="button">${esc(Z.keep)}</button></div>
<p class="note">${esc(Z.note)}</p>
</form>
</section>`;
}
/** What js/sew/tool.js needs to know. */
export const toolWords = (lang) => { const { sample, stand, about, preview, places, colours, other, wrong, far, near, alt, altPicture, say } = HOME[lang].tool; return { sample, stand, about, preview, places, colours, other, wrong, far, near, alt, altPicture, say }; };

/** The order for a team. */
export function orderForm(lang) {
  const T = HOME[lang].team;
  return `<form id="order">
<fieldset><legend>${esc(T.pieces)}</legend><div class="picks" id="kinds">${T.kinds.map(([k, t]) => option(k, esc(t), false)).join('')}</div></fieldset>
<div class="counts" role="group" aria-label="${esc(T.many)}">${T.kinds.map(([k, t]) => `<div hidden data-k="${esc(t)}"><label for="n-${k}">${esc(t)}</label><div class="step"><button type="button" aria-label="${esc(`${t}: ${T.fewer}`)}">−</button><input id="n-${k}" type="number" inputmode="numeric" min="1" max="999" value="1"><button type="button" aria-label="${esc(`${t}: ${T.more}`)}">+</button></div></div>`).join('')}</div>
<div><label for="by">${esc(T.by)}</label><div class="date" data-empty="${esc(T.date)}"><input id="by" type="date" aria-describedby="late"></div><p class="late" id="late" role="alert" hidden>${esc(T.past)}</p></div>
<a class="btn" id="team-send" ${wa(lang, 'uniforms')}>${esc(T.send)}</a>
<p class="note">${esc(T.note)}</p>
<p class="again"><a class="seam" ${wa(lang, 'again')}>${esc(T.again)}</a></p>
</form>`;
}
/** The order as its own section, for the Uniforms page. */
export const orderScene = (lang) => `<section class="team" id="team"><div class="w g"><div><h2>${esc(HOME[lang].team.title)}</h2><p>${esc(HOME[lang].team.text)}</p></div>
${orderForm(lang)}</div></section>`;

/** Trousers on the table and a tape measure. */
export function hemScene(lang, head) {
  const h = HOME[lang], A = h.tailoring;
  return `<div class="w g">
<div class="a">${head}</div>
<div class="hem"><canvas id="hem" aria-hidden="true"></canvas></div>
<form class="cut" id="cut"><label for="cm">${esc(A.label)}</label><output id="cmout" for="cm">4 ${esc(A.cm)}</output><div class="tape"><ol aria-hidden="true">${Array.from({ length: 13 }, (_, i) => `<li>${i}</li>`).join('')}</ol><input type="range" id="cm" min="0" max="12" step="0.5" value="4"></div><a class="btn" id="cut-send" ${wa(lang, 'trousers')}>${esc(A.send)}</a><p class="note">${esc(A.note)}</p></form>
</div>`;
}
