// Younes Tailor: writes the 24 pages (8 pages, 3 languages), 404.html, sitemap.xml and llms.txt.
// Run: node src/build.mjs, then node src/check.mjs. The written files are committed; Netlify serves them as they are.
//
// Words:  content-home.mjs (Home, visit scene, WhatsApp messages), content-pages.mjs + content-launch2.mjs (other pages), content-ui.mjs (facts, form).
// Looks:  css/fonts.css + css/site.css on every page, css/home.css on Home, css/visit.css where the visit scene stands. All placed in the page itself.
// Moves:  js/sew/home.js on Home, js/sew/page.js on the other pages.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FACTS, UI } from './content-ui.mjs';
import { PATHS, PARENT, ALT, PAGES } from './content-pages.mjs';
import { HOME } from './content-home.mjs';
import { SIZES } from './content-launch2.mjs';
import { esc, ltr, wa, waHref, drawings, visitScene, contactScene, questions, toolScene, toolWords, orderScene, hemScene } from './parts.mjs';
import { renderHome, homeWords, HOME_NOSCRIPT } from './home.mjs';
import { factSheet } from './llms.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['en', 'ar', 'fr'], SITE = FACTS.site, LASTMOD = '2026-12-23';
const SERVICE_KEYS = ['uniforms', 'embroidery', 'alterations', 'repairs'];
const url = (key, lang) => PATHS[key][lang], abs = (key, lang) => SITE + url(key, lang);
const SEWN = '/assets/sewn/', WORK = '/assets/work/', MEDIA = '/assets/media/';

/** The WhatsApp message each page starts with. */
const SAY = { uniforms: 'uniforms', embroidery: 'embroidery', alterations: 'tailoring', repairs: 'tailoring' };
const say = (key) => SAY[key] ?? 'hello';

// ── pictures and films ─────────────────────────────────────────────────────
const PHOTO = {
  overlock: ['machine-overlock', 1050, 1400], lockstitch: ['machine-lockstitch', 1048, 1400],
  sign: ['storefront-sign', 1200, 1200], denim: ['alterations-denim', 1400, 788],
};
const alt = (key, lang) => ({ sign: HOME[lang].contact.signAlt, denim: HOME[lang].tailoring.photoAlt })[key] ?? ALT[key][lang];
const photo = (key, lang, { eager = false, cls = '' } = {}) => {
  const [f, w, h] = PHOTO[key];
  return `<img${cls ? ` class="${cls}"` : ''} src="${WORK}${f}.webp" alt="${esc(alt(key, lang))}" width="${w}" height="${h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};
/** A film: n is a number for assets/media/machine-0n, or 'letters' for the coloured letters under the needle. */
function film(n, lang) {
  const u = UI[lang].video, own = n === 'letters', src = own ? `${WORK}letters` : `${MEDIA}machine-0${n}`;
  const [w, h] = own ? [576, 720] : [720, 1280], label = own ? HOME[lang].work.filmAlt : ALT.machine[lang];
  return `<figure class="reel"><video src="${src}.mp4" data-poster="${src}${own ? '' : '-poster'}.webp" muted loop playsinline controls preload="none" width="${w}" height="${h}" aria-label="${esc(label)}"></video><button type="button" data-play="${esc(u.play)}" data-pause="${esc(u.pause)}" hidden>${esc(u.pause)}</button><figcaption>${esc(own ? HOME[lang].work.film : u.caption)}</figcaption></figure>`;
}

// ── top, bottom and phone bar ──────────────────────────────────────────────
const langLinks = (key, lang) => LANGS.filter((l) => l !== lang).map((l) => `<a href="${url(key, l)}" hreflang="${l}" lang="${l}">${esc(UI[l].langName)}</a>`).join('');
const NAV = (lang) => [...HOME[lang].services.list.map((x) => [x.pages[0][0], x.name]), ['visit', HOME[lang].visit.nav]];

function header(key, lang) {
  const u = UI[lang], h = HOME[lang], here = (k) => (k === key || (k === 'alterations' && key === 'repairs') ? ' aria-current="page"' : '');
  const link = (k, t) => `<a href="${url(k, lang)}"${here(k)}>${esc(t)}</a>`;
  const sheet = [['home', u.home], ...NAV(lang).slice(0, 2), ['alterations', u.services.alterations], ['repairs', u.services.repairs], ['about', u.nav.about], ['visit', h.visit.nav]];
  return `<a class="skip-link" href="#main">${esc(u.skip)}</a>
<header class="stick w"><a class="logo" href="${url('home', lang)}"><img src="${SEWN}logo-white.svg" alt="Younes Tailor, ${esc(u.home)}" width="115" height="38"></a><nav aria-label="${esc(h.main)}">${NAV(lang).map(([k, t]) => link(k, t)).join('')}</nav><div class="lang">${langLinks(key, lang)}</div><a class="btn" ${wa(lang, say(key))}>${esc(h.whatsapp)}</a>
<details class="menu" data-menu><summary><span>${esc(u.menu)}</span><span>${esc(u.close)}</span></summary><div class="sheet"><nav aria-label="${esc(u.menu)}"><ul>${sheet.map(([k, t]) => `<li>${link(k, t).replace(k === 'alterations' && key === 'repairs' ? ' aria-current="page"' : '\u0000', '')}</li>`).join('')}</ul></nav><div class="lang">${langLinks(key, lang)}</div></div></details>
</header>`;
}

const bar = (key, lang) => `<nav class="bar" aria-label="${esc(HOME[lang].contactBar)}"><a ${wa(lang, say(key))}>${esc(UI[lang].sticky.wa)}</a><a href="tel:${FACTS.phoneE164}">${esc(HOME[lang].call)}</a><a href="${esc(FACTS.directions)}">${esc(HOME[lang].directions)}</a></nav>`;

function footer(key, lang) {
  const u = UI[lang], h = HOME[lang];
  const label = { home: u.home, services: u.nav.services, about: u.nav.about, visit: h.visit.nav, ...u.services };
  const pages = ['home', 'services', 'uniforms', 'embroidery', 'alterations', 'repairs', 'about', 'visit'];
  const facts = key === 'home' ? '' : `
<div class="nap"><p>${esc(u.addressLine)}</p><p>${esc(h.visit.hours)}</p><p><a href="tel:${FACTS.phoneE164}">${ltr(FACTS.phoneDisplay)}</a><br><a href="mailto:${FACTS.email}">${ltr(FACTS.email)}</a></p></div>
<ul class="soc">${FACTS.social.map((n) => `<li><a href="${n.url}" target="_blank" rel="noopener">${n.name}</a></li>`).join('')}</ul>`;
  return `<footer class="w">
<div class="lock"><img src="${SEWN}logo-white.svg" alt="Younes Tailor" width="157" height="52" loading="lazy"><p>${esc(h.slogan)}</p></div>
<nav aria-label="${esc(u.footer.pages)}"><ul>${pages.map((k) => `<li><a href="${url(k, lang)}"${k === key ? ' aria-current="page"' : ''}>${esc(label[k])}</a></li>`).join('')}</ul></nav>${facts}
<div class="end"><p>© 2026 ${esc(u.footer.rights)}</p><p>${langLinks(key, lang)}</p></div>
</footer>`;
}

// ── sections of the inner pages ────────────────────────────────────────────
const lines = (items, show) => `<ul class="lines">${items.map((i, n) => `<li>${show ? shows(show[n], i, '') : esc(i)}</li>`).join('')}</ul>`;
/** A link that puts a piece in the shop window of the same page: piece,kind,place. */
const shows = (what, t, cls = ' go2') => `<a class="seam${cls}" href="#tool" data-show="${what}">${esc(t)}</a>`;
const plain = (lang) => `<ul class="plain">${UI[lang].trio.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
const note = (t, cls = 'note') => (t ? `<p class="${cls}">${esc(t)}</p>` : '');
const stitched = (href, t, cls = 'go2') => `<a class="seam ${cls}" href="${esc(href)}">${esc(t)}</a>`;

const crumb = (k, lang) => ({ home: UI[lang].home, services: UI[lang].nav.services, about: UI[lang].nav.about, visit: HOME[lang].visit.nav, ...UI[lang].services })[k];
function crumbs(key, lang) {
  const chain = []; for (let k = key; k; k = PARENT[k]) chain.unshift(k);
  const name = (k) => crumb(k, lang);
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${chain.map((k) => (k === key ? `<li><span aria-current="page">${esc(name(k))}</span></li>` : `<li><a href="${url(k, lang)}">${esc(name(k))}</a></li>`)).join('')}</ol></nav>`;
}

/** The service objects alone, drawn once with js/sew/thread.js. */
const THING = { uniforms: [634, 660], embroidery: [482, 660], tailoring: [660, 515] };
const thing = (n, extra) => `<img class="thing" src="${SEWN}${n}.webp" alt="" width="${THING[n][0]}" height="${THING[n][1]}"${extra} decoding="async">`;

/** What stands beside the words at the top: the service as it is sewn on Home, a photo, or nothing. */
const HEAD = { uniforms: 'uniforms', embroidery: 'embroidery', alterations: 'tailoring', repairs: ['overlock'], about: ['sign'] };
function sHead(s, key, lang, page) {
  const m = HEAD[key], shot = Array.isArray(m);
  const media = !m ? '' : shot ? `<div class="shot">${photo(m[0], lang, { eager: true })}</div>` : thing(m, ' fetchpriority="high"');
  return `<section class="ph ${m && !shot ? 'cotton light' : 'black'}${m ? '' : ' bare'}"><div class="w g">
<div class="t">${crumbs(key, lang)}
<h1>${esc(s.h1)}</h1>
<p class="lede">${esc(s.lede)}</p>${s.lede2 ? `\n<p class="lede">${esc(s.lede2)}</p>` : ''}
<div class="row"><a class="btn" ${wa(lang, say(key))}>${esc(HOME[lang].ask)}</a>${key === 'visit' ? stitched(FACTS.directions, HOME[lang].visit.go) : `<a class="seam go2" href="#enquire" data-cta>${esc(page.ctaLabel)}</a>`}</div>
${s.trio ? plain(lang) : ''}</div>
${media}</div></section>`;
}

const sWords = (s, key, lang) => `<section class="words navy pad"><div class="w"><h2>${esc(s.h2)}</h2><ul>${s.items.map(([, t]) => `<li>${esc(t)}</li>`).join('')}</ul>${note(s.note)}${key === 'embroidery' ? `<p>${stitched('#tool', HOME[lang].services.list[1].link[1])}</p>` : ''}</div></section>`;

/** "More about …" for each service page, as on Home. */
const more = (lang) => Object.fromEntries(HOME[lang].services.list.flatMap((x) => x.pages));
const PAIR = { alterations: 'repairs', repairs: 'alterations' };
const sList = (s, key, lang) => `<section class="white light pad"><div class="w duo"><div><h2>${esc(s.h2)}</h2>${s.intro ? `<p>${esc(s.intro)}</p>` : ''}${PAIR[key] ? `<p>${stitched(url(PAIR[key], lang), more(lang)[PAIR[key]])}</p>` : ''}</div><div>${lines(s.items)}${note(s.note)}</div></div></section>`;
const sLists = (run) => `<section class="white light pad"><div class="w cols">${run.map((s) => `<div><h2>${esc(s.h2)}</h2>${lines(s.items, s.show)}${note(s.note)}</div>`).join('')}</div></section>`;
/** Four short texts beside a real order; each one opens the shop window on its piece. */
const sSorts = (s, key, lang) => `<section class="sorts cotton light pad"><div class="w g"><img src="${WORK}caps.webp" alt="${esc(HOME[lang].work.capsAlt)}" width="576" height="460" loading="lazy" decoding="async"><div><h2>${esc(s.h2)}</h2><div class="four">${s.items.map(([h, p, a, what]) => `<div><h3>${esc(h)}</h3><p>${esc(p)}</p>${shows(what, a)}</div>`).join('')}</div></div></div></section>`;

function sSteps(s, key, lang) {
  const base = s.which === 'tailoring' ? UI[lang].processTailoring : UI[lang].processEmbroidery;
  const ol = `<ol class="order">${base.steps.map((st, i) => s.override?.[i] ?? st).map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>`;
  const strip = key === 'alterations' ? photo('denim', lang, { cls: 'strip' }) + '\n' : '';
  if (s.media) return `<section class="black pad"><div class="w film">${film(s.media.video, lang)}<div><h2>${esc(base.h2)}</h2>${ol}</div></div></section>`;
  return `${strip}<section class="black pad"><div class="w"><h2>${esc(base.h2)}</h2>${ol}</div></section>`;
}

const sWedding = (s) => `<section class="white light pad" id="${s.id}"><div class="w">
<div class="duo"><div><h2>${esc(s.h2)}</h2></div><p>${esc(s.intro)}</p></div>
<h3 class="sub">${esc(s.stepsTitle)}</h3>
<ol class="weeks">${s.steps.map(([when, h, p]) => `<li><p class="when">${esc(when)}</p><h4>${esc(h)}</h4><p>${esc(p)}</p></li>`).join('')}</ol>
${note(s.after, 'after')}
<div class="duo bring"><h3>${esc(s.aside.h)}</h3>${lines(s.aside.items)}</div>
</div></section>`;

const sCompare = (s) => `<section class="cotton light pad"><div class="w"><h2>${esc(s.h2)}</h2>
<div class="cols">${[s.good, s.bad].map((c) => `<div><h3 class="sub">${esc(c.h)}</h3>${lines(c.items)}</div>`).join('')}</div>${note(s.after, 'after')}</div></section>`;

const sOlder = (s) => `<section class="navy pad" id="${s.id}"><div class="w duo"><div><h2>${esc(s.h2)}</h2><p>${esc(s.intro)}</p></div><div>${lines(s.items)}${note(s.note)}<h3 class="sub">${esc(s.aside.h)}</h3>${lines(s.aside.items)}</div></div></section>`;

const sTwo = (s) => `<section class="white light pad"><div class="w cols">${s.cols.map((c) => `<div><h2>${esc(c.h2)}</h2><p>${esc(c.p)}</p></div>`).join('')}</div></section>`;
const sFilms = (s, key, lang) => `<section class="white light pad"><div class="w"><h2>${esc(s.h2)}</h2><div class="reels">${s.clips.map((n) => film(n, lang)).join('')}</div></div></section>`;
const sNext = (s, key, lang) => `<section class="next white light pad"><div class="w"><h2>${esc(s.h2)}</h2><ul>${s.items.map(([k, t]) => `<li>${stitched(url(k, lang), t, 'job')}</li>`).join('')}</ul></div></section>`;

/** Services overview: one band per service, with its object. About: the four pages as four links. */
function sGroups(s, key, lang) {
  const u = UI[lang], detail = more(lang);
  if (key !== 'services') return `<section class="white light pad"><div class="w"><h2>${esc(s.eyebrow)}</h2><div class="four">${SERVICE_KEYS.map((k) => s.groups.flatMap((g) => g.cards).find((c) => c.key === k)).map((c) => `<div><h3>${stitched(url(c.key, lang), u.services[c.key], 'job')}</h3><p>${esc(c.text)}</p></div>`).join('')}</div></div></section>`;
  return `<div class="svcs light">${s.groups.map((g, i) => {
    const one = g.cards.length === 1;
    const body = g.cards.map((c) => `${one ? '' : `<h3>${esc(u.services[c.key])}</h3>`}<p>${esc(c.text)}</p>${lines(c.bullets)}<div class="row">${one ? `<a class="btn" ${wa(lang, say(c.key))}>${esc(HOME[lang].ask)}</a>` : ''}${stitched(url(c.key, lang), detail[c.key])}</div>`).join('');
    return `<section class="${i % 2 ? 'white' : 'cotton'}" id="${g.id}"><div class="w g${i % 2 ? ' flip' : ''}">${thing(g.id, i ? ' loading="lazy"' : ' fetchpriority="high"')}<div><h2>${esc(g.title)}</h2><p>${esc(g.intro)}</p>${body}${g.trio ? plain(lang) : ''}</div></div></section>`;
  }).join('\n')}</div>`;
}

const sVisitFull = (s, key, lang) => `${visitScene(lang)}
${contactScene(lang)}
<section class="gmap white light"><div class="frame" data-map data-src="${esc(FACTS.mapEmbed)}" data-title="${esc(UI[lang].map.title)}"><button class="btn" type="button">${esc(UI[lang].map.load)}</button><span class="note">${esc(UI[lang].map.note)}</span></div>
<div class="side"><div><h2>${esc(s.areasTitle)}</h2><p>${s.areas.map(esc).join(lang === 'ar' ? '، ' : ', ')}</p></div><div><h2>${esc(s.reviews.h)}</h2><p>${esc(s.reviews.p)}</p>${stitched(FACTS.gbp, s.reviews.link)}</div></div></section>`;

/** Where a logo can go on each piece of the list: 0 chest, 1 sleeve, 2 back, 3 cap front. */
const ITEM_AT = ['012', '012', '0', '012', '012', '012', '012', '3', '', '', '0123'];
function sEnquire(key, lang, page) {
  const u = UI[lang], f = u.form, svc = page.cta === 'general' ? 'other' : page.cta;
  const branchOf = (x) => (x === 'alterations' || x === 'repairs' ? 'tailoring' : x === 'embroidery' || x === 'uniforms' ? 'embroidery' : 'other'), b = branchOf(svc);
  const hid = (want) => (b === want ? '' : ' hidden disabled'), only = svc === 'uniforms' ? '' : ' hidden disabled';
  const opt = (v, label) => `<option value="${v}" data-branch="${branchOf(v)}"${v === svc ? ' selected' : ''}>${esc(label)}</option>`;
  const by = esc(f.deadline.replace(/ \(.*\)| ؟.*$/, '')), text = (id, name, label, extra = '', value = label) => `<div class="field"><label for="${id}">${esc(label)}</label><input id="${id}" name="${name}" type="text" autocomplete="off" data-label="${esc(value)}"${extra}></div>`;
  const hinted = (html, id, hint) => html.replace('</div>', `<p class="hint" id="${id}">${esc(hint)}</p></div>`).replace(/ data-label/, ` aria-describedby="${id}" data-label`);
  const tick = (type, name, value, label) => `<label class="check"><input type="${type}" name="${name}" value="${esc(value)}" data-label="${esc(label)}"><span>${esc(value)}</span></label>`;
  return `<section class="enq navy pad" id="enquire" aria-labelledby="enquire-h"><div class="w duo">
<div><h2 id="enquire-h">${esc(page.cta === 'general' ? f.h2 : page.ctaLabel)}</h2><p>${esc(f.intro)}</p>
<h3>${esc(f.direct)}</h3><p>${esc(f.directText)}</p><div class="row"><a class="btn" ${wa(lang, say(key))}>${esc(HOME[lang].ask)}</a><a class="seam go2" href="tel:${FACTS.phoneE164}">${esc(f.call)} ${ltr(FACTS.phoneDisplay)}</a></div></div>
<form class="form" data-enquiry data-wa="${FACTS.wa}" data-intro="${esc(f.msgIntro)}" data-yes="${esc(f.yes)}" data-sep="${lang === 'ar' ? '، ' : ', '}" data-colon="${lang === 'fr' ? ' : ' : ': '}" novalidate>
<div class="field"><label for="f-service">${esc(f.service)}</label><select id="f-service" name="service" data-label="${esc(f.service)}">${opt('uniforms', u.services.uniformsLong)}${opt('embroidery', u.services.embroidery)}${opt('alterations', u.services.alterations)}${opt('repairs', u.services.repairs)}${opt('other', u.services.other)}</select></div>
<fieldset class="branch" data-branch="tailoring"${hid('tailoring')}><legend class="vh">${esc(u.groups.tailoring)}</legend>
${hinted(text('f-garment', 'garment', f.garment), 'f-garment-hint', f.garmentHint)}
<div class="field"><label for="f-job">${esc(f.job)}</label><textarea id="f-job" name="job" rows="3" aria-describedby="f-job-hint" data-label="${esc(f.job)}"></textarea><p class="hint" id="f-job-hint">${esc(f.jobHint)}</p></div>
${text('f-deadline-t', 'deadline', f.deadline, '', by)}</fieldset>
<fieldset class="branch" data-branch="embroidery"${hid('embroidery')}><legend class="vh">${esc(u.groups.embroidery)}</legend>
<div class="field"><label for="f-item">${esc(f.item)}</label><select id="f-item" name="item" data-label="${esc(f.item)}"><option value=""></option>${f.items.map((i, n) => `<option data-at="${ITEM_AT[n]}">${esc(i)}</option>`).join('')}</select></div>
<div class="field"><label for="f-qty">${esc(f.quantity)}</label><input id="f-qty" name="quantity" type="text" inputmode="numeric" autocomplete="off" data-label="${esc(f.quantity)}"><label class="check"><input type="checkbox" name="qtyunsure" data-unsure data-label="${esc(f.quantity)}" value="${esc(f.notSure)}"><span>${esc(f.notSure)}</span></label></div>
<fieldset class="field"><legend>${esc(f.blank)}</legend>${tick('radio', 'blank', f.blankSupply, f.blank)}${tick('radio', 'blank', f.blankOwn, f.blank)}</fieldset>
<fieldset class="field" data-only="uniforms"${only}><legend>${esc(f.placement)}</legend>${f.placements.map((p, n) => tick('checkbox', 'placement', p, f.placement).replace('<label', `<label data-at="${n}"`)).join('')}</fieldset>
<fieldset class="field" data-only="uniforms"${only}><label for="f-sizes">${esc(SIZES[lang][0])}</label><textarea id="f-sizes" name="sizes" rows="2" aria-describedby="f-sizes-hint" data-label="${esc(SIZES[lang][0].replace(/ \(.*\)/, ''))}"></textarea><p class="hint" id="f-sizes-hint">${esc(SIZES[lang][1])}</p></fieldset>
${hinted(text('f-stitch', 'stitch', f.stitch), 'f-stitch-hint', f.stitchHint)}
<label class="check"><input type="checkbox" name="artwork" value="${esc(f.artworkHelp)}" data-label="${esc(f.artworkHelp)}" data-flag><span>${esc(f.artworkHelp)}</span></label>
${text('f-deadline-e', 'deadline', f.deadline, '', by)}</fieldset>
<fieldset class="branch" data-branch="other"${hid('other')}><legend class="vh">${esc(f.message)}</legend><div class="field"><label for="f-msg">${esc(f.message)}</label><textarea id="f-msg" name="message" rows="4" data-label="${esc(f.message)}"></textarea></div></fieldset>
<div class="field"><label for="f-name">${esc(f.name)}</label><input id="f-name" name="name" type="text" autocomplete="name" data-label="${esc(f.name.replace(/ \(.*\)/, ''))}"></div>
<p class="hint" data-note="tailoring"${b === 'tailoring' ? '' : ' hidden'}>${esc(f.noteTailoring)}</p><p class="hint" data-note="embroidery"${b === 'embroidery' ? '' : ' hidden'}>${esc(f.noteEmbroidery)}</p>
<button class="btn" type="submit">${esc(f.submit)}</button>
<p data-wa-fallback role="status" hidden>${esc(f.waFallback)} <a ${wa(lang, say(key))} target="_blank" rel="noopener">${esc(f.waFallbackLink)}</a></p>
</form></div></section>`;
}

const RENDER = {
  pagehead: sHead, chips: sWords, sorts: sSorts, process: sSteps, timeline: sWedding, compare: sCompare, restoration: sOlder, twocol: sTwo, videos: sFilms, links: sNext, groups: sGroups, visitfull: sVisitFull,
  tool: (s, key, lang) => toolScene(lang, s), order: (s, key, lang) => orderScene(lang), hem: (s, key, lang) => `<section class="tail light">${hemScene(lang, `<h2>${esc(HOME[lang].services.list[2].link[1])}</h2>`)}</section>`,
  visit: (s, key, lang) => visitScene(lang), faq: (s, key) => questions(s.h2, s.items, key === 'services' ? 'white' : 'cotton'),
};
function inner(key, lang, page) {
  const out = [], s = page.sections;
  for (let i = 0; i < s.length; i++) {
    if (s[i].t !== 'list') { out.push(RENDER[s[i].t](s[i], key, lang, page)); continue; }
    const run = [s[i]]; while (s[i + 1]?.t === 'list') run.push(s[++i]);
    out.push(run.length > 1 ? sLists(run) : sList(run[0], key, lang));
  }
  return out.join('\n') + '\n' + sEnquire(key, lang, page);
}

// ── structured data ────────────────────────────────────────────────────────
function business(lang) {
  const u = UI[lang];
  return {
    '@type': ['LocalBusiness', 'ProfessionalService'],
    '@id': SITE + '/#business',
    name: FACTS.name,
    description: 'Uniforms, embroidery and tailoring in Blat, Byblos, near Best Buy Market: uniforms supplied and embroidered with your logo, custom embroidery, alterations and repairs.',
    slogan: HOME.en.slogan,
    url: SITE + '/',
    telephone: FACTS.phoneE164,
    email: FACTS.email,
    image: ['/assets/og-card-2.jpg', '/assets/work/storefront-visit.jpg', '/assets/work/storefront-sign.jpg', '/assets/work/caps.webp', '/assets/work/alterations-denim.jpg'].map((f) => SITE + f),
    logo: SITE + '/assets/icon-512.png',
    address: { '@type': 'PostalAddress', addressLocality: 'Blat', addressRegion: 'Mount Lebanon', addressCountry: 'LB' },
    geo: { '@type': 'GeoCoordinates', latitude: FACTS.geo.lat, longitude: FACTS.geo.lng },
    hasMap: FACTS.gbp,
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:00', closes: '19:00' }],
    ...(FACTS.closed.length ? { specialOpeningHoursSpecification: FACTS.closed.map((d) => ({ '@type': 'OpeningHoursSpecification', validFrom: d, validThrough: d, opens: '00:00', closes: '00:00' })) } : {}),
    areaServed: ['Blat', 'Jbeil (Byblos)', 'Amchit', 'Halat', 'Fidar', 'Kfaryassine', 'Mastita', 'Mount Lebanon'].map((n) => ({ '@type': 'Place', name: n })),
    knowsLanguage: ['ar', 'fr', 'en'],
    foundingDate: '2025',
    knowsAbout: ['clothing alterations', 'garment repairs', 'wedding dress alterations', 'garment restoration', 'embroidery', 'logo embroidery', 'cap embroidery', 'uniform embroidery', 'uniform supply'],
    makesOffer: SERVICE_KEYS.map((k) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', '@id': abs(k, lang) + '#service', name: u.schemaServices[k], url: abs(k, lang) },
    })),
    paymentAccepted: 'Cash, Whish Money',
    amenityFeature: [{ '@type': 'LocationFeatureSpecification', name: 'Parking', value: true }],
    sameAs: FACTS.social.map((n) => n.url),
  };
}

function jsonld(key, lang, page) {
  const u = UI[lang];
  const pageUrl = abs(key, lang);
  const chain = [];
  for (let k = key; k; k = PARENT[k]) chain.unshift(k);
  const graph = [
    business(lang),
    { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: FACTS.name, publisher: { '@id': SITE + '/#business' } },
    {
      '@type': 'WebPage', '@id': pageUrl + '#webpage', url: pageUrl, name: page.title, description: page.description,
      inLanguage: lang, isPartOf: { '@id': SITE + '/#website' }, about: { '@id': SITE + '/#business' }, breadcrumb: { '@id': pageUrl + '#breadcrumb' },
    },
    {
      '@type': 'BreadcrumbList', '@id': pageUrl + '#breadcrumb',
      itemListElement: chain.map((k, i) => ({ '@type': 'ListItem', position: i + 1, name: crumb(k, lang), item: abs(k, lang) })),
    },
  ];
  if (SERVICE_KEYS.includes(key)) {
    graph.push({
      '@type': 'Service', '@id': pageUrl + '#service', name: u.schemaServices[key], description: page.description,
      url: pageUrl, provider: { '@id': SITE + '/#business' }, areaServed: { '@type': 'Place', name: 'Jbeil (Byblos) District, Mount Lebanon' },
      serviceType: u.schemaServices[key],
    });
  }
  const faq = page.sections.find((s) => s.t === 'faq');
  if (faq) {
    graph.push({
      '@type': 'FAQPage', '@id': pageUrl + '#faq', inLanguage: lang,
      mainEntity: faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

// ── page ───────────────────────────────────────────────────────────────────
const css = (...files) => files.map((f) => fs.readFileSync(path.join(ROOT, 'css', f + '.css'), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, ' ').replace(/\s*([{};,>])\s*/g, '$1').replace(/;}/g, '}').replace(/: /g, ':').trim();
const CSS = { home: css('fonts', 'site', 'tools', 'home', 'visit'), visit: css('fonts', 'site', 'visit'), page: css('fonts', 'site'), tools: css('fonts', 'site', 'tools'), toolsvisit: css('fonts', 'site', 'tools', 'visit') };
const TOOLS = ['tool', 'order', 'hem'], has = (page, t) => page.sections.some((s) => s.t === t), hasTools = (page) => TOOLS.some((t) => has(page, t));
const hasVisit = (page) => page.sections.some((s) => s.t === 'visit' || s.t === 'visitfull');
/** Only the words that the tools on this page need. */
function pageWords(lang, page) { const { say, tailoring } = HOME[lang], out = { say: {} }; if (has(page, 'tool')) { out.tool = toolWords(lang); Object.assign(out.say, { name: say.name, piece: say.piece }); } if (has(page, 'order')) Object.assign(out.say, { team: say.team, each: say.each, by: say.by }); if (has(page, 'hem')) { out.cm = tailoring.cm; Object.assign(out.say, { hem: say.hem, tailoring: say.tailoring }); } return out; }
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

function head(key, lang, page) {
  const u = UI[lang], home = key === 'home', pageUrl = abs(key, lang), card = `${SITE}/assets/og-card-2.jpg`;
  const letters = lang === 'ar' ? ['lalezar-ar-400', 'plexarabic-ar-400', 'hanken-latin-var'] : ['besley-latin-var', 'hanken-latin-var'];
  const scripts = home ? ['home', 'stitch', 'hours', 'visit', 'press', 'order', 'tool', 'cut', 'flag', 'cloth', 'design', 'digit', 'away'] : ['page', 'visit', 'hours', 'press'], m = HEAD[key];
  const words = { ...(home ? homeWords(lang) : { days: HOME[lang].days, now: HOME[lang].now, ...(hasTools(page) ? pageWords(lang, page) : {}) }), closed: FACTS.closed };
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<link rel="canonical" href="${pageUrl}">
${[...LANGS.map((l) => [l, l]), ['x-default', 'en']].map(([h, l]) => `<link rel="alternate" hreflang="${h}" href="${abs(key, l)}">`).join('')}
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="${home ? '#6f1c24' : '#1a1516'}">
<meta name="format-detection" content="telephone=no">
<meta property="og:type" content="website"><meta property="og:site_name" content="Younes Tailor"><meta property="og:title" content="${esc(page.title)}"><meta property="og:description" content="${esc(page.description)}"><meta property="og:url" content="${pageUrl}"><meta property="og:image" content="${card}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(HOME[lang].heroAlt)}"><meta property="og:locale" content="${u.locale}">${LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${UI[l].locale}">`).join('')}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="icon" href="/assets/icon-192.png" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
${letters.map((f) => `<link rel="preload" href="/assets/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}
<style>${CSS[home ? 'home' : hasTools(page) ? (hasVisit(page) ? 'toolsvisit' : 'tools') : hasVisit(page) ? 'visit' : 'page']}</style>
<noscript><style>${home ? HOME_NOSCRIPT : '.clock,#copy,.form,.gmap .frame button,.tool,a.go2[href$="#tool"],#order>:not(.btn,.note,.again),.tail:has(.hem){display:none!important}.lines a[href$="#tool"]{background:none!important;pointer-events:none}'}</style></noscript>
<script type="application/ld+json">${jsonld(key, lang, page)}</script>
<script type="application/json" id="words">${json(words)}</script>
${scripts.map((f) => `<link rel="modulepreload" href="/js/sew/${f}.js">`).join('')}
<script type="module" src="/js/sew/${scripts[0]}.js"></script>`;
}

function renderPage(key, lang) {
  const page = PAGES[key][lang], home = key === 'home'; page.cta = PAGES[key].cta;
  const body = home ? renderHome(lang, { url, langLinks }) : `${header(key, lang)}
${hasVisit(page) ? drawings(key === 'visit') : ''}<main id="main">
${inner(key, lang, page)}
</main>`;
  return `<!doctype html>
<html lang="${lang}" dir="${UI[lang].dir}"${home ? '' : ' class="inner"'}>
<head>
${head(key, lang, page)}
</head>
<body>
${body}
${footer(key, lang)}
${bar(key, lang)}
</body>
</html>
`;
}

function render404() {
  const block = (l) => { const u = UI[l], n = l === 'en' ? 1 : 2; return `<div lang="${l}" dir="${u.dir}"><h${n}>${esc(u.notFound.title)}</h${n}><p>${esc(u.notFound.p)}</p><div class="row"><a class="btn" href="${url('home', l)}">${esc(u.home)}</a>${stitched(url('services', l), u.nav.services)}${stitched(url('visit', l), HOME[l].visit.nav)}</div></div>`; };
  return `<!doctype html>
<html lang="en" dir="ltr" class="inner">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Page not found | Younes Tailor</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#1a1516">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<style>${CSS.page}</style>
</head>
<body>
<main id="main" class="nf w">
<a href="/"><img src="${SEWN}logo-white.svg" alt="Younes Tailor" width="212" height="70"></a>
${LANGS.map(block).join('\n')}
<p><a href="tel:${FACTS.phoneE164}">${ltr(FACTS.phoneDisplay)}</a></p>
</main>
</body>
</html>
`;
}

function sitemap() {
  const keys = Object.keys(PATHS);
  const urls = [];
  for (const k of keys) for (const l of LANGS) {
    urls.push(`  <url>
    <loc>${abs(k, l)}</loc>
    <lastmod>${LASTMOD}</lastmod>
${LANGS.map((x) => `    <xhtml:link rel="alternate" hreflang="${x}" href="${abs(k, x)}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(k, 'en')}"/>
  </url>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

// ── write ──────────────────────────────────────────────────────────────────
let count = 0;
for (const key of Object.keys(PATHS)) {
  for (const lang of LANGS) {
    const out = path.join(ROOT, PATHS[key][lang], 'index.html');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, renderPage(key, lang));
    count++;
  }
}
fs.writeFileSync(path.join(ROOT, '404.html'), render404());
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap());
fs.writeFileSync(path.join(ROOT, 'llms.txt'), factSheet());
console.log(`Wrote ${count} pages, 404.html, sitemap.xml and llms.txt`);
