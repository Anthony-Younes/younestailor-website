// The Home page (Decisions 09 and 10), one plain HTML file per language. Words: content-home.mjs. Styles: css/home.css, css/visit.css.
// Everything a visitor or a search engine needs is in this HTML. js/sew/home.js adds the sewing.
import { HOME } from './content-home.mjs';
import { esc, fill, wa, drawings, visitScene, contactScene, questions, toolScene, toolWords, orderForm, hemScene } from './parts.mjs';

const IMG = '/assets/sewn/', WORK = '/assets/work/';

/** Without JavaScript the drawn scenes leave and the words stay. */
export const HOME_NOSCRIPT = `.tool,.pin canvas,.hero canvas,.box,.clock,#copy,a[href="#tool"],a.see-hem,#order>:not(.btn,.note,.again),.hem,.cut,.skip{display:none!important}
.serve .in{grid-template:"h" "l"/minmax(0,1fr)!important;min-height:0!important;padding-inline:var(--side)!important}.sv h3 a{color:inherit!important}.sv{grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:40px}.sv .more{grid-template-rows:1fr!important;visibility:visible!important}
.scene,.pin{height:auto!important;display:block!important;position:static!important}.how{position:static!important}.steps{display:grid!important;gap:26px!important}.steps li{grid-area:auto!important;visibility:visible!important}
.mark img{opacity:1!important}`;

/** What the scripts need to know, in this page's language only. */
export function homeWords(lang) {
  const h = HOME[lang], { hem, tailoring, name, piece, team, each, by } = h.say;
  return { days: h.days, now: h.now, word: h.logo.word, cm: h.tailoring.cm, tool: toolWords(lang), say: { hem, tailoring, name, piece, team, each, by } };
}

export function renderHome(lang, { url, langLinks }) {
  const h = HOME[lang], { services: S, logo: L, team: T, work: K, tailoring: A, visit: V } = h;
  const service = (s, i) => `<li${i ? '' : ' class="on"'} id="${s.key}"><h3><a href="${url(s.pages[0][0], lang)}">${esc(s.name)}</a></h3><div class="more"><div><p>${esc(s.text)}</p><div class="row"><a class="btn" ${wa(lang, ['uniforms', 'embroidery', 'tailoring'][i])}>${esc(h.ask)}</a><a class="seam go2${i === 2 ? ' see-hem' : ''}" href="${s.link[0]}">${esc(s.link[1])}</a>${s.pages.map(([k, t]) => `<a class="seam go2" href="${url(k, lang)}">${esc(t)}</a>`).join('')}</div></div></div></li>`;

  return `${drawings(true)}
<main id="main">
<section class="hero">
<canvas id="hero" role="img" aria-label="${esc(h.heroAlt)}"></canvas>
<div class="top w"><p id="line">${esc(h.line)}</p><div class="lang">${langLinks('home', lang)}</div><a class="btn" ${wa(lang, 'hello')}>${esc(h.whatsapp)}</a></div>
<h1 class="w">${esc(h.h1)}</h1>
<div class="mark"><img src="${IMG}logo-white.svg" alt="" width="481" height="159" fetchpriority="high"></div>
<div class="go w">
${S.list.map((s) => `<a class="svc" href="#${s.key}"><b class="seam">${esc(s.name)}</b><small>${esc(s.short)}</small></a>`).join('\n')}
</div>
</section>
<nav class="stick w" aria-label="${esc(h.main)}"><a class="logo" href="#main" aria-label="Younes Tailor"><img src="${IMG}logo-white.svg" alt="" width="115" height="38"></a>${S.list.map((s) => `<a href="${url(s.pages[0][0], lang)}">${esc(s.name)}</a>`).join('')}<a href="${url('visit', lang)}">${esc(V.nav)}</a><a class="btn" ${wa(lang, 'hello')}>${esc(h.whatsapp)}</a></nav>

<section class="serve light" id="services">
<div class="in">
<h2>${esc(S.title)}</h2>
<div class="box" id="box"><canvas id="stage" aria-hidden="true"></canvas></div>
<ul class="sv" id="sv">
${S.list.map(service).join('\n')}
</ul>
</div>
</section>

<section class="scene" id="logo">
<div class="pin">
<h2 class="how">${esc(L.title)}</h2>
<canvas id="scene" aria-hidden="true"></canvas>
<ol class="steps">
${L.steps.map(([t, p], i) => `<li${i ? '' : ' class="on"'}><h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join('\n')}
</ol>
<a class="skip" href="#team">${esc(L.skip)}</a>
</div>
</section>

<section class="team" id="team">
<div class="w g">
<div><h2>${esc(T.title)}</h2><p>${esc(T.text)}</p></div>
${orderForm(lang)}
</div>
</section>

<section class="work w" id="work">
<figure><video src="${WORK}letters.mp4" data-poster="${WORK}letters.webp" controls muted loop playsinline preload="none" width="576" height="720" aria-label="${esc(K.filmAlt)}"></video><figcaption>${esc(K.film)}</figcaption></figure>
<div class="r">
<div><h2>${esc(K.title)}</h2><p>${esc(K.text)}</p><a class="btn" ${wa(lang, 'logo')}>${esc(K.send)}</a></div>
<div class="c"><img src="${WORK}caps.webp" alt="${esc(K.capsAlt)}" width="576" height="460" loading="lazy"><div><p>${esc(K.caps)}</p><a class="seam go2" href="#tool" data-show="cap,text,front">${esc(K.capsLink)}</a></div></div>
</div>
</section>

${toolScene(lang, { piece: 'cap' })}

<section class="tail light" id="tailoring">
${hemScene(lang, `<h2>${esc(A.title)}</h2><p>${esc(A.text)}</p>`)}
<ul id="jobs" class="w">${A.jobs.map((j) => `<li><a class="job seam" ${wa(lang, '', fill(h.say.job, { j }))}>${esc(j)}</a></li>`).join('')}</ul>
<img src="${WORK}alterations-denim.webp" alt="${esc(A.photoAlt)}" width="1400" height="788" loading="lazy">
</section>

${visitScene(lang)}

${contactScene(lang)}

${questions(h.questions, h.faq)}
</main>`;
}
