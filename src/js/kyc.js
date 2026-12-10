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
  const k = S.kyc;
  const more = st === 'open' && k && k.round > 0;
  const text = st === 'done' ? 'Herkunft deines Vermögens bestätigt' : st === 'review' ? 'Nachweis zur Herkunft wird geprüft' : more ? KYC_PILL[(k.round - 1) % KYC_PILL.length] : 'Herkunft deines Vermögens angeben';
  const unread = k && k.unread ? `<em class="notice-n">${k.unread}</em>` : '';
  return `<button class="notice st-${st}" data-a="kycOpen"><i>${st === 'done' ? ICON.check : ICON.g_chat}</i><span>${text}</span>${unread}</button>`;
}

const isEndless = () => !!ui.kycEndless;

/* ---------- Ablauf ---------- */

function kycPush(from, text, extra) {
  const k = S.kyc;
  k.msgs.push(Object.assign({ id: k.seq++, from, text, ts: Date.now() }, extra || {}));
  save();
}

let kycTimer = null;
const kycItem = (x) => (typeof x === 'string' ? { t: 'agent', text: x } : x);
/** Nächster Eintrag ist eine Nachricht des Supports (dann „schreibt …“ anzeigen). */
const kycNextIsAgent = () => kycBusy() && kycItem(S.kyc.queue[0]).t !== 'sys';
function kycDeliver(it) {
  const k = S.kyc;
  const by = it.by !== undefined ? it.by : k.agent || 0;
  if (it.t === 'sys') kycPush('sys', it.text, { kind: 'sys', pct: it.pct });
  else if (it.t === 'agentdoc') kycPush('agent', it.text, { kind: 'doc', size: it.size, by });
  else if (it.t === 'deleted') kycPush('agent', 'Diese Nachricht wurde gelöscht.', { kind: 'deleted', by });
  else kycPush('agent', it.text, { by });
  if (it.agent !== undefined) k.agent = it.agent;
}
/** Nachrichten des Supports nacheinander mit „schreibt …“-Anzeige ausliefern. */
function kycSay(items) {
  S.kyc.queue.push(...items);
  save();
  kycPump();
}
function kycPump() {
  if (kycTimer || !kycBusy()) return;
  const next = kycItem(S.kyc.queue[0]);
  const delay = reduceMotion() ? 200 : next.t === 'sys' ? 700 : next.t === 'deleted' ? 1600 : clamp(450 + (next.text || '').length * 16, 900, 2300);
  render();
  kycTimer = setTimeout(() => {
    kycTimer = null;
    if (!S.kyc || !S.kyc.queue.length) return;
    kycDeliver(kycItem(S.kyc.queue.shift()));
    render();
    kycPump();
  }, delay);
}

function kycStart() {
  const total = cashTotal() + pfValue();
  S.kyc = { seq: 1, msgs: [], queue: [], step: 'source', status: 'open', source: null, docs: 0, startedAt: Date.now() };
  kycEnsure();
  const first = total >= 15000
    ? `Wir haben gesehen, dass dein Vermögen bei uns inzwischen ${eur(total)} beträgt. Als Bank sind wir nach dem Geldwäschegesetz verpflichtet, die Herkunft größerer Vermögenswerte nachzuvollziehen.`
    : 'Im Rahmen unserer regelmäßigen Überprüfung sind wir nach dem Geldwäschegesetz verpflichtet, die Herkunft deines Vermögens nachzuvollziehen.';
  kycSay([`Hallo ${S.user.first}, hier ist ${kycAgent()} vom Kundenservice.`, first, 'Das ist reine Routine und dauert nur ein paar Minuten. Woher stammt der Großteil deines Vermögens?']);
}

/** Nach einem Neuladen mitten im Tippen: ausstehende Nachrichten sofort zustellen. */
function kycFlush() {
  if (!S.kyc || !S.kyc.queue || !S.kyc.queue.length) return;
  S.kyc.queue.splice(0).forEach((t) => kycDeliver(kycItem(t)));
}

const kycSource = () => KYC_SOURCES.find((s) => s.id === (S.kyc && S.kyc.source)) || KYC_SOURCES[0];

function kycQuickReplies() {
  const k = S.kyc;
  if (!k || kycBusy()) return [];
  if (k.step === 'source') return KYC_SOURCES.map((s) => ({ a: 'kycSource', id: s.id, label: s.label }));
  if (k.step === 'text' && REQ[k.cur]) return (REQ[k.cur].suggest || []).map((t) => ({ a: 'kycShort', id: t, label: t }));
  if (k.step === 'choice' && REQ[k.cur]) return REQ[k.cur].choices(kycCtx(k.cur)).map((t, i) => ({ a: 'kycChoice', id: String(i), label: t }));
  if (k.step === 'docs' && isEndless() && k.round > 0) {
    return [
      { a: 'kycUpload', label: 'Dokument hochladen' },
      { a: 'kycComplain', label: 'Hab doch alles geschickt' },
      { a: 'kycHowLong', label: 'Wie lange noch?' },
      { a: 'kycMissing', label: 'Was fehlt noch?' },
      { a: 'kycEscalate', label: 'Vorgesetzte:n bitte' },
    ];
  }
  if (k.step === 'docs') return k.docs ? [{ a: 'kycUpload', label: 'Weiteres Dokument hochladen' }, { a: 'kycFinish', label: 'Das war alles' }] : [{ a: 'kycUpload', label: 'Dokument hochladen' }];
  if (k.step === 'review') return [{ a: 'kycAsk', label: 'Wie lange dauert die Prüfung?' }];
  if (k.step === 'done') return [{ a: 'kycThanks', label: 'Danke!' }];
  return [];
}

/* ---------- Chat-Ansicht ---------- */

function msgHTML(m, prev) {
  // ältere Nachrichten ohne Einblend-Animation (z. B. beim erneuten Öffnen des Chats)
  const seen = Date.now() - m.ts > 2500 ? 'seen' : '';
  const k = S.kyc;
  if (m.kind === 'sys') {
    const bar = m.pct !== undefined ? `<i class="sys-bar"><u style="width:${clamp(m.pct, 0, 100)}%"></u></i>` : '';
    return `<p class="msg-sys ${seen}" data-key="m${m.id}">${esc(m.text)}${bar}</p>`;
  }
  // Namensschild, sobald mehrere Mitarbeitende im Chat waren
  let name = '';
  if (m.from === 'agent' && k.agents && k.agents.length > 1 && (!prev || prev.from !== 'agent' || prev.by !== m.by)) {
    const a = k.agents[m.by || 0] || k.agents[0];
    name = `<p class="msg-name ${seen}" data-key="n${m.id}">${esc(a.name)} · ${esc(a.team)}</p>`;
  }
  if (m.kind === 'doc') {
    return `${name}<div class="msg ${m.from} doc ${seen}" data-key="m${m.id}"><i class="msg-doc">${ICON.g_doc}</i><span class="msg-info"><b>${esc(m.text)}</b><small>${(m.text.split('.').pop() || 'pdf').toUpperCase()} · ${m.size}</small><em class="msg-bar"><u></u></em></span><span class="msg-ok">${ICON.check}</span></div>`;
  }
  if (m.kind === 'deleted') return `${name}<div class="msg agent deleted ${seen}" data-key="m${m.id}"><span>${esc(m.text)}</span><small>${timeShort(m.ts)}</small></div>`;
  return `${name}<div class="msg ${m.from} ${seen}" data-key="m${m.id}"><span>${esc(m.text)}</span><small>${timeShort(m.ts)}</small></div>`;
}

SHEETS.kyc = {
  html() {
    const k = S.kyc;
    kycEnsure();
    const a = kycCurAgent() || { name: kycAgent(), team: 'Kundenservice' };
    const status = { open: 'Antwort erforderlich', review: 'In Prüfung', done: 'Abgeschlossen' }[kycStatus()];
    const akte = k && isEndless() && k.round ? `<p class="chat-akte" data-key="akte">Akte ${esc(k.ref)} · ${nf0.format(k.pages)} Seiten · ${k.agents.length} ${k.agents.length === 1 ? 'Person' : 'Personen'} beteiligt</p>` : '';
    return `<div class="chat-head"><span class="chat-av ${a.bot ? 'bot' : ''}">${esc(a.name[0])}</span><div><h1 class="sh-title">Kundenservice</h1><p class="sh-sub">${esc(a.name)}${a.team !== 'Kundenservice' ? ' · ' + esc(a.team) : ''} · ${status}</p></div></div>
      ${akte}
      <div class="chat">
        <p class="msg-sys">Herkunft deines Vermögens · ${k ? dayShort(k.startedAt) : 'Heute'}</p>
        ${k ? k.msgs.map((m, i) => msgHTML(m, k.msgs[i - 1])).join('') : ''}
        ${kycNextIsAgent() ? '<div class="msg agent typing" data-key="typing"><i></i><i></i><i></i></div>' : ''}
      </div>`;
  },
  bottom(p) {
    const qr = kycQuickReplies();
    const k = S.kyc;
    const ph = k && k.step === 'other' ? 'Beschreibe kurz die Herkunft …' : k && k.step === 'text' ? 'Deine Antwort …' : 'Nachricht schreiben …';
    return `${qr.length ? `<div class="qr ${qr.length > 3 ? 'scroll' : ''}" data-scroll="qr">${qr.map((q) => `<button class="chip" data-a="${q.a}" ${q.id ? `data-id="${q.id}"` : ''}>${q.label}</button>`).join('')}</div>` : ''}
      <div class="searchbar"><label class="sfield">${ICON.g_chat}<input data-f="msg" placeholder="${ph}" autocomplete="off" enterkeyhint="send"></label><button class="sq light" data-a="kycSend" aria-label="Senden" ${(p.msg || '').trim() ? '' : 'disabled'}>${ICON.send}</button></div>`;
  },
};

/* ---------- Aktionen (werden in app.js in ACTIONS übernommen) ---------- */

const KYC_ACTIONS = {
  kycOpen() {
    if (!S.kyc) kycStart();
    kycEnsure();
    if (S.kyc.unread) {
      S.kyc.unread = 0;
      save();
    }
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
    if (isEndless() && S.kyc.round > 0) return kycEndlessUpload();
    const src = kycSource();
    const name = src.docs[Math.min(S.kyc.docs, src.docs.length - 1)].replace(/\.pdf$/, S.kyc.docs >= src.docs.length ? '_' + (S.kyc.docs + 1) + '.pdf' : '.pdf');
    const R = makeRand(hashStr(S.seed + '|doc|' + S.kyc.docs));
    kycPush('me', name, { kind: 'doc', size: nf01.format(R.f(0.3, 3.8)) + ' MB' });
    S.kyc.docs++;
    if (isEndless()) {
      S.kyc.pages += R.i(1, 30);
      kycEndlessNext(`Danke, „${name}“ ist angekommen.`);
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
    if (isEndless()) return kycEndlessComplain();
    kycPush('me', 'Ich habe doch schon alles geschickt.');
    kycSay(['Das verstehe ich. Bitte lade trotzdem noch den Nachweis hoch, damit wir die Prüfung abschließen können.']);
  },
  kycHowLong() {
    if (kycBusy()) return;
    if (isEndless()) return kycEndlessHowLong();
    kycPush('me', 'Wie lange dauert das noch?');
    kycSay(['Nicht mehr lange. Sobald alle Nachweise da sind, prüfen wir in der Regel innerhalb von 1 bis 3 Werktagen.']);
  },
  kycMissing() {
    if (kycBusy() || !S.kyc) return;
    kycEndlessMissing();
  },
  kycEscalate() {
    if (kycBusy() || !S.kyc) return;
    kycEndlessEscalate();
  },
  kycChoice(d) {
    if (kycBusy() || !S.kyc || S.kyc.step !== 'choice') return;
    kycEndlessChoice(+d.id);
  },
  kycShort(d, sheet) {
    if (kycBusy()) return;
    KYC_ACTIONS.kycSend({}, sheet, d.id);
  },
  kycTone(d) {
    ui.kycTone = d.v;
    saveEndlessPrefs();
    render();
  },
  kycNudgeToggle() {
    ui.kycNudge = !ui.kycNudge;
    saveEndlessPrefs();
    render();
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
    if (k.step === 'text' && kycEndlessText(text)) {
      /* Textaufgabe im Endlos-Modus */
    } else if (k.step === 'choice' && isEndless()) {
      kycSay([kycSass() >= 2 ? 'Bitte einfach eine der Optionen antippen. Ist nicht so schwer.' : 'Bitte wähle einfach eine der Optionen unten.']);
    } else if (k.step === 'other') {
      k.step = 'docs';
      kycSay([kycSource().ask]);
    } else if (k.step === 'source') {
      kycSay(['Danke! Damit ich das richtig zuordnen kann: Woher stammt der Großteil deines Vermögens? Wähle einfach eine der Optionen unten.']);
    } else if (k.step === 'docs' && isEndless() && k.round > 0) {
      const lvl = kycSass();
      kycSay([['Danke für die Info! Den Nachweis brauchen wir trotzdem noch.', 'Notiert. Der Nachweis fehlt aber weiterhin.', 'Schön geschrieben. Ändert nur nichts.', 'Ich hab’s gelesen. Zweimal. Lad bitte einfach das Dokument hoch.'][lvl]]);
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
