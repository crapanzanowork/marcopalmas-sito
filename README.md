# Marco Palmas · sito

Sito personale di Marco Palmas (stress management, mindfulness, sport, vita reale). Statico, in italiano e inglese, nel design system MindLab (Nebbia / Bosco, salvia, brace, Hanken Grotesk + Instrument Serif). Nessun tracciamento, nessuna dipendenza esterna.

Non ha niente a che fare con il nuovo sito MindLab (`mindlab-sito`): è un progetto separato.

## Come è fatto

- `/` biglietto da visita (stile link tree) con «Entra nel sito», salva contatto e condividi
- `/sito/` home · `/chi-sono/` · `/percorsi/` (+ `/percorsi/solidale/`) · `/pause/` (gli articoli, ex blog) · `/contatti/`
- `/privacy/` · `/cookie/` · `/termini/` e il pop-up di consenso
- `/en/…` stessa struttura in inglese (gli articoli restano in italiano, con avviso)
- i vecchi indirizzi di marcopalmas.it (`articoli.html`, `chi-sono.html`, ogni articolo…) rimandano alle nuove pagine

## Dove si cambiano le cose

| Cosa | File |
|---|---|
| Tutti i testi (IT e EN) | `src/content.js` |
| Privacy, cookie, termini | `src/legal.js` |
| Articoli (testo, data, copertina) | `src/articles/articles.json` e `src/content.js` (titoli EN, temi) |
| Stile e animazioni | `src/css/site.css` |
| Comportamento (menu, musica, consenso, effetti) | `src/js/site.js` |
| Pagine e struttura | `build.js` |
| Copertine degli articoli e pannelli | `tools/covers.js` (poi `node build.js`) |
| Immagine di anteprima social | `tools/og.js` |

Dopo ogni modifica: `node build.js` ricostruisce `docs/`, poi commit e push con GitHub Desktop.

## Pubblicazione

GitHub Pages serve la cartella `docs/` del ramo `main`.

**Al lancio sul dominio marcopalmas.it** (quando Marco chiude il vecchio sito):

```
SITE_URL=https://marcopalmas.it NOINDEX=0 node build.js
echo marcopalmas.it > docs/CNAME
```

Poi commit, push, e in GitHub › Settings › Pages impostare il dominio. Fino ad allora il sito è marcato `noindex`, così non compete con quello vecchio nelle ricerche.

## Cose da sapere

- La musica zen è generata nel browser (Web Audio): nessun file audio, nessun diritto da pagare.
- Il modulo newsletter (Brevo) si carica solo se la persona lo chiede e ha attivato i contenuti di terze parti.
- Le pagine legali sono scritte sui servizi realmente usati: vanno riviste da un professionista prima del lancio definitivo.
- Su A001 (exFAT) macOS crea file `._*`: sono ignorati da `.gitignore`.
