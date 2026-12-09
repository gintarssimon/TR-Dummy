'use strict';

/* ==========================================================================
 * Demo: Anfrage zur Herkunft des Vermögens (im versteckten Demo-Menü einschaltbar, standardmäßig aus).
 * Hinweis oben im Kopf + Chat mit dem Kundenservice. Das „Hochladen“ ist nur simuliert:
 * es öffnet sich keine Dateiauswahl und es werden keine Dokumente gespeichert oder übertragen.
 * ========================================================================== */

const LS_KYC = 'cash-unterkonten-kyc';
const LS_KYC_MODE = 'cash-unterkonten-kyc-modus';

const KYC_SOURCES = [
  { id: 'salary', label: 'Gehalt und Ersparnisse', ask: 'Bitte lade dafür Nachweise hoch, zum Beispiel deine Gehaltsabrechnungen der letzten Monate oder Kontoauszüge, auf denen der Vermögensaufbau zu sehen ist.', docs: ['Gehaltsabrechnungen_2026.pdf', 'Kontoauszuege_12_Monate.pdf'] },
  { id: 'inherit', label: 'Erbschaft oder Schenkung', ask: 'Bitte lade dafür einen Nachweis hoch, zum Beispiel den Erbschein, das Testament mit Eröffnungsprotokoll oder einen Schenkungsvertrag.', docs: ['Erbschein.pdf', 'Eroeffnungsprotokoll.pdf'] },
  { id: 'property', label: 'Verkauf einer Immobilie', ask: 'Bitte lade dafür den notariellen Kaufvertrag hoch und einen Kontoauszug, auf dem der Zahlungseingang zu sehen ist.', docs: ['Kaufvertrag_Notar.pdf', 'Kontoauszug_Zahlungseingang.pdf'] },
  { id: 'company', label: 'Unternehmensverkauf oder Beteiligung', ask: 'Bitte lade dafür den Anteilskaufvertrag oder Gesellschafterbeschluss hoch und einen Kontoauszug mit dem Zahlungseingang.', docs: ['Anteilskaufvertrag.pdf', 'Gesellschafterbeschluss.pdf'] },
  { id: 'crypto', label: 'Kryptowährungen', ask: 'Bitte lade dafür eine Transaktionshistorie deiner Börse oder Wallet hoch, aus der Kauf und Verkauf hervorgehen.', docs: ['Transaktionshistorie_Exchange.pdf', 'Auszahlung_Bankkonto.pdf'] },
  { id: 'other', label: 'Sonstiges', ask: 'Danke für die Erklärung! Bitte lade einen passenden Nachweis hoch, zum Beispiel einen Vertrag oder Kontoauszug.', docs: ['Nachweis.pdf', 'Kontoauszug.pdf'] },
];

function loadKycPref() {
  try {
    ui.notice = localStorage.getItem(LS_KYC) === '1';
    ui.kycEndless = localStorage.getItem(LS_KYC_MODE) === 'endless';
  } catch (e) {
    ui.notice = false;
    ui.kycEndless = false;
  }
}
function saveKycPref() {
  try {
    localStorage.setItem(LS_KYC, ui.notice ? '1' : '0');
    localStorage.setItem(LS_KYC_MODE, ui.kycEndless ? 'endless' : 'normal');
  } catch (e) {
    /* ignore */
  }
}

const kycAgent = () => {
  const R = makeRand(hashStr(S.seed + '|agent'));
  return R.pick(POOL.first.filter((n) => n !== S.user.first));
};
const kycStatus = () => (S.kyc ? S.kyc.status : 'open');
const kycBusy = () => !!(S.kyc && S.kyc.queue && S.kyc.queue.length);

function noticeHTML() {
  if (!ui.notice) return '';
  const st = kycStatus();
  const more = st === 'open' && S.kyc && S.kyc.round > 0;
  const text = st === 'done' ? 'Herkunft deines Vermögens bestätigt' : st === 'review' ? 'Nachweis zur Herkunft wird geprüft' : more ? 'Weitere Nachweise erforderlich' : 'Herkunft deines Vermögens angeben';
  return `<button class="notice st-${st}" data-a="kycOpen"><i>${st === 'done' ? ICON.check : ICON.g_chat}</i><span>${text}</span></button>`;
}

/* ---------- Modus „Support gibt sich nie zufrieden“ ----------
 * Jede Antwort zieht eine neue, zunehmend absurde Nachforderung nach sich. Nach dem letzten Eintrag
 * beginnt der Vorgang „aus technischen Gründen“ von vorn. Beenden lässt sich das nur über das Demo-Menü. */

const KYC_ENDLESS = [
  { say: ['Danke! Wir benötigen allerdings noch einen Nachweis über die Herkunft der Mittel, aus denen dieses Vermögen ursprünglich entstanden ist.'], doc: 'Herkunft_der_Herkunft.pdf' },
  { say: ['Danke. Bitte schick uns außerdem lückenlos die Kontoauszüge der letzten zehn Jahre, von allen Konten, die du je hattest.'], doc: 'Kontoauszuege_2016-2026.pdf' },
  { say: ['Super, fast geschafft! Auf Seite 214 ist eine Kartenzahlung über 12,80 € mit dem Verwendungszweck „Pizza Funghi“. Kannst du uns dazu bitte einen Beleg senden?'], doc: 'Kassenbon_Pizza_Funghi.pdf' },
  { say: ['Danke für den Kassenbon. Leider ist er nicht notariell beglaubigt. Bitte reiche ihn beglaubigt nach.'], doc: 'Kassenbon_Pizza_beglaubigt.pdf' },
  { say: ['Prima. Jetzt fehlt nur noch ein Nachweis, woher das Geld für die Pizza stammt.'], doc: 'Herkunft_Pizzageld.pdf' },
  { say: ['Das Dokument ist leider im falschen Format. Wir akzeptieren nur PDF/A-3 in Graustufen, höchstens 2 MB, mit genau 2,5 cm Seitenrand.'], doc: 'Herkunft_Pizzageld_PDF-A-3_grau.pdf' },
  { say: ['Danke! Bitte schick uns noch ein Foto, auf dem du das Dokument in der Hand hältst. Bei Tageslicht und mit neutralem Gesichtsausdruck.'], doc: 'Foto_mit_Dokument.jpg' },
  { say: ['Auf dem Foto lächelst du leider ganz leicht. Bitte noch einmal mit wirklich neutralem Gesichtsausdruck.'], doc: 'Foto_mit_Dokument_neutral.jpg' },
  { say: ['Danke! Erklär uns bitte zusätzlich in höchstens drei Zeichen, warum du so viel Geld hast.'], text: true },
  { say: ['Vielen Dank. Zur Sicherheit benötigen wir noch die Geburtsurkunde deiner Großmutter, in Kopie und im Original.'], doc: 'Geburtsurkunde_Oma.pdf' },
  { say: ['Wir haben deinen Fall an unsere Fachabteilung weitergeleitet.', 'Die Fachabteilung hat geantwortet: Bitte schick alles noch einmal, diesmal in umgekehrter Reihenfolge.'], doc: 'Alles_nochmal_rueckwaerts.zip' },
  { say: ['Danke! Aus technischen Gründen müssen wir den Vorgang leider neu starten.', 'Woher stammt der Großteil deines Vermögens?'], restart: true },
];
const KYC_COMPLAIN = [
  { say: 'Das verstehe ich total, und vielen Dank für deine Geduld! Leider sind wir gesetzlich verpflichtet, ganz genau hinzuschauen. Den letzten Nachweis bräuchten wir trotzdem noch.' },
  { say: 'Absolut nachvollziehbar! Es ist wirklich nur noch dieser eine Nachweis. Versprochen.' },
  { say: 'Ich habe deinen Hinweis an die Fachabteilung weitergegeben. Sie bittet um einen Nachweis, dass du bereits alles geschickt hast.', doc: 'Nachweis_dass_alles_geschickt.pdf' },
  { say: 'Danke für dein Feedback! Ich habe es als Beschwerde erfasst. Für die Bearbeitung der Beschwerde benötigen wir noch einen Nachweis über die Herkunft deines Vermögens.' },
];
const KYC_HOWLONG = [
  'Wir sind fast fertig! Schätzungsweise fehlen noch drei bis fünf Nachweise.',
  'Nicht mehr lange. Schätzungsweise noch fünf bis elf Nachweise.',
  'Das hängt ganz von dir ab! Aktuell rechnen wir mit noch zwölf bis vierzig Nachweisen.',
  'Laut System bist du schon bei 97 %. Die letzten 3 % dauern erfahrungsgemäß am längsten.',
];
const isEndless = () => !!ui.kycEndless;

/** Nächste Nachforderung im Endlos-Modus. */
function kycEndlessNext(prefix) {
  const k = S.kyc;
  const e = KYC_ENDLESS[(k.round || 0) % KYC_ENDLESS.length];
  k.round = (k.round || 0) + 1;
  k.want = e.doc || null;
  k.step = e.restart ? 'source' : e.text ? 'short' : 'docs';
  if (e.restart) k.restarts = (k.restarts || 0) + 1;
  kycSay((prefix ? [prefix] : []).concat(e.say));
}

/* ---------- Ablauf ---------- */

function kycPush(from, text, extra) {
  const k = S.kyc;
  k.msgs.push(Object.assign({ id: k.seq++, from, text, ts: Date.now() }, extra || {}));
  save();
}

let kycTimer = null;
/** Nachrichten des Supports nacheinander mit „schreibt …“-Anzeige ausliefern. */
function kycSay(texts) {
  S.kyc.queue.push(...texts);
  save();
  kycPump();
}
function kycPump() {
  if (kycTimer || !kycBusy()) return;
  const next = S.kyc.queue[0];
  const delay = reduceMotion() ? 200 : clamp(450 + next.length * 16, 900, 2300);
  render();
  kycTimer = setTimeout(() => {
    kycTimer = null;
    if (!S.kyc || !S.kyc.queue.length) return;
    kycPush('agent', S.kyc.queue.shift());
    render();
    kycPump();
  }, delay);
}

function kycStart() {
  const total = cashTotal() + pfValue();
  S.kyc = { seq: 1, msgs: [], queue: [], step: 'source', status: 'open', source: null, docs: 0, startedAt: Date.now() };
  const first = total >= 15000
    ? `Wir haben gesehen, dass dein Vermögen bei uns inzwischen ${eur(total)} beträgt. Als Bank sind wir nach dem Geldwäschegesetz verpflichtet, die Herkunft größerer Vermögenswerte nachzuvollziehen.`
    : 'Im Rahmen unserer regelmäßigen Überprüfung sind wir nach dem Geldwäschegesetz verpflichtet, die Herkunft deines Vermögens nachzuvollziehen.';
  kycSay([`Hallo ${S.user.first}, hier ist ${kycAgent()} vom Kundenservice.`, first, 'Das ist reine Routine und dauert nur ein paar Minuten. Woher stammt der Großteil deines Vermögens?']);
}

/** Nach einem Neuladen mitten im Tippen: ausstehende Nachrichten sofort zustellen. */
function kycFlush() {
  if (!S.kyc || !S.kyc.queue || !S.kyc.queue.length) return;
  S.kyc.queue.splice(0).forEach((t) => kycPush('agent', t));
}

const kycSource = () => KYC_SOURCES.find((s) => s.id === (S.kyc && S.kyc.source)) || KYC_SOURCES[0];

function kycQuickReplies() {
  const k = S.kyc;
  if (!k || kycBusy()) return [];
  if (k.step === 'source') return KYC_SOURCES.map((s) => ({ a: 'kycSource', id: s.id, label: s.label }));
  if (k.step === 'short') return [{ a: 'kycShort', id: '???', label: '???' }, { a: 'kycShort', id: 'Glück', label: 'Glück' }];
  if (k.step === 'docs' && isEndless() && k.docs) return [{ a: 'kycUpload', label: 'Dokument hochladen' }, { a: 'kycComplain', label: 'Ich habe doch schon alles geschickt' }, { a: 'kycHowLong', label: 'Wie lange dauert das noch?' }];
  if (k.step === 'docs') return k.docs ? [{ a: 'kycUpload', label: 'Weiteres Dokument hochladen' }, { a: 'kycFinish', label: 'Das war alles' }] : [{ a: 'kycUpload', label: 'Dokument hochladen' }];
  if (k.step === 'review') return [{ a: 'kycAsk', label: 'Wie lange dauert die Prüfung?' }];
  if (k.step === 'done') return [{ a: 'kycThanks', label: 'Danke!' }];
  return [];
}

/* ---------- Chat-Ansicht ---------- */

function msgHTML(m) {
  // ältere Nachrichten ohne Einblend-Animation (z. B. beim erneuten Öffnen des Chats)
  const seen = Date.now() - m.ts > 2500 ? 'seen' : '';
  if (m.kind === 'doc') {
    return `<div class="msg me doc ${seen}" data-key="m${m.id}"><i class="msg-doc">${ICON.g_doc}</i><span class="msg-info"><b>${esc(m.text)}</b><small>${(m.text.split('.').pop() || 'pdf').toUpperCase()} · ${m.size}</small><em class="msg-bar"><u></u></em></span><span class="msg-ok">${ICON.check}</span></div>`;
  }
  return `<div class="msg ${m.from} ${seen}" data-key="m${m.id}"><span>${esc(m.text)}</span><small>${timeShort(m.ts)}</small></div>`;
}

SHEETS.kyc = {
  html() {
    const k = S.kyc;
    const agent = kycAgent();
    const status = { open: 'Antwort erforderlich', review: 'In Prüfung', done: 'Abgeschlossen' }[kycStatus()];
    return `<div class="chat-head"><span class="chat-av">${esc(agent[0])}</span><div><h1 class="sh-title">Kundenservice</h1><p class="sh-sub">${esc(agent)} · ${status}</p></div></div>
      <div class="chat">
        <p class="msg-sys">Herkunft deines Vermögens · ${k ? dayShort(k.startedAt) : 'Heute'}</p>
        ${k ? k.msgs.map(msgHTML).join('') : ''}
        ${kycBusy() ? '<div class="msg agent typing" data-key="typing"><i></i><i></i><i></i></div>' : ''}
      </div>`;
  },
  bottom(p) {
    const qr = kycQuickReplies();
    const k = S.kyc;
    const ph = k && k.step === 'other' ? 'Beschreibe kurz die Herkunft …' : 'Nachricht schreiben …';
    return `${qr.length ? `<div class="qr">${qr.map((q) => `<button class="chip" data-a="${q.a}" ${q.id ? `data-id="${q.id}"` : ''}>${q.label}</button>`).join('')}</div>` : ''}
      <div class="searchbar"><label class="sfield">${ICON.g_chat}<input data-f="msg" placeholder="${ph}" autocomplete="off" enterkeyhint="send"></label><button class="sq light" data-a="kycSend" aria-label="Senden" ${(p.msg || '').trim() ? '' : 'disabled'}>${ICON.send}</button></div>`;
  },
};

/* ---------- Aktionen (werden in app.js in ACTIONS übernommen) ---------- */

const KYC_ACTIONS = {
  kycOpen() {
    if (!S.kyc) kycStart();
    if (!ui.sheets.some((s) => s.type === 'kyc')) openSheet('kyc', { msg: '' });
    kycPump();
  },
  kycSource(d) {
    const s = KYC_SOURCES.find((x) => x.id === d.id);
    if (!s || kycBusy()) return;
    S.kyc.source = s.id;
    kycPush('me', s.label);
    if (s.id === 'other') {
      S.kyc.step = 'other';
      kycSay(['Magst du kurz beschreiben, woher das Geld stammt?']);
    } else {
      S.kyc.step = 'docs';
      kycSay(['Danke! ' + s.ask]);
    }
  },
  kycUpload() {
    if (kycBusy()) return;
    if (isEndless() && S.kyc.round > 0) {
      const name = S.kyc.want || kycSource().docs[0];
      const R = makeRand(hashStr(S.seed + '|doc|' + S.kyc.docs));
      kycPush('me', name, { kind: 'doc', size: nf01.format(R.f(0.3, 3.8)) + ' MB' });
      S.kyc.docs++;
      kycEndlessNext();
      return;
    }
    const src = kycSource();
    const name = src.docs[Math.min(S.kyc.docs, src.docs.length - 1)].replace(/\.pdf$/, S.kyc.docs >= src.docs.length ? '_' + (S.kyc.docs + 1) + '.pdf' : '.pdf');
    const R = makeRand(hashStr(S.seed + '|doc|' + S.kyc.docs));
    kycPush('me', name, { kind: 'doc', size: nf01.format(R.f(0.3, 3.8)) + ' MB' });
    S.kyc.docs++;
    if (isEndless()) {
      kycEndlessNext(`Danke, ${name} ist angekommen.`);
      return;
    }
    kycSay([(S.kyc.docs === 1 ? `Danke, ${name} ist angekommen.` : 'Danke, ist ebenfalls angekommen.') + ' Hast du weitere Nachweise, oder war das alles?']);
  },
  kycFinish() {
    if (kycBusy()) return;
    kycPush('me', 'Das war alles.');
    if (isEndless()) {
      kycEndlessNext('Danke! Bevor wir mit der Prüfung starten können, brauchen wir noch eine Kleinigkeit.');
      return;
    }
    S.kyc.step = 'review';
    S.kyc.status = 'review';
    kycSay(['Perfekt, vielen Dank! Wir prüfen deine Unterlagen in der Regel innerhalb von 1 bis 3 Werktagen und melden uns hier im Chat.', 'Bis dahin kannst du die App ganz normal nutzen.']);
  },
  kycAsk() {
    if (kycBusy()) return;
    kycPush('me', 'Wie lange dauert die Prüfung?');
    kycSay(['Meistens geht es schneller: Die meisten Prüfungen sind innerhalb eines Werktages abgeschlossen. Ich melde mich hier, sobald wir fertig sind.']);
  },
  kycThanks() {
    if (kycBusy()) return;
    kycPush('me', 'Danke!');
    kycSay(['Sehr gern! Wenn du noch Fragen hast, schreib uns einfach jederzeit.']);
  },
  kycComplain() {
    if (kycBusy()) return;
    const k = S.kyc;
    kycPush('me', 'Ich habe doch schon alles geschickt.');
    const c = KYC_COMPLAIN[(k.complaints || 0) % KYC_COMPLAIN.length];
    k.complaints = (k.complaints || 0) + 1;
    if (c.doc) k.want = c.doc;
    kycSay([c.say]);
  },
  kycHowLong() {
    if (kycBusy()) return;
    const k = S.kyc;
    kycPush('me', 'Wie lange dauert das noch?');
    kycSay([KYC_HOWLONG[(k.asks || 0) % KYC_HOWLONG.length]]);
    k.asks = (k.asks || 0) + 1;
  },
  kycShort(d, sheet) {
    if (kycBusy()) return;
    KYC_ACTIONS.kycSend({}, sheet, d.id);
  },
  kycEndlessToggle() {
    ui.kycEndless = !ui.kycEndless;
    saveKycPref();
    render();
  },
  kycSend(d, sheet, preset) {
    const text = (preset || (sheet && sheet.p.msg) || '').trim();
    if (!text || !S.kyc || kycBusy()) return;
    if (!preset && sheet) sheet.p.msg = '';
    kycPush('me', text);
    const k = S.kyc;
    if (k.step === 'short') {
      const n = Array.from(text).length;
      if (n <= 3) kycEndlessNext('Danke, das hilft uns sehr.');
      else kycSay([`Das sind leider ${n} Zeichen. Bitte versuch es noch einmal mit höchstens drei.`]);
    } else if (k.step === 'other') {
      k.step = 'docs';
      kycSay([kycSource().ask]);
    } else if (k.step === 'source') {
      kycSay(['Danke! Damit ich das richtig zuordnen kann: Woher stammt der Großteil deines Vermögens? Wähle einfach eine der Optionen unten.']);
    } else if (k.step === 'docs') {
      kycSay(['Danke für die Info! Bitte lade auch einen Nachweis hoch, damit wir die Prüfung abschließen können.']);
    } else if (k.step === 'review') {
      kycSay(['Deine Unterlagen sind gerade in Prüfung. Sobald wir fertig sind, melde ich mich hier.']);
    } else {
      kycSay(['Gern! Kann ich sonst noch etwas für dich tun?']);
    }
    const node = sheetNode(sheet);
    const inp = node && node.querySelector('[data-f="msg"]');
    if (inp) inp.value = '';
  },
  /* Demo-Menü */
  kycToggle() {
    ui.notice = !ui.notice;
    saveKycPref();
    render();
  },
  kycApprove() {
    if (!S.kyc || S.kyc.status === 'done') return;
    S.kyc.queue.length = 0;
    S.kyc.step = 'done';
    S.kyc.status = 'done';
    kycSay(['Gute Nachrichten: Wir haben deine Unterlagen geprüft, alles ist in Ordnung. Danke für deine Unterstützung!']);
    toast('Prüfung abgeschlossen');
  },
  kycReset() {
    clearTimeout(kycTimer);
    kycTimer = null;
    S.kyc = null;
    save();
    render();
    toast('Anfrage zurückgesetzt');
  },
};
