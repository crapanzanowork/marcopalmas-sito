#!/usr/bin/env node
// Costruisce il sito statico in docs/ (italiano alla radice, inglese in /en/).
// Uso:  node build.js            (anteprima su github.io, non indicizzata)
//       SITE_URL=https://marcopalmas.it NOINDEX=0 node build.js   (al lancio sul dominio)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { T, links, wa, WA, EMAIL, articlesEn, articleTopics } = require('./src/content');
const { legal, UPDATED } = require('./src/legal');

const SITE_URL = (process.env.SITE_URL || 'https://crapanzanowork.github.io/marcopalmas-sito').replace(/\/$/, '');
const NOINDEX = process.env.NOINDEX !== '0';
const OUT = path.join(__dirname, 'docs'), SRC = path.join(__dirname, 'src');
const VER = crypto.createHash('md5').update(fs.readFileSync(SRC + '/css/site.css') + fs.readFileSync(SRC + '/js/site.js')).digest('hex').slice(0, 8);

/* ---------- utilità ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (h) => String(h).replace(/<[^>]+>/g, '');
const write = (p, c) => { fs.mkdirSync(path.dirname(path.join(OUT, p)), { recursive: true }); fs.writeFileSync(path.join(OUT, p), c); };
const copyDir = (a, b) => { fs.mkdirSync(b, { recursive: true }); for (const f of fs.readdirSync(a)) { if (f.startsWith('._') || f === '.DS_Store') continue; const s = path.join(a, f), d = path.join(b, f); fs.statSync(s).isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d); } };
const rm = (p) => { if (fs.existsSync(p)) for (const f of fs.readdirSync(p)) fs.rmSync(path.join(p, f), { recursive: true, force: true }); };

/* ---------- indirizzi: pagina -> cartella, per lingua ---------- */
const DIRS = {
  card: { it: '', en: 'en' }, home: { it: 'sito', en: 'en/sito' }, about: { it: 'chi-sono', en: 'en/about' },
  paths: { it: 'percorsi', en: 'en/courses' }, blog: { it: 'pause', en: 'en/pauses' }, contact: { it: 'contatti', en: 'en/contact' },
  solidale: { it: 'percorsi/solidale', en: 'en/courses/solidale' }, privacy: { it: 'privacy', en: 'en/privacy' },
  cookie: { it: 'cookie', en: 'en/cookie' }, terms: { it: 'termini', en: 'en/terms' },
};
const rel = (from, to) => { const f = from ? from.split('/') : [], t = to ? to.split('/') : []; let i = 0; while (i < f.length && i < t.length && f[i] === t[i]) i++; const parts = [...Array(f.length - i).fill('..'), ...t.slice(i)]; return parts.length ? parts.join('/') + '/' : './'; };
const P = (id, lang) => (DIRS[id][lang] ? DIRS[id][lang] + '/' : '');
const depth = (from) => (from ? from.split('/').length : 0);
const asset = (from, f) => '../'.repeat(depth(from)) + 'assets/' + f;
const ctx = (lang, from) => ({
  to: (id, extra = '') => rel(from, DIRS[id][lang]) + extra,
  go: (key) => { const [id, h] = key.split('#'); return rel(from, DIRS[id][lang]) + (h ? '#' + h : ''); },
  art: (slug) => rel(from, (lang === 'it' ? DIRS.blog.it + '/' : DIRS.blog.en + '/') + slug),
  a: (f) => asset(from, f),
  root: '../'.repeat(depth(from)) || './',
});

/* ---------- icone ---------- */
const svg = (d, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  home: svg('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>'),
  user: svg('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.6 3.8-5.6 7.5-5.6s6.7 2 7.5 5.6"/>'),
  paths: svg('<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z"/>'),
  blog: svg('<path d="M5 4.5h10.5a2 2 0 0 1 2 2V19.5H7a2 2 0 0 1-2-2z"/><path d="M17.5 8H19v11.5h-1.5"/><path d="M8.5 9h6M8.5 12.5h6"/>'),
  chat: svg('<path d="M4 5.5h16v11H11l-4.5 3.5v-3.5H4z"/><path d="M8 9.5h8M8 12.5h5"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>', 'sun'),
  moon: svg('<path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2z"/>', 'moon'),
  note: svg('<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>', 'note-ic'),
  arrow: svg('<path d="M4 12h15M13 6l6 6-6 6"/>', 'arrow'),
  share: svg('<circle cx="6" cy="12" r="2.6"/><circle cx="17.5" cy="5.5" r="2.6"/><circle cx="17.5" cy="18.5" r="2.6"/><path d="m8.3 10.7 7-4M8.3 13.3l7 4"/>'),
  dl: svg('<path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/>'),
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
  ig: svg('<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6" fill="currentColor"/>'),
  yt: svg('<rect x="3" y="5.5" width="18" height="13" rx="4"/><path d="m10.2 9.4 4.6 2.6-4.6 2.6z" fill="currentColor"/>'),
  mail: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7.5 7.5 5.8 7.5-5.8"/>'),
  wa: svg('<path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z"/><path d="M9 8.6c.2-.4.5-.4.8-.3.3.6.6 1.2.8 1.6-.1.4-.4.7-.7 1 .6 1.2 1.6 2 2.9 2.6.3-.3.5-.6.8-.8.4 0 1 .4 1.6.7.1.3 0 .7-.4 1.1-.6.6-1.4.7-2.4.3-2.3-.9-4-2.7-4.7-4.7-.2-.6-.2-1.1.1-1.5z"/>'),
  clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  go: svg('<path d="M7 17 17 7M8 7h9v9"/>', 'go'),
  globe: svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.4 5.3 3.4 8.5s-1 6.1-3.4 8.5c-2.4-2.4-3.4-5.3-3.4-8.5s1-6.1 3.4-8.5z"/>'),
};
const markPath = fs.readFileSync(SRC + '/assets/mark-path.txt', 'utf8').trim();
const brandMark = `<svg viewBox="56 56 1488 1488" aria-hidden="true"><path fill="var(--sage)" fill-rule="evenodd" d="${markPath}"/></svg>`;

/* ---------- articoli ---------- */
const MONTHS = { gennaio: 1, febbraio: 2, marzo: 3, aprile: 4, maggio: 5, giugno: 6, luglio: 7, agosto: 8, settembre: 9, ottobre: 10, novembre: 11, dicembre: 12 };
const ART = JSON.parse(fs.readFileSync(SRC + '/articles/articles.json', 'utf8')).map((a) => {
  let iso = a.date; if (!iso) { const m = a.byline.match(/(\d{1,2})\s+([a-zà]+)\s+(\d{4})/i); iso = `${m[3]}-${String(MONTHS[m[2].toLowerCase()]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`; }
  const cover = a.cover.replace(/\.png$/, '.jpg');
  return { ...a, iso, cover, topics: articleTopics[a.slug] || ['stress'], mins: Math.max(2, Math.round(a.words / 200)) };
}).sort((x, y) => y.iso.localeCompare(x.iso));
const EN_BODY = {};
ART.forEach((a) => { const f = SRC + '/articles/en/' + a.slug + '.html'; if (fs.existsSync(f)) EN_BODY[a.slug] = fs.readFileSync(f, 'utf8').trim(); });
const fmtDate = (iso, lang) => new Date(iso + 'T12:00:00').toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const aTitle = (a, lang) => lang === 'it' ? a.title : articlesEn[a.slug].title;
const aDek = (a, lang) => lang === 'it' ? a.dek || a.desc : articlesEn[a.slug].dek;
const TOPIC_IMG = { stress: 'img/pannello-stress-mindfulness.jpg', sport: 'img/pannello-sport-performance.jpg', nurse: 'img/pannello-infermieristica.jpg', life: 'img/pannello-vita-reale.jpg' };
const TOPICS = ['stress', 'sport', 'nurse', 'life'];

/* ---------- guscio della pagina ---------- */
function layout({ lang, id, dir, nav, title, desc, body, og, type = 'website', jsonld, alt, noFooter }) {
  const t = T[lang], c = ctx(lang, dir), other = lang === 'it' ? 'en' : 'it';
  const altHref = alt ? rel(dir, alt[other]) : c.to('card');
  const full = (d) => SITE_URL + '/' + (d ? d + '/' : '');
  const fullTitle = title === t.title ? title : `${title} · ${t.name}`;
  const MPt = { lang, t: { ...t.ui }, };
  const tools = `<div class="tools" role="group" aria-label="${esc(t.ui.tools)}">
    <a class="tool" id="btn-lang" href="${altHref}" hreflang="${other}" lang="${other}" data-full title="${esc(t.ui.langLabel)}" aria-label="${esc(t.ui.langLabel)}">${other.toUpperCase()}</a>
    <button class="tool" id="btn-theme" type="button" aria-pressed="true" aria-label="${esc(t.ui.lightOn)}" title="${esc(t.ui.lightOn)}">${I.sun}${I.moon}</button>
    <button class="tool" id="btn-music" type="button" aria-pressed="false" aria-label="${esc(t.ui.musicOff)}" title="${esc(t.ui.musicOff)}">${I.note}<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>
  </div>`;
  const dockItems = [['home', 'home', I.home, t.nav.home, c.to('home')], ['about', 'about', I.user, t.nav.about, c.to('about')], ['paths', 'paths', I.paths, t.nav.paths, c.to('paths')], ['blog', 'blog', I.blog, t.nav.blog, c.to('blog')], ['contact', 'contact', '<span class="live" aria-hidden="true"></span>', t.nav.write, c.to('contact')]];
  const dock = `<nav class="dock" id="dock" aria-label="${esc(t.ui.menu)}"><ul>${dockItems.map(([k, n, ic, lb, h]) => `<li${k === 'contact' ? ' class="cta"' : ''}><a href="${h}" data-path="${P(k, lang)}" data-nav="${n}"${nav === n ? ' aria-current="page"' : ''}>${ic}<span>${esc(lb)}</span></a></li>`).join('')}<li class="ind" aria-hidden="true"></li></ul></nav>`;
  const cs = t.consent;
  const consent = `<div class="cons" id="consent" role="dialog" aria-modal="true" aria-labelledby="c-title" hidden><div class="box">
    <h2 id="c-title">${esc(cs.title)}</h2><p>${esc(cs.lead)}</p><p>${esc(cs.music)}</p>
    <div class="opts">
      <label class="opt"><span><b>${esc(cs.necessary)}</b><span>${esc(cs.necessaryText)}</span></span><input class="sw" type="checkbox" checked disabled></label>
      <label class="opt"><span><b>${esc(cs.prefs)}</b><span>${esc(cs.prefsText)}</span></span><input class="sw" id="c-prefs" type="checkbox" checked></label>
      <label class="opt"><span><b>${esc(cs.third)}</b><span>${esc(cs.thirdText)}</span></span><input class="sw" id="c-third" type="checkbox"></label>
    </div>
    <p class="tl-links">${esc(cs.terms)} <a href="${c.to('terms')}" data-path="${P('terms', lang)}" data-full target="_blank">${esc(cs.termsLink)}</a> ${esc(cs.and)} <a href="${c.to('privacy')}" data-path="${P('privacy', lang)}" data-full target="_blank">${esc(cs.privacyLink)}</a> · <a href="${c.to('cookie')}" data-path="${P('cookie', lang)}" data-full target="_blank">${esc(cs.cookieLink)}</a>.</p>
    <div class="btns"><button class="btn lg full" id="c-all" type="button">${esc(cs.acceptAll)}</button>
      <div class="row"><button class="btn ghost" id="c-none" type="button">${esc(cs.reject)}</button><button class="btn ghost" id="c-custom" type="button">${esc(cs.customize)}</button><button class="btn ghost" id="c-save" type="button" hidden>${esc(cs.accept)}</button></div></div>
  </div></div>`;
  const foot = noFooter ? '' : footer(lang, dir);
  const ld = jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : '';
  const hreflangs = alt ? `<link rel="alternate" hreflang="it" href="${full(alt.it)}"><link rel="alternate" hreflang="en" href="${full(alt.en)}"><link rel="alternate" hreflang="x-default" href="${full(alt.it)}">` : '';
  return `<!doctype html>
<html lang="${lang}" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#ededE8">
${NOINDEX ? '<meta name="robots" content="noindex,nofollow">' : ''}
<link rel="canonical" href="${full(dir)}">
${hreflangs}
<meta property="og:type" content="${type}"><meta property="og:site_name" content="${esc(t.name)}"><meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${full(dir)}">
<meta property="og:image" content="${SITE_URL}/assets/img/${og || 'og.jpg'}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${c.root}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${c.a('fonts/HankenGrotesk-Variable.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${c.a('css/site.css')}?v=${VER}">
<script>(function(){try{var m=sessionStorage.getItem('mp.theme')||localStorage.getItem('mp.theme');if(!m)m=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=m;document.documentElement.classList.add('js')}catch(e){}})()</script>
${ld}
</head>
<body data-nav="${nav}">
<a class="skip" href="#main">${esc(t.ui.skip)}</a>
<div class="aura" aria-hidden="true"><i></i><i></i><i></i></div><div class="glow" aria-hidden="true"></div><div class="progress" id="progress" aria-hidden="true"></div>
<header class="bar"><a class="brand" href="${c.to('card')}" data-path="${P('card', lang)}" aria-label="${esc(t.name)}">${brandMark}<span>Marco Palmas<small>${esc(lang === 'it' ? 'Mindfulness' : 'Mindfulness')}</small></span></a>${tools}</header>
<div id="page" data-nav="${nav}" data-root="${c.root}"><main id="main">${body}</main>${foot}</div>
${dock}
${consent}
<div class="sug" id="sug" role="region" aria-label="${esc(t.ui.langLabel)}" hidden><span>${esc(t.ui.suggestEn.replace('English', other === 'en' ? 'English' : 'italiano'))}</span><a class="btn" href="${altHref}" data-full hreflang="${other}">${esc(t.ui.suggestYes)}</a><button class="btn ghost" id="sug-no" type="button">${esc(t.ui.suggestNo)}</button></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script>window.MP=${JSON.stringify(MPt)}</script>
<script src="${c.a('js/site.js')}?v=${VER}" defer></script>
</body></html>`;
}

function footer(lang, dir) {
  const t = T[lang], c = ctx(lang, dir);
  return `<footer class="foot"><div class="wrap">
    <div class="fgrid">
      <div><a class="brand" href="${c.to('card')}">${brandMark}<span>Marco Palmas<small>${esc(t.tagline.split(' · ')[1])}</small></span></a><p class="muted" style="margin-top:1rem;max-width:34ch">${esc(t.footer.about)}</p></div>
      <div><h4>${esc(t.footer.explore)}</h4><ul><li><a href="${c.to('home')}">${esc(t.nav.home)}</a></li><li><a href="${c.to('about')}">${esc(t.nav.about)}</a></li><li><a href="${c.to('paths')}">${esc(t.nav.paths)}</a></li><li><a href="${c.to('blog')}">${esc(t.nav.blog)}</a></li><li><a href="${c.to('contact')}">${esc(t.nav.write)}</a></li></ul></div>
      <div><h4>${esc(t.footer.follow)}</h4><ul><li><a href="${links.instagram}" target="_blank" rel="noopener">Instagram</a></li><li><a href="${links.youtube}" target="_blank" rel="noopener">YouTube</a></li><li><a href="${wa(t.home.waMsg)}" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="${links.email}">Email</a></li></ul></div>
      <div><h4>${esc(t.footer.legal)}</h4><ul><li><a href="${c.to('privacy')}">${esc(t.footer.privacy)}</a></li><li><a href="${c.to('cookie')}">${esc(t.footer.cookie)}</a></li><li><a href="${c.to('terms')}">${esc(t.footer.terms)}</a></li><li><button class="btnlink" type="button" data-consent-open>${esc(t.ui.cookieManage)}</button></li></ul></div>
    </div>
    <div class="fbot"><span>© 2026 Marco Palmas. ${esc(t.footer.rights)}</span><span>${esc(t.footer.note)}</span></div>
  </div></footer>`;
}

/* ---------- componenti ---------- */
const cta = (lang, msg, label, cls = 'wa', extra = '') => `<a class="btn ${cls} mag" href="${wa(msg)}" target="_blank" rel="noopener" ${extra}>${I.wa}<span>${esc(label)}</span></a>`;
const postCard = (a, lang, c, d = 0) => {
  const t = T[lang];
  return `<a class="post tilt rv" style="--d:${d}s" href="${c.art(a.slug)}" data-topics="${a.topics.join(' ')}" data-i="${ART.indexOf(a)}" data-slug="${a.slug}" data-text="${esc((aTitle(a, lang) + ' ' + aDek(a, lang)).toLowerCase())}">
    <div class="im"><img src="${c.a('img/' + a.cover)}" alt="" loading="lazy" width="1300" height="750"></div>
    <div class="tx"><span class="meta">${esc(t.topics[a.topics[0]].name)} · ${fmtDate(a.iso, lang)}</span><h3>${esc(aTitle(a, lang))}</h3><p>${esc(aDek(a, lang))}</p><span class="more">${esc(t.ui.readMore)} →</span></div></a>`;
};
const head = (eyebrow, title, lead, extra = '') => `<div class="head rv"><p class="eyebrow">${eyebrow}</p><h2>${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}${extra}</div>`;
const closing = (lang, c, eyebrow, title, text, msg) => { const t = T[lang]; return `<section class="sec close"><div class="wrap rv"><p class="eyebrow" style="justify-content:center">${eyebrow}</p><h2>${title}</h2><p class="lead" style="margin:0 auto 2rem">${text}</p><div class="row">${cta(lang, msg, t.ui.whatsapp, 'wa lg')}<a class="btn ghost lg mag" href="${links.email}">${I.mail}<span>${esc(t.ui.email)}</span></a></div></div></section>`; };

/* ---------- pagine ---------- */
function pageCard(lang) {
  const t = T[lang], dir = DIRS.card[lang], c = ctx(lang, dir), k = t.card, latest = ART[0];
  const body = `<section class="cardpage"><div class="bc">
    <div class="photo rv"><img src="${c.a('img/marco-avatar.jpg')}" srcset="${c.a('img/marco-avatar.jpg')} 360w, ${c.a('img/marco-ritratto.jpg')} 900w" sizes="230px" alt="Marco Palmas" width="360" height="360"></div>
    <h1 class="rv" style="--d:.05s">Marco Palmas</h1>
    <p class="role rv" style="--d:.1s">${esc(t.role)}</p>
    <p class="quote rv" style="--d:.15s">“${esc(k.quote)}”</p>
    <div class="actions rv" style="--d:.2s">
      <a class="btn lg full mag" href="${c.to('home')}">${esc(t.ui.enter)}${I.arrow}</a>
      <div class="two"><a class="btn ghost" href="${c.root}marco-palmas.vcf" download="Marco-Palmas.vcf" data-vcard data-full>${I.dl}<span>${esc(t.ui.saveContact)}</span></a>
      <button class="btn ghost" type="button" data-share-contact data-vcf="${c.root}marco-palmas.vcf" data-url="${SITE_URL}/${lang === 'en' ? 'en/' : ''}" data-text="${esc(t.role)}">${I.share}<span>${esc(t.ui.share)}</span></button></div>
    </div>
    <div class="links">
      <a class="lk rv" style="--d:.25s" href="${wa(k.waMsg)}" target="_blank" rel="noopener">${I.wa}<span>${esc(t.ui.whatsapp)}</span>${I.go}</a>
      <a class="lk rv" style="--d:.3s" href="${c.to('paths')}">${I.paths}<span>${esc(k.paths)}</span>${I.go}</a>
      <a class="lk rv latest" style="--d:.35s" href="${c.art(latest.slug)}"><img src="${c.a('img/' + latest.cover)}" alt="" width="62" height="62"><span><small>${esc(k.latest)}</small>${esc(aTitle(latest, lang))}</span>${I.go}</a>
      <a class="lk rv" style="--d:.4s" href="${c.to('blog')}">${I.blog}<span>${esc(k.blog)}</span>${I.go}</a>
      <a class="lk rv" style="--d:.45s" href="${links.instagram}" target="_blank" rel="noopener">${I.ig}<span>${esc(k.instagram)}</span>${I.go}</a>
      <a class="lk rv" style="--d:.5s" href="${links.youtube}" target="_blank" rel="noopener">${I.yt}<span>${esc(k.youtube)}</span>${I.go}</a>
      <a class="lk rv" style="--d:.55s" href="${links.email}">${I.mail}<span>${esc(t.ui.email)}</span>${I.go}</a>
    </div>
    <div class="legalrow"><a href="${c.to('privacy')}">${esc(t.footer.privacy)}</a><a href="${c.to('cookie')}">${esc(t.footer.cookie)}</a><a href="${c.to('terms')}">${esc(t.footer.terms)}</a><button type="button" data-consent-open>${esc(t.ui.cookieManage)}</button></div>
  </div></section>`;
  return layout({ lang, id: 'card', dir, nav: 'card', title: t.title, desc: t.desc, body, alt: DIRS.card, noFooter: true, og: 'og.jpg',
    jsonld: { '@context': 'https://schema.org', '@type': 'Person', name: 'Marco Palmas', jobTitle: t.role, url: SITE_URL + '/', image: SITE_URL + '/assets/img/marco-ritratto.jpg', sameAs: [links.instagram, links.youtube], telephone: '+' + WA, email: EMAIL } });
}

function pageHome(lang) {
  const t = T[lang], h = t.home, dir = DIRS.home[lang], c = ctx(lang, dir), tk = [...h.ticker, ...h.ticker];
  const body = `
  <section class="hero"><div class="wrap grid">
    <div><p class="eyebrow rv">${esc(h.eyebrow)}</p><h1 class="rv" style="--d:.05s">${h.h1}</h1><p class="lead rv" style="--d:.12s">${esc(h.lead)}</p>
      <div class="row rv" style="--d:.2s">${cta(lang, h.waMsg, h.cta1, 'wa lg')}<a class="btn ghost lg mag" href="${c.to('paths')}">${esc(h.cta2)}${I.arrow}</a></div></div>
    <div class="stage rv" style="--d:.1s"><div class="arch"><img src="${c.a('img/hero.jpg')}" alt="${esc(lang === 'it' ? 'Marco Palmas in meditazione davanti a una cascata' : 'Marco Palmas meditating in front of a waterfall')}" width="1086" height="1448" fetchpriority="high"></div>
      <button class="orbchip" type="button" data-orb aria-label="${esc(t.ui.breathe)}"><span>${esc(t.ui.breathe)}<small>${esc(t.ui.tapOrb)}</small></span></button></div>
  </div></section>
  <a class="scrollhint" href="#start" aria-label="${esc(t.ui.scroll)}"><span>${esc(t.ui.scroll)}</span>${svg('<path d="M12 5v14M6 13l6 6 6-6"/>')}</a>
  <div class="tick" id="start" aria-hidden="true"><div>${tk.map((w) => `<span>${esc(w)}</span>`).join('')}</div></div>

  <section class="sec"><div class="wrap">${head(esc(h.forEyebrow), h.forTitle, '')}
    <div class="for">${h.forCards.map((f, i) => `<article class="fc tilt rv" style="--d:${i * .1}s"><span class="num">0${i + 1}</span><h3>${esc(f.t)}</h3><p class="muted">${esc(f.p)}</p><a class="link" href="${c.go(f.href)}">${esc(f.cta)}${I.arrow}</a></article>`).join('')}</div></div></section>

  <section class="sec" style="padding-top:0"><div class="wrap">${head(esc(h.stepsEyebrow), h.stepsTitle, esc(h.stepsLead))}
    <div class="ladder">${h.steps.map((s, i) => `<article class="stp tilt rv" style="--d:${i * .12}s"><span class="tag">${esc(s.tag)}</span><h3>${esc(s.t)}</h3><p class="muted">${esc(s.p)}</p><span class="n">0${i + 1}</span></article>`).join('')}</div>
    <div class="row rv" style="margin-top:2rem">${cta(lang, h.stepsMsg, h.stepsCta, 'wa lg')}<a class="link" href="${c.to('paths')}">${esc(t.nav.paths)}${I.arrow}</a></div></div></section>

  <section class="sec" style="padding-block:0"><div class="wrap"><div class="stats">${h.stats.map((s) => `<div class="stat rv"><b data-count="${s.n}" data-suffix="${s.s}">${s.n}${s.s}</b><span>${esc(s.l)}</span></div>`).join('')}</div></div></section>

  <section class="sec"><div class="forest"><div class="wrap sec"><div class="story">
    <div class="pic rv"><img src="${c.a('img/marco-ritratto.jpg')}" alt="Marco Palmas" loading="lazy" width="900" height="900"></div>
    <div class="rv" style="--d:.1s"><p class="eyebrow">${esc(h.storyEyebrow)}</p><h2 style="margin-bottom:1.4rem">${h.storyTitle}</h2><blockquote>${esc(h.story)}</blockquote><div class="row"><a class="btn mag" href="${c.to('about')}">${esc(h.storyCta)}${I.arrow}</a><a class="btn ghost mag" href="${wa(t.about.ctaMsg)}" target="_blank" rel="noopener">${I.wa}<span>${esc(t.ui.whatsapp)}</span></a></div></div>
  </div></div></div></section>

  <section class="sec" style="padding-top:0"><div class="wrap">${head(esc(h.topicsEyebrow), h.topicsTitle, '')}
    <div class="topics">${TOPICS.map((k, i) => { const tp = t.topics[k]; return `<a class="tp tilt rv" style="--d:${(i % 2) * .1}s" href="${c.to('blog')}#${k}"><img src="${c.a(TOPIC_IMG[k])}" alt="" loading="lazy" width="1300" height="813"><div><small>0${i + 1}</small><h3>${esc(tp.name)}</h3><q>${esc(tp.quote)}</q><em>${esc(tp.by)}</em></div></a>`; }).join('')}</div></div></section>

  <section class="sec" style="padding-top:0"><div class="wrap"><div class="head split rv"><div><p class="eyebrow">${esc(h.latestEyebrow)}</p><h2>${h.latestTitle}</h2></div><a class="link" href="${c.to('blog')}">${esc(h.latestAll)}${I.arrow}</a></div>
    <div class="posts">${ART.slice(0, 3).map((a, i) => postCard(a, lang, c, i * .1)).join('')}</div></div></section>

  <section class="sec" style="padding-top:0"><div class="wrap" style="display:grid;gap:clamp(14px,2vw,26px)">
    <div class="band mist rv"><p class="eyebrow">${esc(h.nurseEyebrow)}</p><h2>${h.nurseTitle}</h2><p>${esc(h.nurseText)}</p><div class="row">${cta(lang, h.nurseMsg, h.nurseCta, 'wa')}<a class="btn ghost mag" href="${c.go('paths#sanita')}">${esc(t.nav.paths)}${I.arrow}</a></div></div>
    <div class="band sage rv"><p class="eyebrow">${esc(h.solEyebrow)}</p><h2>${h.solTitle}</h2><p>${esc(h.solText)}</p><div class="row"><a class="btn mag" href="${c.to('solidale')}">${esc(h.solCta)}${I.arrow}</a></div></div></div></section>

  <section class="sec" style="padding-top:0"><div class="wrap news"><div class="rv"><p class="eyebrow">${esc(h.newsEyebrow)}</p><h2 style="margin-bottom:1rem">${h.newsTitle}</h2><p class="lead">${esc(h.newsText)}</p></div>
    ${newsletter(lang)}</div></section>
  ${closing(lang, c, esc(h.closeEyebrow), h.closeTitle, esc(h.closeText), h.waMsg)}`;
  return layout({ lang, id: 'home', dir, nav: 'home', title: t.title, desc: t.desc, body, alt: DIRS.home,
    jsonld: { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Marco Palmas', url: SITE_URL + '/', inLanguage: lang } });
}

function newsletter(lang) {
  const t = T[lang];
  return `<div class="formbox rv" data-newsletter data-src="${links.brevo}" style="--d:.1s"><div data-nl-ui><p class="small" style="margin-bottom:1rem">${esc(t.ui.formNote)}</p>
    <button class="btn full" type="button" data-nl-go>${I.mail}<span>${esc(t.ui.loadForm)}</span></button>
    <p class="small" data-nl-msg hidden style="margin-top:1rem">${esc(t.ui.thirdBlocked)}</p><button class="btn sage full" type="button" data-nl-enable hidden style="margin-top:.6rem">${esc(t.ui.thirdEnable)}</button></div></div>`;
}

function pageAbout(lang) {
  const t = T[lang], a = t.about, dir = DIRS.about[lang], c = ctx(lang, dir);
  const ps = (arr) => arr.map((p) => `<p>${p}</p>`).join('');
  const body = `
  <section class="phero"><div class="wrap"><p class="eyebrow rv">${esc(a.eyebrow)}</p><h1 class="rv" style="--d:.05s">${a.h1}</h1></div></section>
  <section class="sec" style="padding-top:20px"><div class="wrap two">
    <div class="sticky rv"><div class="portrait"><img src="${c.a('img/marco-ritratto.jpg')}" alt="Marco Palmas" width="900" height="900"></div>
      <div class="row" style="margin-top:1.2rem">${cta(lang, a.ctaMsg, t.ui.whatsapp, 'wa')}<a class="btn ghost" href="${c.to('contact')}">${esc(t.nav.write)}</a></div></div>
    <div class="prose rv" style="--d:.1s"><p class="lead" style="max-width:none;color:var(--ink)">${esc(a.lead)}</p>${ps(a.story)}
      <div class="bigpull"><small>${esc(a.pullH)}</small><p>${esc(a.pull)}</p></div>${ps(a.story2)}
      <h2>${esc(a.mindH)}</h2>${ps(a.mind)}<h2>${esc(a.sportH)}</h2>${ps(a.sport)}<h2>${esc(a.lifeH)}</h2>${ps(a.life)}</div>
  </div></section>
  <section class="sec" style="padding-top:0"><div class="wrap">${head(esc(a.titlesEyebrow), a.titlesTitle, '')}
    <ol class="tl">${a.titles.map((x, i) => `<li class="rv" style="--d:${i * .06}s"><span class="y">${x.y}</span><div><div class="t">${esc(x.t)}</div><div class="o">${esc(x.o)}</div><div class="d">${esc(x.d)}</div></div></li>`).join('')}</ol></div></section>
  ${closing(lang, c, esc(a.eyebrow), a.ctaTitle, esc(a.ctaText), a.ctaMsg)}`;
  return layout({ lang, id: 'about', dir, nav: 'about', title: a.metaTitle, desc: a.desc, body, alt: DIRS.about, og: 'marco-ritratto.jpg' });
}

function pagePaths(lang) {
  const t = T[lang], p = t.paths, h = t.home, dir = DIRS.paths[lang], c = ctx(lang, dir), m = p.mbsr;
  const body = `
  <section class="phero"><div class="wrap"><p class="eyebrow rv">${esc(p.eyebrow)}</p><h1 class="rv" style="--d:.05s">${p.h1}</h1><p class="lead rv" style="--d:.1s;margin-bottom:1.8rem">${esc(p.lead)}</p>
    <div class="row rv" style="--d:.15s">${cta(lang, p.ctaMsg, p.cta, 'wa lg')}</div>
    <div class="chips rv" style="--d:.2s">${p.anchors.map(([k, l]) => `<a class="chip" href="#${k}">${esc(l)}</a>`).join('')}</div></div></section>
  <section class="sec" style="padding-top:20px"><div class="wrap"><h2 class="rv" style="margin-bottom:clamp(24px,4vw,50px);max-width:20ch">${esc(p.pathsH)}</h2>
    <div class="ladder">${h.steps.map((s, i) => `<article class="stp tilt rv" style="--d:${i * .12}s"><span class="tag">${esc(s.tag)}</span><h3>${esc(s.t)}</h3><p class="muted">${esc(s.p)}</p><span class="n">0${i + 1}</span></article>`).join('')}</div></div></section>

  <section class="sec" id="mbsr" style="padding-top:0"><div class="wrap"><div class="feat" style="border:0;padding-top:0">
    <div class="rv"><p class="eyebrow">${esc(m.tag)}</p><h2 style="margin-bottom:1.2rem">${esc(m.h)}</h2><p>${esc(m.p)}</p>
      <div class="how">${m.how.map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div>
      <p class="muted"><b style="color:var(--ink)">${esc(m.origin)}.</b> ${esc(m.originText)}</p>
      <div class="row" style="margin-top:1.4rem">${cta(lang, p.ctaMsg, p.cta, 'wa')}<a class="link" href="${links.review}" target="_blank" rel="noopener">${esc(m.review)}${I.go}</a></div></div>
    <div class="vis rv tilt" style="--d:.1s"><img src="${c.a('img/pannello-stress-mindfulness.jpg')}" alt="" loading="lazy"></div></div>

    <div class="feat" id="sanita"><div class="vis rv tilt"><img src="${c.a('img/pannello-infermieristica.jpg')}" alt="" loading="lazy"></div>
      <div class="rv" style="--d:.1s"><p class="eyebrow">${esc(p.sanita.eyebrow)}</p><h2 style="margin-bottom:1.2rem">${esc(p.sanita.h)}</h2><p>${esc(p.sanita.p)}</p>
      <div class="row">${cta(lang, p.sanita.msg, p.sanita.cta, 'wa')}<a class="link" href="${c.art('burnout-in-sanita')}">${esc(p.sanita.read)}${I.arrow}</a></div></div></div>

    <div class="feat" id="sport"><div class="rv"><p class="eyebrow">${esc(p.sport.eyebrow)}</p><h2 style="margin-bottom:1.2rem">${p.sport.h}</h2><p>${esc(p.sport.p)}</p>
      <div class="qbox"><q>${esc(p.sport.quote)}</q><em>${esc(p.sport.quoteBy)}</em></div>
      <div class="row">${cta(lang, p.sport.msg, p.sport.cta, 'wa')}<a class="link" href="${c.art('nella-testa-di-un-portiere')}">${esc(p.sport.read)}${I.arrow}</a></div></div>
      <div class="vis rv tilt" style="--d:.1s"><img src="${c.a('img/pannello-sport-performance.jpg')}" alt="" loading="lazy"></div></div></div></section>

  <section class="sec" id="consulenze" style="padding-top:0"><div class="wrap">${head(esc(p.consulenze.eyebrow), esc(p.consulenze.h), esc(p.consulenze.p))}
    <div class="cards3">${p.consulenze.items.map((x, i) => `<article class="cc tilt rv" style="--d:${i * .1}s"><h3>${esc(x.t)}</h3><p class="muted">${esc(x.p)}</p>${cta(lang, x.msg, p.consulenze.cta, 'wa')}</article>`).join('')}</div></div></section>

  <section class="sec" style="padding-top:0"><div class="wrap"><div class="band sage rv"><p class="eyebrow">${esc(p.solidale.eyebrow)}</p><h2>${esc(p.solidale.h)}</h2><p>${esc(p.solidale.p)}</p><div class="row"><a class="btn mag" href="${c.to('solidale')}">${esc(p.solidale.cta)}${I.arrow}</a></div></div></div></section>

  <section class="sec" id="faq" style="padding-top:0"><div class="wrap" style="max-width:860px"><h2 class="rv" style="margin-bottom:1.6rem">${esc(p.faqH)}</h2>${p.faq.map(([q, a], i) => `<details class="q rv" style="--d:${i * .05}s"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>
  ${closing(lang, c, esc(h.closeEyebrow), p.closeTitle, esc(p.closeText), p.ctaMsg)}`;
  return layout({ lang, id: 'paths', dir, nav: 'paths', title: p.metaTitle, desc: p.desc, body, alt: DIRS.paths, og: 'og.jpg' });
}

function pageSolidale(lang) {
  const t = T[lang], s = t.solidale, dir = DIRS.solidale[lang], c = ctx(lang, dir);
  const body = `
  <section class="phero"><div class="wrap"><p class="eyebrow rv">${esc(s.eyebrow)}</p><h1 class="rv" style="--d:.05s">${s.h1}</h1><p class="lead rv" style="--d:.1s">${esc(s.lead)}</p></div></section>
  <section class="sec" style="padding-top:20px"><div class="wrap" style="max-width:860px"><div class="prose"><h2 class="rv">${esc(s.listH)}</h2><ul class="rv">${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><h2 class="rv">${esc(s.dsaH)}</h2><p class="rv">${esc(s.dsa)}</p></div>
    <div class="band mist rv" style="margin-top:2.4rem"><h2 style="font-size:clamp(1.8rem,3.4vw,3rem)">${s.ctaTitle}</h2><div class="row">${cta(lang, s.msg, s.cta, 'wa')}<a class="btn ghost mag" href="${c.to('paths')}">${esc(s.back)}${I.arrow}</a></div></div></div></section>`;
  return layout({ lang, id: 'solidale', dir, nav: 'paths', title: s.title, desc: s.desc, body, alt: DIRS.solidale });
}

function pageBlog(lang) {
  const t = T[lang], b = t.blog, dir = DIRS.blog[lang], c = ctx(lang, dir);
  const body = `
  <section class="phero"><div class="wrap"><p class="eyebrow rv">${esc(b.eyebrow)}</p><h1 class="rv" style="--d:.05s">${b.h1}</h1><p class="lead rv" style="--d:.1s">${esc(b.lead)}</p>
    <div class="search rv" style="--d:.15s">${I.search}<input id="q" type="search" placeholder="${esc(t.ui.search)}" aria-label="${esc(t.ui.search)}" autocomplete="off"></div></div></section>
  <section class="sec" style="padding-top:0"><div class="wrap"><div class="stickychips"><div class="chips" style="margin:0"><button class="chip" type="button" data-filter="all" aria-pressed="true">${esc(t.ui.all)}</button>${TOPICS.map((k) => `<button class="chip" type="button" data-filter="${k}" aria-pressed="false">${esc(t.topics[k].name)}</button>`).join('')}</div></div>
    <div class="posts" data-posts data-index="${c.a('search.json')}">${ART.map((a, i) => postCard(a, lang, c, (i % 3) * .08)).join('')}</div><p class="rescount" aria-live="polite"></p><div class="empty" hidden><p>${esc(t.ui.noResults)}</p><div class="chips">${t.ui.tryWords.map((w) => `<button class="chip" type="button" data-try="${esc(w)}">${esc(w)}</button>`).join('')}</div></div></div></section>
  ${closing(lang, c, esc(t.home.closeEyebrow), b.ctaTitle, esc(b.ctaText), b.ctaMsg)}`;
  return layout({ lang, id: 'blog', dir, nav: 'blog', title: b.title, desc: b.desc, body, alt: DIRS.blog });
}

function pageArticle(a, lang) {
  const t = T[lang], dir = (lang === 'it' ? DIRS.blog.it + '/' : DIRS.blog.en + '/') + a.slug, c = ctx(lang, dir), main = a.topics[0];
  const idx = ART.findIndex((x) => x.slug === a.slug), prev = ART[idx + 1], next = ART[idx - 1];
  const related = ART.filter((x) => x.slug !== a.slug && x.topics.some((k) => a.topics.includes(k))).slice(0, 3);
  const ac = t.articleCta[main];
  const body = `
  <article><section class="art-hero"><div class="wrap"><p class="eyebrow rv"><a href="${c.to('blog')}#${main}" style="text-decoration:none">${esc(t.topics[main].name)}</a></p><h1 class="rv" style="--d:.05s">${esc(aTitle(a, lang))}</h1><p class="lead rv" style="--d:.1s">${esc(aDek(a, lang))}</p>
    <div class="byline rv" style="--d:.15s"><span>${esc(t.ui.by)} Marco Palmas</span><span>·</span><time datetime="${a.iso}">${fmtDate(a.iso, lang)}</time><span>·</span><span>${a.mins} ${esc(t.ui.min)}</span></div></div></section>
  <div class="wrap"><div class="cover rv"><img src="${c.a('img/' + a.cover)}" alt="" width="1300" height="750" fetchpriority="high"></div>
    <div class="art-grid"><div>${lang === 'en' && !EN_BODY[a.slug] ? `<p class="notice" role="note">${esc(t.ui.langNotice)}</p>` : ''}
      <div class="prose" data-art ${lang === 'en' && !EN_BODY[a.slug] ? 'lang="it"' : ''}>${lang === 'en' && EN_BODY[a.slug] ? EN_BODY[a.slug] : a.body}</div>
      <div class="share"><button class="btn ghost" type="button" data-share data-title="${esc(aTitle(a, lang))}" data-text="${esc(aDek(a, lang))}">${I.share}<span>${esc(t.ui.share)}</span></button>${cta(lang, `${lang === 'it' ? 'Ciao Marco, ho letto' : 'Hi Marco, I read'} «${aTitle(a, lang)}»`, t.ui.whatsapp, 'wa')}</div>
      <div class="endcta rv"><h3>${esc(ac.t)}</h3><p>${esc(ac.p)}</p><a class="btn mag" href="${c.go(ac.to)}">${esc(ac.cta)}${I.arrow}</a></div>
      <div class="pn">${prev ? `<a href="${c.art(prev.slug)}"><small>← ${esc(t.ui.prev)}</small>${esc(aTitle(prev, lang))}</a>` : '<span></span>'}${next ? `<a href="${c.art(next.slug)}"><small>${esc(t.ui.next)} →</small>${esc(aTitle(next, lang))}</a>` : '<span></span>'}</div></div>
      <aside class="toc" aria-label="${esc(t.ui.toc)}"><b>${esc(t.ui.toc)}</b><div id="toc-list"></div></aside></div></div></article>
  <section class="sec"><div class="wrap"><h2 class="rv" style="margin-bottom:2rem;font-size:clamp(1.8rem,3vw,2.8rem)">${esc(t.ui.related)}</h2><div class="posts">${related.map((x, i) => postCard(x, lang, c, i * .1)).join('')}</div></div></section>`;
  return layout({ lang, id: 'article', dir, nav: 'blog', title: aTitle(a, lang), desc: lang === 'it' ? a.desc : aDek(a, lang), body, type: 'article', og: a.cover,
    alt: { it: DIRS.blog.it + '/' + a.slug, en: DIRS.blog.en + '/' + a.slug },
    jsonld: { '@context': 'https://schema.org', '@type': 'Article', headline: aTitle(a, lang), datePublished: a.iso, author: { '@type': 'Person', name: 'Marco Palmas' }, image: SITE_URL + '/assets/img/' + a.cover, inLanguage: lang === 'en' && EN_BODY[a.slug] ? 'en' : 'it' } });
}

function pageContact(lang) {
  const t = T[lang], k = t.contact, dir = DIRS.contact[lang], c = ctx(lang, dir);
  const body = `
  <section class="phero"><div class="wrap"><p class="eyebrow rv">${esc(k.eyebrow)}</p><h1 class="rv" style="--d:.05s">${k.h1}</h1><p class="lead rv" style="--d:.1s">${esc(k.lead)}</p></div></section>
  <section class="sec" style="padding-top:10px"><div class="wrap"><div class="cgrid">
    <a class="cbtn main tilt rv" href="${wa(t.home.waMsg)}" target="_blank" rel="noopener">${I.wa.replace('class=""', 'class="i"')}<span><b>${esc(k.wa)}</b><span>${esc(k.waText)}</span></span></a>
    <a class="cbtn tilt rv" style="--d:.06s" href="${links.email}?subject=${encodeURIComponent(k.subject)}">${I.mail.replace('class=""', 'class="i"')}<span><b>${esc(k.mail)}</b><span>${esc(k.mailText)}</span></span></a>
    <a class="cbtn tilt rv" style="--d:.12s" href="${links.instagram}" target="_blank" rel="noopener">${I.ig.replace('class=""', 'class="i"')}<span><b>${esc(k.ig)}</b><span>${esc(k.igText)}</span></span></a>
    <a class="cbtn tilt rv" style="--d:.18s" href="${links.youtube}" target="_blank" rel="noopener">${I.yt.replace('class=""', 'class="i"')}<span><b>${esc(k.yt)}</b><span>${esc(k.ytText)}</span></span></a></div>
    <div class="bizcard rv"><img src="${c.a('img/marco-avatar.jpg')}" alt="" width="150" height="150"><div><h2 style="font-size:clamp(1.6rem,3vw,2.6rem);margin-bottom:.6rem">${esc(k.cardH)}</h2><p>${esc(k.cardText)}</p>
      <div class="row"><a class="btn" href="${c.root}marco-palmas.vcf" download="Marco-Palmas.vcf" data-vcard data-full>${I.dl}<span>${esc(t.ui.saveContact)}</span></a><button class="btn ghost" type="button" data-share-contact data-vcf="${c.root}marco-palmas.vcf" data-url="${SITE_URL}/${lang === 'en' ? 'en/' : ''}">${I.share}<span>${esc(t.ui.share)}</span></button></div></div></div>
    <div style="margin-top:clamp(30px,5vw,60px)">${newsletter(lang)}</div></div></section>`;
  return layout({ lang, id: 'contact', dir, nav: 'contact', title: k.title, desc: k.desc, body, alt: DIRS.contact });
}

function pageLegal(lang, key) {
  const t = T[lang], L = legal[lang][key], dir = DIRS[key][lang], c = ctx(lang, dir);
  const sec = (s) => `<h2>${s.h}</h2>${(s.p || []).map((p) => `<p>${p}</p>`).join('')}${s.ul ? `<ul>${s.ul.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}${s.table ? `<div class="scroll"><table class="tbl"><thead><tr>${s.table[0].map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${s.table.slice(1).map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}`;
  const body = `<section class="phero legal"><div class="wrap"><p class="eyebrow rv">${esc(t.footer.legal)}</p><h1 class="rv" style="--d:.05s">${esc(L.title)}</h1><p class="lead rv" style="--d:.1s;max-width:60ch">${esc(L.lead)}</p><p class="upd">${lang === 'it' ? 'Ultimo aggiornamento' : 'Last updated'}: ${UPDATED[lang]}</p></div></section>
  <section class="sec" style="padding-top:20px"><div class="wrap"><div class="prose">${L.sections.map(sec).join('')}${key === 'cookie' ? `<p><button class="btn" type="button" data-consent-open>${esc(t.ui.cookieManage)}</button></p>` : ''}</div></div></section>`;
  return layout({ lang, id: key, dir, nav: 'none', title: L.title, desc: L.desc, body, alt: DIRS[key] });
}

function page404() {
  const lang = 'it', t = T.it, c = ctx(lang, '');
  const body = `<section class="nf"><div class="wrap"><p class="eyebrow" style="justify-content:center">404</p><h1 style="margin-bottom:1rem">${esc(t.notFound.t)}</h1><p class="lead" style="margin:0 auto 2rem">${esc(t.notFound.p)}</p><a class="btn lg" href="${SITE_URL}/sito/">${esc(t.notFound.cta)}${I.arrow}</a></div></section>`;
  // la 404 può essere servita da qualsiasi percorso: usa indirizzi assoluti
  return layout({ lang, id: '404', dir: '', nav: 'none', title: '404', desc: t.desc, body, noFooter: true }).replace(/(href|src)="(?!https?:|mailto:|#|data:)([^"]+)"/g, (m, a, v) => `${a}="${SITE_URL}/${v.replace(/^(\.\/|\.\.\/)+/, '')}"`);
}

/* ---------- reindirizzamenti dai vecchi indirizzi ---------- */
const oldPages = {
  'articoli.html': () => rel('', DIRS.blog.it), 'chi-sono.html': () => rel('', DIRS.about.it), 'temi.html': () => rel('', DIRS.blog.it),
  'tema-stress-mindfulness.html': () => rel('', DIRS.blog.it) + '#stress', 'tema-sport-performance.html': () => rel('', DIRS.blog.it) + '#sport',
  'tema-infermieristica.html': () => rel('', DIRS.blog.it) + '#nurse', 'tema-vita-reale.html': () => rel('', DIRS.blog.it) + '#life',
  'mindlab.html': () => rel('', DIRS.paths.it), 'categorie-protette.html': () => rel('', DIRS.solidale.it), 'privacy-policy.html': () => rel('', DIRS.privacy.it),
  'cookie-policy.html': () => rel('', DIRS.cookie.it), 'termini.html': () => rel('', DIRS.terms.it),
};
ART.forEach((a) => { oldPages[a.slug + '.html'] = () => DIRS.blog.it + '/' + a.slug + '/'; });
const redirect = (to) => `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Marco Palmas</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${to}"><link rel="canonical" href="${SITE_URL}/${to.replace(/^\.\//, '')}"><script>location.replace(${JSON.stringify(to)}+location.hash)</script></head><body><a href="${to}">Marco Palmas</a></body></html>`;

/* ---------- biglietto da visita (vCard) ---------- */
const fold = (l) => { const o = []; while (l.length > 74) { o.push(l.slice(0, 74)); l = ' ' + l.slice(74); } o.push(l); return o.join('\r\n'); };
function vcard() {
  const photo = fs.readFileSync(SRC + '/img/marco-avatar.jpg').toString('base64');
  const L = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Palmas;Marco;;;', 'FN:Marco Palmas', 'ORG:MindLab', 'TITLE:Infermiere · MBSR Teacher · Stress manager',
    `TEL;TYPE=CELL,VOICE:+${WA}`, `EMAIL;TYPE=INTERNET:${EMAIL}`, `URL:${SITE_URL}/`, `X-SOCIALPROFILE;TYPE=instagram:${links.instagram}`, `X-SOCIALPROFILE;TYPE=youtube:${links.youtube}`,
    'ADR;TYPE=WORK:;;;Taranto;TA;;Italia', 'NOTE:Stress management\\, mindfulness\\, sport e vita reale.', `PHOTO;ENCODING=b;TYPE=JPEG:${photo}`, 'END:VCARD'];
  return L.map(fold).join('\r\n') + '\r\n';
}

/* ---------- costruzione ---------- */
rm(OUT);
copyDir(SRC + '/css', OUT + '/assets/css'); copyDir(SRC + '/js', OUT + '/assets/js'); copyDir(SRC + '/fonts', OUT + '/assets/fonts'); copyDir(SRC + '/img', OUT + '/assets/img');
const urls = [];
for (const lang of ['it', 'en']) {
  const put = (id, html) => { const d = DIRS[id][lang]; write((d ? d + '/' : '') + 'index.html', html); urls.push(id); };
  put('card', pageCard(lang)); put('home', pageHome(lang)); put('about', pageAbout(lang)); put('paths', pagePaths(lang)); put('solidale', pageSolidale(lang));
  put('blog', pageBlog(lang)); put('contact', pageContact(lang)); ['privacy', 'cookie', 'terms'].forEach((k) => put(k, pageLegal(lang, k)));
  ART.forEach((a) => write((lang === 'it' ? DIRS.blog.it + '/' : DIRS.blog.en + '/') + a.slug + '/index.html', pageArticle(a, lang)));
}
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&[a-z#0-9]+;/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
write('assets/search.json', JSON.stringify(Object.fromEntries(ART.map((a) => [a.slug, { t: norm(a.title + ' ' + articlesEn[a.slug].title), b: norm(strip(a.dek || '') + ' ' + articlesEn[a.slug].dek + ' ' + strip(a.body) + ' ' + strip(EN_BODY[a.slug] || '')) }]))));
write('404.html', page404());
Object.entries(oldPages).forEach(([f, to]) => write(f, redirect(to())));
write('marco-palmas.vcf', vcard());
write('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="56 56 1488 1488"><path fill="#7c9880" fill-rule="evenodd" d="${markPath}"/></svg>`);
write('robots.txt', NOINDEX ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
const all = []; Object.keys(DIRS).forEach((id) => all.push([DIRS[id].it, DIRS[id].en])); ART.forEach((a) => all.push([DIRS.blog.it + '/' + a.slug, DIRS.blog.en + '/' + a.slug]));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${all.map(([i, e]) => { const f = (d) => `${SITE_URL}/${d ? d + '/' : ''}`; return `<url><loc>${f(i)}</loc><xhtml:link rel="alternate" hreflang="it" href="${f(i)}"/><xhtml:link rel="alternate" hreflang="en" href="${f(e)}"/></url>\n<url><loc>${f(e)}</loc><xhtml:link rel="alternate" hreflang="it" href="${f(i)}"/><xhtml:link rel="alternate" hreflang="en" href="${f(e)}"/></url>`; }).join('\n')}\n</urlset>\n`);
write('.nojekyll', '');
console.log(`Sito costruito in docs/ · ${ART.length} articoli · ${SITE_URL} · ${NOINDEX ? 'non indicizzato' : 'indicizzabile'} · v${VER}`);
