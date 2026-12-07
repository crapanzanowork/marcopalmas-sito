#!/usr/bin/env node
// Immagine di anteprima per le condivisioni (1200x630): ritratto, nome, ruolo, nel design system.
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const ROOT = path.join(__dirname, '..');
const b64 = (f, m) => `data:${m};base64,` + fs.readFileSync(path.join(ROOT, f)).toString('base64');
const markPath = fs.readFileSync(path.join(ROOT, 'src/assets/mark-path.txt'), 'utf8').trim();
const html = `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:H;src:url(${b64('src/fonts/HankenGrotesk-Variable.woff2', 'font/woff2')});font-weight:100 900}
@font-face{font-family:S;src:url(${b64('src/fonts/InstrumentSerif-Italic.woff2', 'font/woff2')});font-style:italic}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#ededE8;font-family:H;color:#1b211d;position:relative;overflow:hidden}
.p{position:absolute;right:70px;top:70px;width:490px;height:490px;border-radius:50%;overflow:hidden;background:#7c9880}.p img{width:100%;height:100%;object-fit:cover}
.r{position:absolute;right:46px;top:46px;width:538px;height:538px;border-radius:50%;border:4px solid #7c9880;opacity:.5}
.t{position:absolute;left:80px;top:50%;transform:translateY(-50%);width:560px}
.c{font-size:18px;letter-spacing:.18em;text-transform:uppercase;font-weight:600;color:#4a6650;margin-bottom:24px;display:flex;gap:14px;align-items:center}.c::before{content:"";width:40px;height:3px;background:currentColor}
h1{font-weight:300;font-size:92px;line-height:.98;letter-spacing:-.04em}h1 i{display:block;font-family:S;font-weight:400;color:#4a6650;letter-spacing:-.015em}
p{margin-top:28px;font-size:25px;color:#5b635d}.d{display:inline-block;width:16px;height:16px;background:#e2602f;border-radius:50%;margin-right:12px}
.m{position:absolute;left:80px;bottom:56px;display:flex;align-items:center;gap:14px;font-weight:600;font-size:22px;color:#5b635d}
</style><body><div class="r"></div><div class="p"><img src="${b64('src/img/marco-ritratto.jpg', 'image/jpeg')}"></div>
<div class="t"><div class="c">Mindfulness</div><h1>Marco<i>Palmas</i></h1><p><span class="d"></span>Infermiere · MBSR Teacher · Stress manager</p></div>
<div class="m"><svg width="40" height="40" viewBox="56 56 1488 1488"><path fill="#7c9880" fill-rule="evenodd" d="${markPath}"/></svg></div></body>`;
(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  const p = await b.newPage(); await p.setViewport({ width: 1200, height: 630 }); await p.setContent(html);
  await p.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 300));
  await p.screenshot({ path: path.join(ROOT, 'src/img/og.jpg'), type: 'jpeg', quality: 88 });
  await b.close(); process.exit(0);
})();
