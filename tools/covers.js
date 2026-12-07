#!/usr/bin/env node
// Genera le copertine degli articoli e i pannelli delle aree tematiche nel design system MindLab
// (Nebbia / Bosco, salvia, brace, Hanken Grotesk + Instrument Serif), senza personaggi.
// Uso: NODE_PATH=<cartella con puppeteer-core> node tools/covers.js
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const ROOT = path.join(__dirname, '..'), IMG = path.join(ROOT, 'src/img'), FONTS = path.join(ROOT, 'src/fonts');
const markPath = fs.readFileSync(path.join(ROOT, 'src/assets/mark-path.txt'), 'utf8').trim();
const b64 = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(FONTS, f)).toString('base64');
const FH = b64('HankenGrotesk-Variable.woff2'), FS = b64('InstrumentSerif-Italic.woff2');
const mark = (s, fill) => `<svg width="${s}" height="${s}" viewBox="56 56 1488 1488"><path fill="${fill}" fill-rule="evenodd" d="${markPath}"/></svg>`;

const C = { light: { bg: '#ededE8', ink: '#1b211d', muted: '#5b635d', sage: '#7c9880', sageInk: '#4a6650', mist: '#d4ddd4', line: '#1b211d2e' }, dark: { bg: '#22322a', ink: '#e9ebe4', muted: '#a7b1a9', sage: '#7c9880', sageInk: '#9fb8a3', mist: '#2e3f35', line: '#e9ebe433' } };
const EMBER = '#e2602f';

// motivi: tutti derivati dai segni del marchio. Disegnati su una tela 800x800.
const motif = {
  ring: (c) => `<circle cx="400" cy="400" r="290" fill="none" stroke="${c.sage}" stroke-width="16" stroke-linecap="round" stroke-dasharray="1500 322" transform="rotate(-70 400 400)"/><circle cx="400" cy="400" r="190" fill="${c.mist}"/><circle cx="525" cy="285" r="34" fill="${EMBER}"/>`,
  breath: (c) => [330, 270, 210, 150, 90].map((r, i) => `<circle cx="400" cy="400" r="${r}" fill="${i === 4 ? c.sage : 'none'}" stroke="${c.sage}" stroke-width="${i === 4 ? 0 : 3}" opacity="${1 - i * .12}"/>`).join('') + `<circle cx="400" cy="400" r="26" fill="${EMBER}"/>`,
  dots: (c) => { let s = ''; for (let r = 0; r < 6; r++) for (let q = 0; q < 6; q++) { const now = r === 3 && q === 2; s += `<circle cx="${130 + q * 108}" cy="${130 + r * 108}" r="${now ? 30 : 22}" fill="${now ? EMBER : c.sage}" opacity="${now ? 1 : .35 + ((r * 6 + q) % 5) * .1}"/>`; } return s; },
  halfdisc: (c) => `<circle cx="560" cy="400" r="330" fill="${c.sage}"/><circle cx="560" cy="400" r="330" fill="none" stroke="${c.ink}" stroke-width="3" opacity=".25" transform="scale(1)"/><path d="M130 400a300 300 0 0 1 300-300" fill="none" stroke="${c.sage}" stroke-width="14" stroke-linecap="round" opacity=".7"/><circle cx="230" cy="560" r="30" fill="${EMBER}"/>`,
  arcs: (c) => [320, 260, 200, 140, 80].map((r, i) => `<path d="M${400 - r} 520a${r} ${r} 0 0 1 ${2 * r} 0" fill="none" stroke="${c.sage}" stroke-width="${i === 0 ? 16 : 10}" stroke-linecap="round" opacity="${1 - i * .15}"/>`).join('') + `<circle cx="400" cy="520" r="26" fill="${EMBER}"/>`,
  goal: (c) => `<path d="M150 600V260h500v340" fill="none" stroke="${c.sage}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M150 600h500" stroke="${c.sage}" stroke-width="16" stroke-linecap="round" opacity=".5"/><circle cx="470" cy="430" r="48" fill="${EMBER}"/><path d="M260 330l60 70M330 330l-20 70M560 330l-50 80" stroke="${c.sage}" stroke-width="6" opacity=".35" stroke-linecap="round"/>`,
};

const covers = [
  { file: 'burnout-in-sanita', tema: 'Infermieristica', lead: 'Quando si consuma', accent: 'chi cura.', theme: 'dark', m: 'dots' },
  { file: 'cosa-succede-nella-testa-del-portiere-dopo-l-errore', tema: 'Sport & Performance', lead: 'La testa', accent: 'dopo l’errore.', theme: 'light', m: 'goal' },
  { file: 'il-blackout-che-non-ce-stato', tema: 'Vita reale', lead: 'Il blackout', accent: 'che non c’è stato.', theme: 'light', m: 'arcs' },
  { file: 'il-mio-primo-ritiro-residenziale-mindfulness', tema: 'Stress & Mindfulness', lead: 'Il mio primo', accent: 'ritiro residenziale.', theme: 'dark', m: 'breath' },
  { file: 'il-primo-intervento-e-quello-che-conta', tema: 'Sport & Performance', lead: 'Il primo intervento', accent: 'conta davvero?', theme: 'dark', m: 'goal' },
  { file: 'lasciare-andare-non-significa-arrendersi', tema: 'Mindfulness', lead: 'Lasciare andare', accent: 'non è arrendersi.', theme: 'light', m: 'ring' },
  { file: 'nella-testa-di-un-portiere', tema: 'Sport & Performance', lead: 'Nella testa', accent: 'di un portiere.', theme: 'light', m: 'halfdisc' },
  { file: 'perche-la-mindfulness-non-funziona', tema: 'Stress & Mindfulness', lead: 'Perché la mindfulness', accent: 'non funziona?', theme: 'dark', m: 'ring' },
  { file: 'post-vacation-blues', tema: 'Vita reale', lead: 'Post-vacation', accent: 'blues.', theme: 'light', m: 'arcs' },
  { file: 'quando-tutto-sembra-urgente', tema: 'Stress Management', lead: 'Quando tutto', accent: 'sembra urgente.', theme: 'dark', m: 'dots' },
  { file: 'reazione-o-risposta', tema: 'Sport & Performance', lead: 'Reazione', accent: 'o risposta?', theme: 'light', m: 'breath' },
];
const panels = [
  { file: 'pannello-stress-mindfulness', theme: 'dark', m: 'breath' },
  { file: 'pannello-sport-performance', theme: 'dark', m: 'goal' },
  { file: 'pannello-infermieristica', theme: 'dark', m: 'dots' },
  { file: 'pannello-vita-reale', theme: 'dark', m: 'arcs' },
];

const css = (c) => `
@font-face{font-family:H;src:url(${FH});font-weight:100 900}
@font-face{font-family:S;src:url(${FS});font-style:italic}
*{margin:0;box-sizing:border-box}body{width:1600px;height:900px;background:${c.bg};font-family:H;color:${c.ink};position:relative;overflow:hidden}
.grain{position:absolute;inset:0;opacity:.5;mix-blend-mode:multiply;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .08 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
.m{position:absolute;right:-30px;top:50px;width:800px;height:800px}
.t{position:absolute;left:110px;top:50%;transform:translateY(-50%);width:760px}
.cap{font-size:22px;letter-spacing:.18em;text-transform:uppercase;font-weight:600;color:${c.sageInk};display:flex;align-items:center;gap:16px;margin-bottom:34px}
.cap::before{content:"";width:46px;height:3px;background:currentColor;opacity:.7}
h1{font-weight:300;font-size:112px;line-height:.98;letter-spacing:-.04em}
h1 i{font-family:S;font-weight:400;letter-spacing:-.015em;color:${c.sageInk};display:block}
.br{position:absolute;left:110px;bottom:84px;display:flex;align-items:center;gap:16px;font-weight:600;font-size:24px;letter-spacing:-.01em;color:${c.muted}}`;

const html = (o) => { const c = C[o.theme]; return `<!doctype html><meta charset=utf-8><style>${css(c)}</style><body>
<svg class="m" viewBox="0 0 800 800">${motif[o.m](c)}</svg>
${o.lead ? `<div class="t"><div class="cap">${o.tema}</div><h1>${o.lead}<i>${o.accent}</i></h1></div><div class="br">${mark(46, c.sage)}<span>Marco Palmas</span></div>` : ''}
<div class="grain"></div></body>`; };

(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 1600, height: 900 });
  for (const o of [...covers, ...panels]) {
    await p.setContent(html(o)); await p.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 200));
    await p.screenshot({ path: path.join(IMG, o.file + '.jpg'), type: 'jpeg', quality: 86 });
    console.log('ok', o.file);
  }
  await b.close(); process.exit(0);
})();
