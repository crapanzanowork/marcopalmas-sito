// Testi legali (privacy, cookie, termini) in italiano e inglese.
// Sono testi informativi scritti sui servizi realmente usati dal sito: vanno fatti rivedere da un professionista prima del lancio ufficiale.
const OWNER = 'Marco Palmas';
const SEAT = 'Taranto (TA), Italia';
const MAIL = 'mindlab.mindfulness@gmail.com';
const UPDATED = { it: '7 dicembre 2026', en: '7 December 2026' };

const it = {
  privacy: {
    title: 'Informativa sulla privacy', desc: 'Come questo sito tratta i dati personali: titolare, dati, finalità, newsletter, diritti.',
    lead: 'Informativa sul trattamento dei dati personali degli utenti che consultano questo sito, ai sensi del Regolamento (UE) 2016/679 (GDPR).',
    sections: [
      { h: '1. Titolare del trattamento', p: [`Il Titolare è ${OWNER}, con sede in ${SEAT}. Per qualsiasi richiesta sul trattamento dei dati personali puoi scrivere a <a href="mailto:${MAIL}">${MAIL}</a>.`] },
      { h: '2. Che dati trattiamo', p: ['Navigare il sito non richiede di fornire dati personali. Possono essere trattati:'], ul: [
        'dati tecnici di navigazione (come l’indirizzo IP e la data e ora della richiesta) che il servizio di hosting registra per far funzionare e proteggere il sito;',
        'l’indirizzo email, se scegli di iscriverti alla newsletter;',
        'le informazioni che decidi di inviarci scrivendoci su WhatsApp o per email;',
        'le tue scelte di lingua, luce, musica e consenso, che restano sul tuo dispositivo (vedi la Cookie policy).'] },
      { h: '3. Cosa non facciamo', p: ['Questo sito non usa strumenti di analisi o statistica, non usa cookie pubblicitari o di profilazione, non incorpora pixel di tracciamento e non carica font o script da servizi esterni: i caratteri tipografici sono ospitati sul sito stesso.'] },
      { h: '4. Finalità e basi giuridiche', ul: [
        'consentire la consultazione del sito e garantirne la sicurezza: legittimo interesse del Titolare (art. 6.1.f GDPR);',
        'inviare la newsletter: tuo consenso (art. 6.1.a GDPR), revocabile in qualsiasi momento;',
        'rispondere ai messaggi che ci invii: esecuzione di misure precontrattuali o legittimo interesse (art. 6.1.b e 6.1.f GDPR);',
        'adempiere a obblighi di legge (art. 6.1.c GDPR).'] },
      { h: '5. Newsletter', p: ['Il modulo di iscrizione è fornito da Brevo (Sendinblue) e non viene caricato finché non lo richiedi con un clic e non hai attivato i contenuti di terze parti. Fino a quel momento nessun dato viene inviato a Brevo. L’indirizzo email è usato solo per gestire l’iscrizione e inviare la newsletter. Puoi disiscriverti in qualsiasi momento dal link presente in ogni messaggio o scrivendoci. Per saperne di più consulta la privacy policy di Brevo.'] },
      { h: '6. Servizi di terzi', p: ['Il sito è pubblicato tramite un servizio di hosting (GitHub Pages) che può trattare dati tecnici come l’indirizzo IP, anche al di fuori dello Spazio economico europeo, secondo le garanzie previste dalla normativa. I collegamenti verso WhatsApp, Instagram, YouTube ed email portano fuori dal sito: da quel momento si applicano le informative di quei servizi, di cui sono titolari autonomi.'] },
      { h: '7. Modalità e sicurezza', p: ['I dati sono trattati con strumenti elettronici e con misure tecniche e organizzative proporzionate alla loro natura, per prevenire accessi non autorizzati, perdita o uso improprio.'] },
      { h: '8. Conservazione', p: ['I dati sono conservati per il tempo necessario alle finalità indicate. Per la newsletter, fino alla disiscrizione. I messaggi ricevuti sono conservati per il tempo necessario a rispondere e a gestire l’eventuale rapporto che ne nasce.'] },
      { h: '9. Comunicazione dei dati', p: ['I dati non sono venduti né ceduti a terzi per finalità commerciali. Possono essere trattati dai fornitori tecnici indicati sopra, che agiscono secondo la normativa applicabile.'] },
      { h: '10. I tuoi diritti', p: [`Puoi chiedere in qualsiasi momento accesso, rettifica, cancellazione, limitazione, opposizione e portabilità dei dati (artt. 15–22 GDPR) e revocare il consenso dato, scrivendo a <a href="mailto:${MAIL}">${MAIL}</a>. Hai inoltre il diritto di proporre reclamo al Garante per la protezione dei dati personali (<a href="https://www.garanteprivacy.it" rel="noopener" target="_blank">garanteprivacy.it</a>).`] },
      { h: '11. Minori', p: ['Il sito non è rivolto a minori di 14 anni e non raccoglie consapevolmente i loro dati.'] },
      { h: '12. Modifiche', p: ['Questa informativa può essere aggiornata. La data di ultimo aggiornamento è indicata in alto.'] },
    ],
  },
  cookie: {
    title: 'Cookie policy', desc: 'Quali dati restano sul tuo dispositivo quando usi questo sito e come gestirli.',
    lead: 'Questo sito non imposta cookie propri e non usa cookie di profilazione o pubblicità. Usa il localStorage del tuo browser, una memoria locale, per ricordare alcune tue scelte.',
    sections: [
      { h: 'Cosa viene salvato sul tuo dispositivo', table: [
        ['Nome', 'A cosa serve', 'Tipo', 'Durata'],
        ['mp.consent', 'Ricorda le tue scelte sul consenso, per non mostrarti di nuovo il riquadro iniziale.', 'Necessario', '12 mesi, poi te lo chiediamo di nuovo'],
        ['mp.lang', 'Ricorda la lingua scelta.', 'Preferenza', 'Finché non lo cancelli'],
        ['mp.theme', 'Ricorda se hai scelto luce accesa o spenta.', 'Preferenza', 'Finché non lo cancelli'],
        ['mp.music', 'Ricorda se hai acceso la musica.', 'Preferenza', 'Finché non lo cancelli'],
      ] },
      { h: 'Preferenze', p: ['Le preferenze (lingua, luce, musica) vengono salvate solo se le hai attivate nel riquadro del consenso. Se le rifiuti, le tue scelte valgono solo per la visita in corso.'] },
      { h: 'Contenuti di terze parti', p: ['Il modulo della newsletter è fornito da Brevo e si carica solo se lo richiedi con un clic dopo aver attivato i contenuti di terze parti. Quando si carica, Brevo può usare propri cookie secondo la propria informativa. Prima di allora nessun servizio esterno viene contattato.'] },
      { h: 'Come cambiare idea', p: ['Puoi cambiare le tue scelte in qualsiasi momento dal pulsante «Gestisci preferenze» in fondo a ogni pagina. Puoi anche cancellare i dati del sito dalle impostazioni del tuo browser.'] },
    ],
  },
  terms: {
    title: 'Termini e condizioni', desc: 'Le regole di utilizzo del sito: natura dei contenuti, percorsi, proprietà intellettuale, responsabilità.',
    lead: 'Questi termini regolano l’uso del sito. Continuando la navigazione e accettando il riquadro iniziale dichiari di averli letti e di accettarli.',
    sections: [
      { h: '1. Chi siamo', p: [`Il sito è gestito da ${OWNER}, ${SEAT}. Contatti: <a href="mailto:${MAIL}">${MAIL}</a>.`] },
      { h: '2. Natura informativa dei contenuti', p: ['Gli articoli e gli altri contenuti hanno scopo informativo e di riflessione personale. Non costituiscono consulenza medica, psicologica o psicoterapeutica e non sostituiscono il parere di un professionista. La mindfulness è un allenamento dell’attenzione e non è una terapia. In caso di emergenza o di forte disagio rivolgiti al tuo medico o ai servizi di emergenza (112).'] },
      { h: '3. Percorsi e consulenze', p: ['Le pagine dedicate ai percorsi MindLab, alle consulenze e alle iniziative descrivono le proposte in modo generale. Prezzi, date, disponibilità e condizioni di partecipazione vengono comunicati direttamente prima dell’iscrizione, tramite i contatti indicati. Il sito non effettua vendite online né raccoglie pagamenti.'] },
      { h: '4. MindLab Solidale', p: ['Le modalità di accesso all’iniziativa e le categorie a cui è rivolta sono descritte nella pagina dedicata e vanno concordate con il Titolare prima dell’avvio del percorso.'] },
      { h: '5. Proprietà intellettuale', p: ['Testi, immagini, loghi, grafiche e altri materiali del sito sono di proprietà del Titolare o usati con le necessarie autorizzazioni, e sono protetti dalla normativa sul diritto d’autore. Puoi citarli e condividerli indicando la fonte e un link al sito; ogni altro uso richiede autorizzazione scritta.'] },
      { h: '6. Uso corretto del sito', p: ['Ti impegni a usare il sito in modo lecito, senza comprometterne il funzionamento o la sicurezza e senza tentare accessi non autorizzati.'] },
      { h: '7. Collegamenti e contenuti di terzi', p: ['Il sito contiene collegamenti a servizi esterni (per esempio WhatsApp, Instagram, YouTube, Brevo e fonti citate negli articoli). Non controlliamo i loro contenuti né le loro politiche e non ne siamo responsabili.'] },
      { h: '8. Limitazione di responsabilità', p: ['Ci impegniamo a mantenere i contenuti corretti e aggiornati, ma il sito è fornito «così com’è», senza garanzie di completezza o continuità del servizio. Nei limiti consentiti dalla legge, il Titolare non risponde di danni derivanti dall’uso del sito o dall’affidamento ai suoi contenuti.'] },
      { h: '9. Privacy e cookie', p: ['Il trattamento dei dati personali è descritto nell’Informativa sulla privacy e nella Cookie policy, che fanno parte di questi termini.'] },
      { h: '10. Modifiche', p: ['Possiamo aggiornare questi termini. La versione in vigore è quella pubblicata in questa pagina, con la data di ultimo aggiornamento.'] },
      { h: '11. Legge applicabile e foro', p: ['Si applica la legge italiana. Per ogni controversia è competente il foro del luogo di residenza o domicilio del consumatore, se previsto dalla legge; in ogni altro caso il foro competente per legge.'] },
    ],
  },
};

const en = {
  privacy: {
    title: 'Privacy notice', desc: 'How this site handles personal data: controller, data, purposes, newsletter, rights.',
    lead: 'Notice on the processing of personal data of users who visit this site, under Regulation (EU) 2016/679 (GDPR).',
    sections: [
      { h: '1. Data controller', p: [`The controller is ${OWNER}, based in ${SEAT}. For any request about the processing of personal data you can write to <a href="mailto:${MAIL}">${MAIL}</a>.`] },
      { h: '2. What data we process', p: ['Browsing the site does not require you to provide personal data. The following may be processed:'], ul: [
        'technical browsing data (such as the IP address and the date and time of the request) that the hosting service records to run and protect the site;',
        'your email address, if you choose to subscribe to the newsletter;',
        'the information you choose to send us by writing on WhatsApp or by email;',
        'your choices of language, light, music and consent, which stay on your device (see the Cookie policy).'] },
      { h: '3. What we don’t do', p: ['This site uses no analytics or statistics tools, no advertising or profiling cookies, no tracking pixels, and loads no fonts or scripts from external services: typefaces are hosted on the site itself.'] },
      { h: '4. Purposes and legal bases', ul: [
        'allowing you to browse the site and keeping it secure: legitimate interest of the controller (art. 6.1.f GDPR);',
        'sending the newsletter: your consent (art. 6.1.a GDPR), which you can withdraw at any time;',
        'replying to the messages you send us: pre-contractual measures or legitimate interest (art. 6.1.b and 6.1.f GDPR);',
        'complying with legal obligations (art. 6.1.c GDPR).'] },
      { h: '5. Newsletter', p: ['The sign-up form is provided by Brevo (Sendinblue) and is not loaded until you request it with a click and have enabled third-party content. Until then, no data is sent to Brevo. Your email address is used only to manage the subscription and send the newsletter. You can unsubscribe at any time from the link in every message or by writing to us. For more information see Brevo’s privacy policy.'] },
      { h: '6. Third-party services', p: ['The site is published through a hosting service (GitHub Pages) that may process technical data such as the IP address, also outside the European Economic Area, under the safeguards provided by law. Links to WhatsApp, Instagram, YouTube and email take you off the site: from that moment the notices of those services apply, and they are independent controllers.'] },
      { h: '7. Methods and security', p: ['Data is processed with electronic tools and with technical and organisational measures proportionate to its nature, to prevent unauthorised access, loss or misuse.'] },
      { h: '8. Retention', p: ['Data is kept for as long as needed for the stated purposes. For the newsletter, until you unsubscribe. Messages received are kept for as long as needed to reply and to manage any relationship that follows.'] },
      { h: '9. Disclosure', p: ['Data is neither sold nor transferred to third parties for commercial purposes. It may be processed by the technical providers named above, who act under applicable law.'] },
      { h: '10. Your rights', p: [`You can ask at any time for access, rectification, erasure, restriction, objection and portability of your data (arts. 15–22 GDPR) and withdraw any consent given, by writing to <a href="mailto:${MAIL}">${MAIL}</a>. You also have the right to lodge a complaint with the Italian data protection authority (<a href="https://www.garanteprivacy.it" rel="noopener" target="_blank">garanteprivacy.it</a>).`] },
      { h: '11. Children', p: ['The site is not aimed at children under 14 and does not knowingly collect their data.'] },
      { h: '12. Changes', p: ['This notice may be updated. The date of the last update is shown at the top.'] },
    ],
  },
  cookie: {
    title: 'Cookie policy', desc: 'What stays on your device when you use this site and how to manage it.',
    lead: 'This site sets no cookies of its own and uses no profiling or advertising cookies. It uses your browser’s localStorage, a local memory, to remember some of your choices.',
    sections: [
      { h: 'What is saved on your device', table: [
        ['Name', 'What it is for', 'Type', 'Duration'],
        ['mp.consent', 'Remembers your consent choices, so the opening panel isn’t shown again.', 'Necessary', '12 months, then we ask again'],
        ['mp.lang', 'Remembers the language you chose.', 'Preference', 'Until you delete it'],
        ['mp.theme', 'Remembers whether you chose light on or off.', 'Preference', 'Until you delete it'],
        ['mp.music', 'Remembers whether you turned the music on.', 'Preference', 'Until you delete it'],
      ] },
      { h: 'Preferences', p: ['Preferences (language, light, music) are saved only if you enabled them in the consent panel. If you decline, your choices apply only to the current visit.'] },
      { h: 'Third-party content', p: ['The newsletter form is provided by Brevo and loads only if you request it with a click after enabling third-party content. When it loads, Brevo may use its own cookies according to its own notice. Before then, no external service is contacted.'] },
      { h: 'How to change your mind', p: ['You can change your choices at any time with the “Manage preferences” button at the bottom of every page. You can also delete the site’s data from your browser settings.'] },
    ],
  },
  terms: {
    title: 'Terms and conditions', desc: 'The rules for using the site: nature of the content, courses, intellectual property, liability.',
    lead: 'These terms govern the use of the site. By continuing to browse and accepting the opening panel you state that you have read and accept them.',
    sections: [
      { h: '1. Who we are', p: [`The site is run by ${OWNER}, ${SEAT}. Contact: <a href="mailto:${MAIL}">${MAIL}</a>.`] },
      { h: '2. Informational nature of the content', p: ['Articles and other content are for information and personal reflection. They are not medical, psychological or psychotherapeutic advice and do not replace the opinion of a professional. Mindfulness is attention training and is not therapy. In an emergency or in case of severe distress, contact your doctor or emergency services (112 in Italy).'] },
      { h: '3. Courses and consultations', p: ['The pages on MindLab courses, consultations and initiatives describe the offers in general terms. Prices, dates, availability and conditions of participation are communicated directly before enrolment, through the contacts shown. The site does not sell online or collect payments.'] },
      { h: '4. MindLab Solidale', p: ['How to access the initiative and the categories it is aimed at are described on the dedicated page and must be agreed with the controller before the course starts.'] },
      { h: '5. Intellectual property', p: ['Texts, images, logos, graphics and other materials on the site belong to the controller or are used with the necessary permission, and are protected by copyright law. You may quote and share them giving credit and a link to the site; any other use requires written permission.'] },
      { h: '6. Proper use of the site', p: ['You agree to use the site lawfully, without compromising its operation or security and without attempting unauthorised access.'] },
      { h: '7. Links and third-party content', p: ['The site contains links to external services (for example WhatsApp, Instagram, YouTube, Brevo and sources cited in articles). We do not control their content or policies and are not responsible for them.'] },
      { h: '8. Limitation of liability', p: ['We strive to keep content accurate and up to date, but the site is provided “as is”, without guarantees of completeness or continuity of service. To the extent permitted by law, the controller is not liable for damages arising from use of the site or reliance on its content.'] },
      { h: '9. Privacy and cookies', p: ['The processing of personal data is described in the Privacy notice and the Cookie policy, which form part of these terms.'] },
      { h: '10. Changes', p: ['We may update these terms. The version in force is the one published on this page, with the date of the last update.'] },
      { h: '11. Governing law and jurisdiction', p: ['Italian law applies. For any dispute, the court of the consumer’s place of residence or domicile is competent, where provided by law; in any other case the court competent by law.'] },
    ],
  },
};

module.exports = { legal: { it, en }, UPDATED };
