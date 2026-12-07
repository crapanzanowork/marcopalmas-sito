/* Marco Palmas · comportamento del sito. Nessuna dipendenza esterna, nessun tracciamento. */
(() => {
  'use strict';
  const MP = window.MP || (window.MP = {});
  const t = MP.t || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
  document.documentElement.classList.add('js');

  /* ---------- memoria locale, rispettando il consenso ---------- */
  const CK = 'mp.consent';
  const readConsent = () => { try { const c = JSON.parse(localStorage.getItem(CK)); if (c && c.v === 1 && Date.now() - c.ts < 365 * 864e5) return c; } catch (e) {} return null; };
  let consent = readConsent();
  const writeConsent = (c) => { c.v = 1; c.ts = Date.now(); consent = c; try { localStorage.setItem(CK, JSON.stringify(c)); } catch (e) {} };
  const store = (k, v) => { try { (consent && consent.prefs ? localStorage : sessionStorage).setItem('mp.' + k, v); } catch (e) {} };
  const pref = (k) => { try { return (consent && consent.prefs ? localStorage : sessionStorage).getItem('mp.' + k) || sessionStorage.getItem('mp.' + k); } catch (e) { return null; } };

  /* ---------- avvisi ---------- */
  let toastTimer;
  MP.toast = (msg) => { const el = $('#toast'); if (!el) return; el.textContent = msg; el.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 2600); };

  /* ---------- luce ---------- */
  const applyTheme = (m) => { document.documentElement.dataset.theme = m; const b = $('#btn-theme'); if (b) { b.setAttribute('aria-pressed', m === 'dark' ? 'false' : 'true'); b.setAttribute('aria-label', m === 'dark' ? t.lightOff : t.lightOn); b.title = b.getAttribute('aria-label'); } const mt = $('meta[name="theme-color"]'); if (mt) mt.content = m === 'dark' ? '#1d2a22' : '#ededE8'; };
  applyTheme(pref('theme') || document.documentElement.dataset.theme || 'light');
  $('#btn-theme')?.addEventListener('click', () => { const m = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; applyTheme(m); store('theme', m); });

  /* ---------- lingua ---------- */
  $('#btn-lang')?.addEventListener('click', () => store('lang', MP.lang === 'it' ? 'en' : 'it'));

  /* ---------- musica zen, generata nel browser ---------- */
  const Zen = (() => {
    let ctx, master, wet, timers = [], started = false, running = false;
    const SC = [220, 261.63, 293.66, 329.63, 392, 440, 523.25];
    const impulse = (sec, decay) => { const n = ctx.sampleRate * sec, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); } return b; };
    const voice = (f, at, att, hold, rel, gain, type, dest) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; o.detune.value = (Math.random() - .5) * 10; o.connect(g); g.connect(dest); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(gain, at + att); g.gain.setValueAtTime(gain, at + att + hold); g.gain.exponentialRampToValueAtTime(0.0001, at + att + hold + rel); o.start(at); o.stop(at + att + hold + rel + .2); };
    const bowl = () => { const f = [220, 293.66, 329.63, 392][Math.floor(Math.random() * 4)], at = ctx.currentTime + .05; [[1, .5], [2.76, .2], [5.4, .09], [8.93, .04]].forEach(([r, g], i) => voice(f * r, at, .01, 0, 9 - i * 1.5, g * .3, 'sine', wet)); };
    const pad = () => { const at = ctx.currentTime + .1, n = 2 + Math.floor(Math.random() * 2); const pool = SC.slice(); for (let i = 0; i < n; i++) { const f = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; voice(f, at + i * .6, 4, 3, 6.5, .03, 'triangle', wet); } };
    const loop = (fn, min, max) => { const run = () => { if (!running) return; fn(); timers.push(setTimeout(run, (min + Math.random() * (max - min)) * 1000)); }; timers.push(setTimeout(run, 1200)); };
    const boot = () => {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      const rv = ctx.createConvolver(); rv.buffer = impulse(4.2, 2.6); wet = ctx.createGain(); wet.gain.value = .85; wet.connect(rv); rv.connect(master);
      const dry = ctx.createGain(); dry.gain.value = .35; dry.connect(master);
      // bordone: tre voci basse con filtro e respiro lento
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.connect(dry); lp.connect(wet);
      [[110, .05], [164.81, .035], [220, .028]].forEach(([f, g]) => { const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; o.detune.value = (Math.random() - .5) * 6; o.connect(gg); gg.connect(lp); gg.gain.value = g; const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = .04 + Math.random() * .05; lg.gain.value = g * .6; l.connect(lg); lg.connect(gg.gain); o.start(); l.start(); });
      // respiro: rumore filtrato
      const nb = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      const ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = .8; const ng = ctx.createGain(); ng.gain.value = .012; const nl = ctx.createOscillator(), nlg = ctx.createGain(); nl.frequency.value = .08; nlg.gain.value = .011; nl.connect(nlg); nlg.connect(ng.gain); ns.connect(bp); bp.connect(ng); ng.connect(wet); ns.start(); nl.start();
      started = true;
    };
    let began = false;
    const begin = () => {
      if (!running || began || !ctx || ctx.state !== 'running') return;
      began = true; master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(0, ctx.currentTime); master.gain.linearRampToValueAtTime(.62, ctx.currentTime + 3.5);
      loop(bowl, 12, 22); loop(pad, 9, 15); pad();
    };
    return {
      on() { if (!started) boot(); running = true; ctx.onstatechange = begin; try { ctx.resume(); } catch (e) {} begin(); },
      off() { running = false; began = false; timers.forEach(clearTimeout); timers = []; if (!ctx) return; master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.4); setTimeout(() => { if (!running && ctx) ctx.suspend(); }, 1600); },
      get running() { return running; },
      get state() { return ctx ? ctx.state : 'none'; },
      poke() { if (running && ctx && ctx.state !== 'running') { try { ctx.resume(); } catch (e) {} } },
    };
  })();
  MP.music = Zen;
  const setMusicUI = (on) => { const b = $('#btn-music'); if (!b) return; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', on ? t.musicOn : t.musicOff); b.title = b.getAttribute('aria-label'); };
  const wantMusic = () => pref('music') !== '0';
  const musicToggle = () => { if (Zen.running) { Zen.off(); setMusicUI(false); store('music', '0'); } else { Zen.on(); setMusicUI(true); store('music', '1'); } };
  $('#btn-music')?.addEventListener('click', musicToggle);
  // parte da sola; se il browser aspetta un gesto, parte al primo tocco, clic o tasto
  setMusicUI(wantMusic());
  if (wantMusic()) {
    try { Zen.on(); } catch (e) {}
    const kick = () => { if (!wantMusic()) return; if (!Zen.running) Zen.on(); else Zen.poke(); if (Zen.state === 'running') ['pointerdown', 'keydown', 'touchend', 'click'].forEach(ev => removeEventListener(ev, kick, true)); };
    ['pointerdown', 'keydown', 'touchend', 'click'].forEach(ev => addEventListener(ev, kick, true));
  }

  /* ---------- consenso ---------- */
  const consEl = $('#consent');
  const closeConsent = (c) => {
    writeConsent(c);
    consEl.hidden = true; document.documentElement.style.overflow = '';
    if (c.prefs) { try { ['theme', 'lang', 'music'].forEach(k => { const v = sessionStorage.getItem('mp.' + k); if (v) localStorage.setItem('mp.' + k, v); }); } catch (e) {} }
    else { try { ['theme', 'lang', 'music'].forEach(k => localStorage.removeItem('mp.' + k)); } catch (e) {} }
    suggestLang();
    document.dispatchEvent(new CustomEvent('mp:consent'));
  };
  const openConsent = (manage) => {
    if (!consEl) return;
    consEl.hidden = false; document.documentElement.style.overflow = 'hidden';
    $('#c-prefs').checked = consent ? !!consent.prefs : true; $('#c-third').checked = consent ? !!consent.third : false;
    $('.opts', consEl).classList.toggle('show', !!manage);
    $('#c-save').hidden = !manage; $('#c-custom').hidden = !!manage;
    setTimeout(() => $('#c-all')?.focus(), 80);
  };
  MP.openConsent = () => openConsent(true);
  if (consEl) {
    $('#c-all').addEventListener('click', () => closeConsent({ prefs: true, third: true }));
    $('#c-none').addEventListener('click', () => closeConsent({ prefs: false, third: false }));
    $('#c-save').addEventListener('click', () => closeConsent({ prefs: $('#c-prefs').checked, third: $('#c-third').checked }));
    $('#c-custom').addEventListener('click', () => { $('.opts', consEl).classList.add('show'); $('#c-custom').hidden = true; $('#c-save').hidden = false; });
    consEl.addEventListener('keydown', (e) => { if (e.key !== 'Tab') return; const f = $$('button,a,input', consEl).filter(x => !x.hidden && x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
    if (!consent) setTimeout(() => openConsent(false), 500);
  }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-consent-open]')) { e.preventDefault(); MP.openConsent(); } });

  /* ---------- suggerimento lingua ---------- */
  function suggestLang() {
    const box = $('#sug'); if (!box || pref('lang') || sessionStorage.getItem('mp.sugno')) return;
    const nav = (navigator.language || '').toLowerCase();
    if (MP.lang === 'it' && nav.startsWith('it')) return; if (MP.lang === 'en' && !nav.startsWith('it')) return; if (MP.lang === 'en' && nav.startsWith('it') === false) return;
    box.hidden = false;
    $('#sug-no').onclick = () => { box.hidden = true; try { sessionStorage.setItem('mp.sugno', '1'); } catch (e) {} };
  }
  if (consent) setTimeout(suggestLang, 1200);

  /* ---------- effetti globali (si attivano una volta) ---------- */
  const glow = $('.glow');
  if (finePointer && !reduce && glow) {
    let gx = 0, gy = 0, ticking = false;
    addEventListener('pointermove', (e) => { gx = e.clientX; gy = e.clientY; glow.classList.add('on'); if (!ticking) { ticking = true; requestAnimationFrame(() => { glow.style.transform = `translate(${gx}px,${gy}px)`; ticking = false; }); } }, { passive: true });
    document.addEventListener('mouseleave', () => glow.classList.remove('on'));
  }
  addEventListener('pointerdown', (e) => { if (reduce || e.target.closest('input,textarea,select')) return; const r = document.createElement('span'); r.className = 'rip'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; document.body.appendChild(r); setTimeout(() => r.remove(), 950); }, { passive: true });
  const bar = $('.bar');
  const onScroll = () => { bar?.classList.toggle('scrolled', scrollY > 24); $$('.scrollhint').forEach(h => h.classList.toggle('off', scrollY > 60)); const pr = $('#progress'), art = $('.prose[data-art]'); if (pr) { if (art) { const r = art.getBoundingClientRect(), tot = r.height - innerHeight * .6, p = Math.min(1, Math.max(0, (-r.top + innerHeight * .2) / Math.max(tot, 1))); pr.style.transform = `scaleX(${p})`; } else pr.style.transform = 'scaleX(0)'; }
    $$('.arch img').forEach(im => { if (reduce) return; const r = im.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; im.style.transform = `translateY(${(-p * 36).toFixed(1)}px)`; }); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- dock ---------- */
  const dock = $('#dock');
  function fixChrome() { const root = $('#page')?.dataset.root || './'; $$('[data-path]').filter(a => !a.closest('#page')).forEach(a => { a.setAttribute('href', root + (a.dataset.path || '')); }); const lg = $('#btn-lang'), s = $('#sug a.btn'); if (lg && s) s.setAttribute('href', lg.getAttribute('href')); }
  function setDock(nav) {
    if (!dock) return;
    document.body.dataset.nav = nav;
    $$('a', dock).forEach(a => { if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const ind = $('.ind', dock), cur = $('a[aria-current="page"]', dock), ul = dock.firstElementChild;
    if (!ind) return;
    if (!cur) { ind.style.width = '0'; return; }
    const l = cur.getBoundingClientRect(), u = ul.getBoundingClientRect(); ind.style.left = (l.left - u.left) + 'px'; ind.style.width = l.width + 'px';
  }
  addEventListener('resize', () => setDock(document.body.dataset.nav || ''));

  /* ---------- inizializzazione dei contenuti di pagina (rieseguita a ogni cambio pagina) ---------- */
  let io;
  function initPage(root = document) {
    const pg = $('#page'); setDock(pg ? pg.dataset.nav : '');
    // rivelazioni
    io?.disconnect();
    io = new IntersectionObserver((es) => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); if (en.target.dataset.count !== undefined) countUp(en.target); io.unobserve(en.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    $$('.rv,[data-count]', root).forEach(el => { if (reduce) { el.classList.add('in'); if (el.dataset.count !== undefined) el.textContent = el.dataset.count + (el.dataset.suffix || ''); } else io.observe(el); });
    // contatori
    function countUp(el) { const to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), d = 1400; const step = (n) => { const p = Math.min(1, (n - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e) + suf; if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
    // inclinazione carte e bottoni magnetici (solo con mouse)
    if (finePointer && !reduce) {
      $$('.tilt', root).forEach(c => { c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg'); c.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg'); }); c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); }); });
      $$('.mag', root).forEach(b => { b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * .18).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * .25).toFixed(1)}px)`; }); b.addEventListener('pointerleave', () => { b.style.transform = ''; }); });
    }
    // respira con me
    $$('[data-orb]', root).forEach(btn => {
      let on = false, timer, phase = 0; const lab = $('span', btn);
      const set = () => { const inh = phase % 2 === 0; lab.innerHTML = (inh ? t.inhale : t.exhale) + '<small>' + (inh ? '4' : '6') + ' s</small>'; document.documentElement.style.setProperty('--breath', inh ? 4 : 6); timer = setTimeout(() => { phase++; set(); }, inh ? 4000 : 6000); };
      btn.addEventListener('click', () => { on = !on; document.body.classList.toggle('breathing', on); $('.arch', btn.closest('.stage') || document)?.classList.toggle('alive', on); if (on) { phase = 0; set(); } else { clearTimeout(timer); lab.innerHTML = t.breathe + '<small>' + t.tapOrb + '</small>'; } });
    });
    // condivisione e contatto
    $$('[data-share]', root).forEach(b => b.addEventListener('click', async () => { const d = { title: b.dataset.title || document.title, text: b.dataset.text || '', url: b.dataset.url || location.href }; try { if (navigator.share) { await navigator.share(d); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(d.url); MP.toast(t.copied); } catch (e) { MP.toast(d.url); } }));
    $$('[data-share-contact]', root).forEach(b => b.addEventListener('click', async () => { const url = new URL(b.dataset.vcf, location.href).href; try { if (navigator.canShare) { const blob = await (await fetch(url)).blob(), f = new File([blob], 'Marco-Palmas.vcf', { type: 'text/vcard' }); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Marco Palmas' }); return; } } if (navigator.share) { await navigator.share({ title: 'Marco Palmas', text: b.dataset.text || '', url: b.dataset.url || location.href }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(b.dataset.url || location.href); MP.toast(t.copied); } catch (e) { MP.toast(b.dataset.url || location.href); } }));
    $$('[data-vcard]', root).forEach(a => a.addEventListener('click', () => setTimeout(() => MP.toast(t.contactSaved), 300)));
    // pause: filtri e ricerca nel testo intero (senza accenti, parole affini, ordinata per pertinenza)
    const grid = $('[data-posts]', root);
    if (grid) {
      const chips = $$('[data-filter]', root), q = $('#q', root), posts = $$('.post', grid), empty = $('.empty', root), cnt = $('.rescount', root); let cur = 'all', index = null, loading = null;
      const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const stem = (w) => w.length >= 5 ? w.replace(/[aeiou]+$/, '') : w;
      const load = () => loading || (loading = fetch(grid.dataset.index).then(r => r.json()).then(j => { index = j; apply(); }).catch(() => { index = {}; }));
      const apply = () => {
        const words = norm(q?.value || '').split(/[^a-z0-9]+/).filter(Boolean).map(stem);
        let n = 0;
        posts.forEach(p => {
          const inTopic = cur === 'all' || p.dataset.topics.split(' ').includes(cur); let score = 0, ok = inTopic;
          if (ok && words.length) {
            const e = index && index[p.dataset.slug], title = e ? e.t : norm(p.dataset.text), body = e ? e.b : title;
            ok = words.every(w => title.includes(w) || body.includes(w));
            if (ok) words.forEach(w => { if (title.includes(w)) score += 5; score += Math.min(6, body.split(w).length - 1); });
          }
          p.hidden = !ok; p.dataset.score = score; if (ok) n++;
        });
        const sorted = words.length ? [...posts].sort((a, b) => b.dataset.score - a.dataset.score) : [...posts].sort((a, b) => a.dataset.i - b.dataset.i);
        sorted.forEach(p => grid.appendChild(p));
        if (empty) empty.hidden = n > 0;
        if (cnt) cnt.textContent = words.length && n > 0 ? (n === 1 ? t.results[0] : n + ' ' + t.results[1]) : '';
        chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.filter === cur ? 'true' : 'false'));
      };
      chips.forEach(c => c.addEventListener('click', () => { cur = c.dataset.filter; history.replaceState(null, '', cur === 'all' ? location.pathname : '#' + cur); apply(); }));
      q?.addEventListener('focus', load); q?.addEventListener('input', () => { load(); apply(); });
      $$('[data-try]', root).forEach(b => b.addEventListener('click', () => { q.value = b.dataset.try; load(); apply(); q.focus(); }));
      const h = location.hash.slice(1); if (h && chips.some(c => c.dataset.filter === h)) cur = h; apply();
    }
    // articolo: indice e scrollspy
    const art = $('.prose[data-art]', root), toc = $('#toc-list', root);
    if (art && toc) {
      const hs = $$('h2', art); hs.forEach((h, i) => { h.id = h.id || 's' + (i + 1); const a = document.createElement('a'); a.href = '#' + h.id; a.textContent = h.textContent; toc.appendChild(a); });
      if (!hs.length) toc.closest('.toc')?.remove();
      const links = $$('a', toc); const spy = new IntersectionObserver((es) => es.forEach(en => { if (en.isIntersecting) links.forEach(l => l.classList.toggle('on', l.hash === '#' + en.target.id)); }), { rootMargin: '-20% 0px -70% 0px' }); hs.forEach(h => spy.observe(h));
    }
    // newsletter: il modulo si carica solo su richiesta e con il consenso ai contenuti di terze parti
    $$('[data-newsletter]', root).forEach(box => {
      const go = $('[data-nl-go]', box), msg = $('[data-nl-msg]', box), en = $('[data-nl-enable]', box);
      const load = () => { const f = document.createElement('iframe'); f.src = box.dataset.src; f.title = 'Newsletter'; f.loading = 'lazy'; f.setAttribute('scrolling', 'no'); box.querySelector('[data-nl-ui]').replaceWith(f); };
      const show = () => { if (consent && consent.third) load(); else { msg.hidden = false; en.hidden = false; go.hidden = true; } };
      go?.addEventListener('click', show);
      en?.addEventListener('click', () => { writeConsent({ prefs: consent ? !!consent.prefs : false, third: true }); load(); });
    });
    $$('[data-consent-open]', root);
  }

  /* ---------- navigazione fluida: cambia solo il contenuto, la musica non si interrompe ---------- */
  const cache = new Map();
  const getPage = async (url) => { if (cache.has(url)) return cache.get(url); const p = fetch(url, { credentials: 'same-origin' }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }); cache.set(url, p); p.catch(() => cache.delete(url)); return p; };
  const sameDoc = (a) => { const u = new URL(a.href, location.href); return u.origin === location.origin && !a.target && !a.hasAttribute('download') && !/\.(vcf|pdf|jpg|png|svg|xml|txt|zip)$/i.test(u.pathname) && a.dataset.full === undefined; };
  // I percorsi relativi della pagina scaricata vanno risolti dal suo indirizzo, non da quello della pagina attuale:
  // alcuni browser (Safari) cercano le immagini appena la pagina viene inserita, prima che l'indirizzo cambi.
  const absolutize = (root, base) => {
    const fix = (v) => (!v || /^(#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(v)) ? v : new URL(v, base).href;
    root.querySelectorAll('[src],[href],[srcset],[poster]').forEach(el => {
      ['src', 'href', 'poster'].forEach(a => { if (el.hasAttribute(a)) el.setAttribute(a, fix(el.getAttribute(a))); });
      if (el.hasAttribute('srcset')) el.setAttribute('srcset', el.getAttribute('srcset').split(',').map(s => { const p = s.trim().split(/\s+/); p[0] = fix(p[0]); return p.join(' '); }).join(', '));
    });
    root.querySelectorAll('[data-index],[data-vcf]').forEach(el => { ['data-index', 'data-vcf'].forEach(a => { if (el.hasAttribute(a)) el.setAttribute(a, fix(el.getAttribute(a))); }); });
  };
  async function go(url, push = true) {
    const u = new URL(url, location.href);
    try {
      const html = await getPage(u.pathname + u.search);
      const doc = new DOMParser().parseFromString(html, 'text/html');
      if (doc.documentElement.lang !== document.documentElement.lang) { location.assign(u.href); return; }
      const swap = () => {
        document.title = doc.title;
        ['meta[name="description"]', 'link[rel="alternate"][hreflang]'].forEach(s => { $$(s).forEach((n, i) => { const m = doc.querySelectorAll(s)[i]; if (m && n.tagName === 'META') n.content = m.content; else if (m) n.href = m.href; }); });
        const lg = $('#btn-lang'); const nl = doc.querySelector('#btn-lang'); if (lg && nl) lg.setAttribute('href', nl.getAttribute('href'));
        // prima si aggiorna l'indirizzo, poi si inserisce la pagina: così i percorsi relativi di foto e link si risolvono dalla pagina giusta
        if (push) history.pushState({}, '', u.href);
        { const ic = $('link[rel="icon"]'), ni = doc.querySelector('link[rel="icon"]'); if (ic && ni) ic.setAttribute('href', ni.getAttribute('href')); }
        const next = doc.querySelector('#page'); absolutize(next, u.href);
        $('#page').replaceWith(next);
        fixChrome();
        if (u.hash) { const el = document.getElementById(u.hash.slice(1)); if (el) el.scrollIntoView(); else scrollTo(0, 0); } else scrollTo(0, 0);
        initPage(); onScroll();
      };
      if (document.startViewTransition && !reduce) await document.startViewTransition(swap).finished.catch(() => {}); else swap();
    } catch (e) { location.assign(u.href); }
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!sameDoc(a)) return;
    const u = new URL(a.href, location.href);
    if (u.pathname === location.pathname && u.search === location.search && u.hash) return; // ancora nella stessa pagina
    e.preventDefault(); go(u.href);
  });
  document.addEventListener('pointerover', (e) => { const a = e.target.closest?.('a[href]'); if (a && sameDoc(a)) { const u = new URL(a.href, location.href); if (u.pathname !== location.pathname) getPage(u.pathname + u.search).catch(() => {}); } }, { passive: true });
  addEventListener('popstate', () => go(location.href, false));

  initPage();
  requestAnimationFrame(() => setDock(document.body.dataset.nav || ''));
  document.fonts?.ready.then(() => setDock(document.body.dataset.nav || ''));
})();
