// The Home page (Decisions 09 and 10), one plain HTML file per language. Words: content-home.mjs. Styles: css/home.css, css/visit.css.
// Everything a visitor or a search engine needs is in this HTML. js/shop/home.js adds the sewing.
import { HOME } from './content-home.mjs';
import { esc, fill, wa, drawings, visitScene, contactScene, questions } from './parts.mjs';

const IMG = '/assets/sewn/', WORK = '/assets/work/';

/** Without JavaScript the drawn scenes leave and the words stay. */
export const HOME_NOSCRIPT = `.tool,.pin canvas,.hero canvas,.box,.clock,#copy,a[href="#tool"],a[href="#team"],a.see-hem,#team form,.hem,.cut,.skip{display:none!important}
.serve .in{grid-template-columns:1fr!important;min-height:0!important}.sv h3 a{color:inherit!important}.sv{grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:40px}.sv .more{grid-template-rows:1fr!important;visibility:visible!important}
.scene,.pin{height:auto!important;display:block!important;position:static!important}.how{position:static!important}.steps{display:grid!important;gap:26px!important}.steps li{grid-area:auto!important;visibility:visible!important}
.hero noscript img{position:absolute;inset:0;margin:auto;width:86%;height:auto}`;

/** What the scripts need to know, in this page's language only. */
export function homeWords(lang) {
  const h = HOME[lang], { hem, tailoring, name, piece, team, each, by } = h.say;
  return { days: h.days, now: h.now, word: h.logo.word, sample: h.tool.sample, cm: h.tailoring.cm, near: h.tool.near, far: h.tool.far, say: { hem, tailoring, name, piece, team, each, by } };
}

export function renderHome(lang, { url, langLinks }) {
  const h = HOME[lang], { services: S, logo: L, team: T, work: K, tool: Z, tailoring: A, visit: V } = h;
  const pick = (v, label, on, extra = '') => `<button type="button" data-v="${esc(v)}" aria-pressed="${on}"${extra}>${label}</button>`;
  const cloth = (list, on) => list.map(([c, name], i) => pick(i, '', i === on, ` data-c="${c}" style="background:${c}" aria-label="${esc(name)}" title="${esc(name)}"`)).join('');
  const service = (s, i) => `<li${i ? '' : ' class="on"'} id="${s.key}"><h3><a href="${url(s.pages[0][0], lang)}">${esc(s.name)}</a></h3><div class="more"><div><p>${esc(s.text)}</p><div class="row"><a class="btn" ${wa(lang, ['uniforms', 'embroidery', 'tailoring'][i])}>${esc(h.ask)}</a><a class="seam go2${i === 2 ? ' see-hem' : ''}" href="${s.link[0]}">${esc(s.link[1])}</a>${s.pages.map(([k, t]) => `<a class="seam go2" href="${url(k, lang)}">${esc(t)}</a>`).join('')}</div></div></div></li>`;

  return `${drawings(true)}
<main id="main">
<section class="hero">
<canvas id="hero" role="img" aria-label="${esc(h.heroAlt)}"></canvas>
<noscript><img src="${IMG}logo-white.svg" alt="${esc(h.heroAlt)}" width="481" height="159"></noscript>
<div class="top w"><p id="line">${esc(h.line)}</p><div class="lang">${langLinks('home', lang)}</div><a class="btn" ${wa(lang, 'hello')}>${esc(h.whatsapp)}</a></div>
<h1 class="w">${esc(h.h1)}</h1>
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
<form id="order">
<fieldset><legend>${esc(T.pieces)}</legend><div class="picks" id="kinds">${T.kinds.map(([k, t]) => pick(k, esc(t), false)).join('')}</div></fieldset>
<div class="counts" role="group" aria-label="${esc(T.many)}">${T.kinds.map(([k, t]) => `<div hidden data-k="${esc(t)}"><label for="n-${k}">${esc(t)}</label><div class="step"><button type="button" aria-label="${esc(`${t}: ${T.fewer}`)}">−</button><input id="n-${k}" type="number" inputmode="numeric" min="1" max="999" value="1"><button type="button" aria-label="${esc(`${t}: ${T.more}`)}">+</button></div></div>`).join('')}</div>
<div><label for="by">${esc(T.by)}</label><input id="by" type="date" aria-describedby="late"><p class="late" id="late" role="alert" hidden>${esc(T.past)}</p></div>
<a class="btn" id="team-send" ${wa(lang, 'uniforms')}>${esc(T.send)}</a>
<p class="note">${esc(T.note)}</p>
</form>
</div>
</section>

<section class="work w" id="work">
<figure><video src="${WORK}letters.mp4" data-poster="${WORK}letters.webp" controls muted loop playsinline preload="none" width="576" height="720" aria-label="${esc(K.filmAlt)}"></video><figcaption>${esc(K.film)}</figcaption></figure>
<div class="r">
<div><h2>${esc(K.title)}</h2><p>${esc(K.text)}</p><a class="btn" ${wa(lang, 'logo')}>${esc(K.send)}</a></div>
<div class="c"><img src="${WORK}caps.webp" alt="${esc(K.capsAlt)}" width="576" height="460" loading="lazy"><div><p>${esc(K.caps)}</p><a class="seam go2" href="#tool">${esc(K.capsLink)}</a></div></div>
</div>
</section>

<section class="tool" id="tool">
<div class="a w"><h2>${esc(Z.title)}</h2><div class="tabs" id="pieces" role="group" aria-label="${esc(Z.piece)}">${Z.pieces.map(([k, t, say], i) => pick(k, esc(t), !i, ` data-say="${esc(say)}"`)).join('')}</div></div>
<div class="glass"><canvas id="win" aria-hidden="true"></canvas><button class="btn" id="far" type="button">${esc(Z.far)}</button></div>
<form class="try w" id="try">
<div><label for="name">${esc(Z.type)}</label><input id="name" maxlength="16" autocomplete="off" spellcheck="false" placeholder="${esc(Z.sample)}" dir="auto"></div>
<div role="group" aria-labelledby="lc"><span class="lab" id="lc">${esc(Z.cloth)}</span><div class="sw" id="cloths">${cloth(Z.cloths, 1)}</div></div>
<div role="group" aria-labelledby="lt"><span class="lab" id="lt">${esc(Z.thread)}</span><div class="sw" id="threads">${cloth(Z.threads, 0)}</div></div>
<a class="btn" id="send" ${wa(lang, 'embroidery')}>${esc(Z.send)}</a>
<p class="note">${esc(Z.note)}</p>
</form>
</section>

<section class="tail light" id="tailoring">
<div class="w g">
<div class="a"><h2>${esc(A.title)}</h2><p>${esc(A.text)}</p></div>
<div class="hem"><canvas id="hem" aria-hidden="true"></canvas></div>
<form class="cut" id="cut"><label for="cm">${esc(A.label)}</label><output id="cmout" for="cm">4 ${esc(A.cm)}</output><div class="tape"><ol aria-hidden="true">${Array.from({ length: 13 }, (_, i) => `<li>${i}</li>`).join('')}</ol><input type="range" id="cm" min="0" max="12" step="0.5" value="4"></div><a class="btn" id="cut-send" ${wa(lang, '', fill(h.say.hem, { n: 4 }))}>${esc(A.send)}</a><p class="note">${esc(A.note)}</p></form>
</div>
<ul id="jobs" class="w">${A.jobs.map((j) => `<li><a class="job seam" ${wa(lang, '', fill(h.say.job, { j }))}>${esc(j)}</a></li>`).join('')}</ul>
<img src="${WORK}alterations-denim.webp" alt="${esc(A.photoAlt)}" width="1400" height="788" loading="lazy">
</section>

${visitScene(lang)}

${contactScene(lang)}

${questions(h.questions, h.faq)}
</main>`;
}
