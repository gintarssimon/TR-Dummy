'use strict';

/* ==========================================================================
 * Demo-Modus „Support gibt sich nie zufrieden“ (ausgebaut).
 *
 * - Ein großer Vorrat an Nachforderungen in vier Absurditätsstufen; jede Unterhaltung zieht sie in eigener,
 *   zufälliger Reihenfolge, ohne Wiederholung, mit kleinen Geschichten (Pizza, Foto, Oma).
 * - Verschiedene Arten: Upload, Textaufgabe mit absurden Regeln, Auswahlfrage, Formular vom Support.
 * - Wechselnde Mitarbeitende (Fachabteilung, Bot, Compliance, Praktikum …), die immer frecher werden.
 * - Aktenzeichen, Seitenzahl der Akte, Warteschlange und Prüfungsfortschritt sorgen für Verwirrung.
 * - Bei geschlossenem Chat meldet sich der Support gelegentlich von selbst.
 * Alles ist erfunden und läuft nur lokal; „Hochladen“ ist simuliert.
 * ========================================================================== */

const LS_KYC_TONE = 'cash-unterkonten-kyc-ton';
const LS_KYC_NUDGE = 'cash-unterkonten-kyc-melden';

function loadEndlessPrefs() {
  try {
    ui.kycTone = localStorage.getItem(LS_KYC_TONE) || 'auto';
    ui.kycNudge = localStorage.getItem(LS_KYC_NUDGE) !== '0';
  } catch (e) {
    ui.kycTone = 'auto';
    ui.kycNudge = true;
  }
}
function saveEndlessPrefs() {
  try {
    localStorage.setItem(LS_KYC_TONE, ui.kycTone);
    localStorage.setItem(LS_KYC_NUDGE, ui.kycNudge ? '1' : '0');
  } catch (e) {
    /* ignore */
  }
}

/* ---------- Mitarbeitende ---------- */

const KYC_TEAMS = [
  { team: 'Kundenservice' },
  { team: 'Fachabteilung Mittelherkunft', intro: ['Hallo, ich habe deine Akte übernommen. Gelesen habe ich sie noch nicht, aber sie ist sehr dick.', 'Hi! Ich bin aus der Fachabteilung. Wir sind die, die sich die Nachforderungen ausdenken.'] },
  { team: 'Digitaler Assistent', bot: true, name: 'KlaraBot', intro: ['Hallo, ich bin KlaraBot, dein digitaler Assistent. Ich kann dir bei fast nichts helfen.', 'Guten Tag. Ich bin KlaraBot. Ich wurde mit 4.000 Nachforderungen trainiert.'] },
  { team: 'Compliance', intro: ['Hallo. Compliance hier. Ich darf dir nicht sagen, was ich prüfe, aber ich prüfe es sehr gründlich.', 'Hallo, Compliance. Ich habe ein paar Rückfragen. Eigentlich sehr viele.'] },
  { team: 'Praktikum', intro: ['Hey! Ich bin neu hier. Was genau ist eigentlich eine Mittelherkunft?', 'Hi, ich bin der Praktikant. Mir wurde gesagt, ich soll dich „einfach weiter fragen“.'] },
  { team: 'Teamleitung', intro: ['Hallo, ich bin die Teamleitung. Ich entschuldige mich für meine Kolleg:innen und kümmere mich ab jetzt persönlich darum.', 'Guten Tag, Teamleitung. Ich habe mir deinen Fall angesehen und bin, ehrlich gesagt, beeindruckt.'] },
  { team: 'Nachtschicht', intro: ['Moin. Nachtschicht. Ich bin hier allein und habe sehr viel Zeit.', 'Nabend. Ich hab Kaffee, Kekse und deine Akte. Lass uns das in Ruhe machen.'] },
  { team: 'Abteilung für Nachweise über Nachweise', intro: ['Hallo, wir sind zuständig für Nachweise, die nachweisen, dass Nachweise nachgewiesen wurden.', 'Guten Tag. Unsere Abteilung gibt es eigentlich nicht. Trotzdem hätte ich da was.'] },
];

/* ---------- Nachforderungen ----------
 * tier: 1 plausibel … 4 völlig absurd. type: doc | text | choice | form. next: erzwungene Fortsetzung.
 * Platzhalter über c: c.last (zuletzt hochgeladen), c.any (irgendein früheres Dokument), c.page, c.first, c.ref. */

const KYC_REQ = [
  // Stufe 1
  { id: 'herkunft2', tier: 1, say: () => ['Wir benötigen allerdings noch einen Nachweis über die Herkunft der Mittel, aus denen dieses Vermögen ursprünglich entstanden ist.'], doc: 'Herkunft_der_Herkunft.pdf' },
  { id: 'kontoauszuege', tier: 1, say: () => ['Bitte schick uns außerdem lückenlos die Kontoauszüge der letzten zehn Jahre, von allen Konten, die du je hattest.'], doc: 'Kontoauszuege_2016-2026.pdf' },
  { id: 'steuer', tier: 1, say: () => ['Bitte reiche noch deine Steuerbescheide der letzten fünf Jahre ein. Gern auch die, die du nie bekommen hast.'], doc: 'Steuerbescheide_2021-2025.pdf' },
  { id: 'arbeitsvertrag', tier: 1, say: () => ['Wir bräuchten noch deinen allerersten Arbeitsvertrag. Ferienjobs zählen auch.'], doc: 'Arbeitsvertrag_Ferienjob_2009.pdf' },
  { id: 'melde', tier: 1, say: () => ['Bitte lade eine aktuelle Meldebescheinigung hoch. Sie darf nicht älter als 48 Stunden sein.'], doc: 'Meldebescheinigung_frisch.pdf' },
  {
    id: 'aktenzeichen', tier: 1, type: 'choice', say: () => ['Kurz zur Verifizierung: Wie lautet dein Aktenzeichen?'],
    choices: (c) => [c.ref, 'Keine Ahnung'],
    pick: (i, c, k) => { const old = k.ref; k.ref = kycNewRef(); return { say: [i === 0 ? `Danke. „${old}“ ist leider gerade abgelaufen. Dein neues Aktenzeichen lautet ${k.ref}. Bitte gut aufheben.` : `Kein Problem, ich vergebe dir einfach ein neues: ${k.ref}. Das alte ist damit ungültig. Also, noch ungültiger.`], next: true }; },
  },
  // Stufe 2
  { id: 'pizza1', tier: 2, say: (c) => [`Auf Seite ${c.page} deiner Kontoauszüge ist eine Kartenzahlung über 12,80 € mit dem Verwendungszweck „Pizza Funghi“. Kannst du uns dazu bitte einen Beleg senden?`], doc: 'Kassenbon_Pizza_Funghi.pdf', next: 'pizza2' },
  { id: 'pizza2', tier: 2, hidden: true, say: () => ['Danke für den Kassenbon. Leider ist er nicht notariell beglaubigt. Bitte reiche ihn beglaubigt nach.'], doc: 'Kassenbon_Pizza_beglaubigt.pdf', next: 'pizza3' },
  { id: 'pizza3', tier: 2, hidden: true, say: () => ['Prima. Jetzt fehlt nur noch ein Nachweis, woher das Geld für die Pizza stammt.'], doc: 'Herkunft_Pizzageld.pdf' },
  { id: 'format', tier: 2, say: (c) => [`Das Dokument „${c.last}“ ist leider im falschen Format. Wir akzeptieren nur PDF/A-3 in Graustufen, höchstens 2 MB, mit genau 2,5 cm Seitenrand.`], doc: (c) => c.last.replace(/\.[a-z0-9]+$/i, '') + '_PDF-A-3_grau.pdf' },
  { id: 'taschengeld', tier: 2, say: () => ['Bitte weise noch dein Taschengeld von 1998 bis 2004 nach. Wir müssen ausschließen, dass du schon damals Geld gewaschen hast.'], doc: 'Taschengeld_1998-2004.xlsx' },
  { id: 'sparschwein', tier: 2, say: () => ['Bitte lade ein Foto deines ersten Sparschweins hoch. Möglichst von innen.'], doc: 'Sparschwein_innen.jpg' },
  { id: 'foto1', tier: 2, say: (c) => [`Bitte schick uns ein Foto, auf dem du „${c.last}“ in der Hand hältst. Bei Tageslicht und mit neutralem Gesichtsausdruck.`], doc: 'Foto_mit_Dokument.jpg', next: 'foto2' },
  { id: 'foto2', tier: 2, hidden: true, say: () => ['Auf dem Foto lächelst du leider ganz leicht. Bitte noch einmal mit wirklich neutralem Gesichtsausdruck.'], doc: 'Foto_mit_Dokument_neutral.jpg' },
  { id: 'unterschrift', tier: 2, say: (c) => [`Die Unterschrift auf „${c.any}“ weicht von deiner Unterschrift von 2014 ab. Bitte unterschreib noch einmal, diesmal so wie 2014.`], doc: 'Unterschrift_wie_2014.pdf' },
  { id: 'kopie', tier: 2, say: (c) => [`Bitte schick uns eine Kopie der Kopie von „${c.any}“. Das Original reicht uns leider nicht.`], doc: 'Kopie_der_Kopie.pdf' },
  { id: 'stempel', tier: 2, say: () => ['Uns fehlt noch ein Stempel. Welcher, ist egal. Hauptsache Stempel.'], doc: 'Irgendein_Stempel.pdf' },
  {
    id: 'sicher', tier: 2, type: 'choice', say: () => ['Bist du sicher, dass du alle Unterlagen eingereicht hast?'], choices: () => ['Ja', 'Nein'],
    pick: (i) => (i === 0 ? { say: ['Bist du dir sicher, dass du dir sicher bist?'], follow: 'sicher2' } : { say: ['Dachte ich mir.'], next: true }),
  },
  { id: 'sicher2', tier: 2, hidden: true, type: 'choice', say: () => [], choices: () => ['Ja', 'Ja!!'], pick: () => ({ say: ['Gut. Dann bitte noch eine eidesstattliche Versicherung, dass du dir sicher bist.'], want: 'Eidesstattliche_Versicherung_Sicherheit.pdf' }) },
  {
    id: 'robot', tier: 2, type: 'choice', say: () => ['Bitte bestätige kurz, dass du kein Roboter bist.'], choices: () => ['Ich bin kein Roboter'],
    pick: () => ({ say: ['Das würde ein Roboter auch sagen.', 'Bitte lade ein Foto hoch, auf dem man eindeutig sieht, dass du kein Roboter bist.'], want: 'Foto_kein_Roboter.jpg' }),
  },
  // Stufe 3
  {
    id: 'drei', tier: 3, type: 'text', say: () => ['Erklär uns bitte in höchstens drei Zeichen, warum du so viel Geld hast.'], suggest: ['Glück', '???'],
    check: (t) => { const n = Array.from(t).length; return n <= 3 ? null : `Das sind leider ${n} Zeichen. Höchstens drei, bitte.`; }, ok: () => ['Danke, das hilft uns sehr.'],
  },
  {
    id: 'sieben', tier: 3, type: 'text', say: () => ['Beschreibe die Herkunft deines Vermögens bitte in genau sieben Wörtern.'], suggest: ['Viel gearbeitet, wenig ausgegeben, gut angelegt.', 'Ich habe gearbeitet, gespart und Glück gehabt.'],
    check: (t) => { const n = t.split(/\s+/).filter(Boolean).length; return n === 7 ? null : `Das ${n === 1 ? 'war ein Wort' : 'waren ' + n + ' Wörter'}. Genau sieben, bitte.`; }, ok: () => ['Sieben Wörter. Wunderschön. Ich hab’s ausgedruckt.'],
  },
  {
    id: 'ohne_e', tier: 3, type: 'text', say: () => ['Erkläre die Herkunft deines Vermögens bitte in einem Satz ohne den Buchstaben „e“.'], suggest: ['Durch Fleiß und Glück.', 'Durch Glück.'],
    check: (t) => { const n = (t.match(/e/gi) || []).length; return n ? `Da ist ein „e“ drin. ${n > 1 ? 'Sogar ' + n + '.' : ''}`.trim() : null; }, ok: () => ['Beeindruckend. Ich habe es dreimal nachgezählt.'],
  },
  {
    id: 'reim', tier: 3, type: 'text', say: () => ['Beschreib die Herkunft deines Vermögens bitte als kurzes Gedicht. Es muss sich reimen.'], suggest: ['Ich hab gespart, Jahr für Jahr, jetzt ist das Geld halt einfach da.'],
    check: (t, c, k) => (k.tries < 1 ? 'Reimt sich nicht ganz. Versuch’s bitte noch einmal.' : null), ok: () => ['Wunderschön. Ich musste kurz weinen.', 'Leider ist das Gedicht nicht beglaubigt. Aber das klären wir später.'],
  },
  {
    id: 'caps', tier: 3, type: 'text', say: () => ['Bitte bestätige wörtlich und in Großbuchstaben: ICH HABE ALLES EINGEREICHT'], suggest: ['ICH HABE ALLES EINGEREICHT', 'Ich habe alles eingereicht'],
    check: (t) => (t.trim().replace(/[.!]+$/, '') === 'ICH HABE ALLES EINGEREICHT' ? null : 'Das war nicht wörtlich und in Großbuchstaben.'), ok: () => ['Bitte nicht so schreien.'],
  },
  {
    id: 'wetter', tier: 3, type: 'text', say: () => ['Am Tag deiner größten Einzahlung hat es in Frankfurt geregnet. Kannst du den Zusammenhang erklären?'], suggest: ['Es gibt keinen.', 'Zufall.'],
    check: () => null, ok: () => ['Interessant. Wir haben das zur Akte genommen.'],
  },
  {
    id: 'termin', tier: 3, type: 'choice', say: () => ['Wir haben dir einen Termin zur Video-Identifikation reserviert: 29. Februar 2027, 3:15 Uhr.'], choices: () => ['Termin bestätigen', 'Anderen Termin bitte'],
    pick: (i) => (i === 0
      ? { say: ['Super! Kleiner Haken: Den 29. Februar 2027 gibt es nicht.', 'Bitte lade einen Nachweis hoch, dass du an diesem Tag trotzdem Zeit hast.'], want: 'Kalender_29_Februar_2027.pdf' }
      : { say: ['Klar. Der nächste freie Termin ist am 31. April um 25:00 Uhr. Ich trage dich ein.'], next: true }),
  },
  {
    id: 'fax', tier: 3, type: 'choice', say: () => ['Aus Datenschutzgründen nehmen wir das nächste Dokument nur per Fax entgegen.'], choices: () => ['Ich habe kein Faxgerät', 'Fax ist raus'],
    pick: (i) => (i === 0
      ? { say: ['Kein Problem, dann bitte per Brieftaube. Die Adresse faxe ich dir.'], next: true }
      : { say: ['Bei uns ist nur ein leeres Blatt angekommen. Und ein Kaffeefleck. Bitte noch einmal, diesmal mit Inhalt.'], want: 'Fax_Versuch_2_mit_Inhalt.pdf' }),
  },
  {
    id: 'bewertung', tier: 3, type: 'choice', say: () => ['Kurze Zwischenfrage: Wie zufrieden bist du bisher mit unserem Service?'], choices: () => ['★', '★★★', '★★★★★'],
    pick: (i) => [
      { say: ['Autsch. Für eine 1-Sterne-Bewertung benötigen wir einen Nachweis deiner Unzufriedenheit, zum Beispiel einen Tagebucheintrag.'], want: 'Tagebuch_Unzufriedenheit.pdf' },
      { say: ['Solide. Wir nehmen das als Kompliment.'], next: true },
      { say: ['Fünf Sterne? Bei diesem Verlauf wirkt das ehrlich gesagt verdächtig. Wir prüfen das.'], next: true },
    ][i],
  },
  {
    id: 'sicherheitsfrage', tier: 3, type: 'choice', say: (c) => [`Sicherheitsfrage: Welche Farbe hatte das Papier von „${c.any}“?`], choices: () => ['Weiß', 'Grau', 'Eierschale', 'Es war ein PDF'],
    pick: (i, c) => ({ say: ['Leider falsch. Richtig wäre „Altweiß“ gewesen.', 'Bitte lade das Dokument zur Kontrolle noch einmal hoch.'], want: c.any.replace(/\.[a-z0-9]+$/i, '') + '_nochmal.pdf' }),
  },
  { id: 'muenze', tier: 3, say: () => ['Bitte lade ein Foto der ersten Münze hoch, die du je besessen hast. Vorder- und Rückseite.'], doc: 'Erste_Muenze_Vorder-und-Rueckseite.jpg' },
  { id: 'zeuge', tier: 3, say: () => ['Wir benötigen noch eine Zeugenaussage einer Person, die gesehen hat, wie du das Geld verdient hast.'], doc: 'Zeugenaussage_Nachbar.pdf' },
  { id: 'handschrift', tier: 3, say: (c) => [`Bitte schreib „${c.any}“ einmal komplett per Hand ab und lade ein Foto davon hoch.`], doc: 'Handschriftliche_Abschrift.jpg' },
  { id: 'rueckwaerts', tier: 3, say: () => ['Die Fachabteilung bittet dich, alles noch einmal zu schicken, diesmal in umgekehrter Reihenfolge.'], doc: 'Alles_nochmal_rueckwaerts.zip' },
  { id: 'formular', tier: 3, type: 'form', form: 'Formular_MH-7b_Antrag_auf_Erhalt_des_Antrags.pdf', say: () => ['Bitte füll dieses Formular aus und schick es unterschrieben zurück.'], doc: 'Formular_MH-7b_ausgefuellt.pdf', next: 'formular2' },
  { id: 'formular2', tier: 3, hidden: true, type: 'form', form: 'Formular_MH-7c_Bestaetigung_des_Formulars_MH-7b.pdf', say: () => ['Danke! Dazu gehört noch die Bestätigung, dass du das Formular ausgefüllt hast.'], doc: 'Formular_MH-7c_ausgefuellt.pdf' },
  { id: 'qr', tier: 3, say: () => ['Bitte druck den QR-Code aus der App aus, faxe ihn uns, und wir scannen ihn dann hier ab.'], doc: 'QR-Code_gefaxt.pdf' },
  // Stufe 4
  { id: 'oma1', tier: 4, say: () => ['Zur Sicherheit benötigen wir noch die Geburtsurkunde deiner Großmutter, in Kopie und im Original.'], doc: 'Geburtsurkunde_Oma.pdf', next: 'oma2' },
  { id: 'oma2', tier: 4, hidden: true, say: () => ['Danke. Deine Großmutter muss jetzt noch bestätigen, dass sie deine Großmutter ist. Persönlich, per Video, an einem Dienstag.'], doc: 'Oma_bestaetigt_Oma_zu_sein.mp4' },
  { id: 'mond', tier: 4, say: () => ['Laut interner Richtlinie darf die Prüfung nur bei abnehmendem Mond erfolgen. Bitte lade einen Nachweis über die aktuelle Mondphase hoch.'], doc: 'Mondphase_aktuell.png' },
  { id: 'traum', tier: 4, say: () => ['Hast du jemals davon geträumt, reich zu sein? Dann bräuchten wir bitte dein Traumtagebuch.'], doc: 'Traumtagebuch_2019-2026.pdf' },
  { id: 'zukunft', tier: 4, say: () => ['Um Zeit zu sparen: Bitte reiche jetzt schon alle Unterlagen ein, die du nächstes Jahr einreichen wirst.'], doc: 'Unterlagen_2027.pdf' },
  { id: 'schredder', tier: 4, say: () => ['Kleines Missgeschick: Unser Praktikant hat deine Akte geschreddert. Bitte schick sie uns zusammengeklebt.'], doc: 'Akte_zusammengeklebt.pdf' },
  { id: 'notar', tier: 4, say: () => ['Bitte lass noch den Notar notariell beglaubigen, der deine Dokumente beglaubigt hat.'], doc: 'Beglaubigung_des_Notars.pdf' },
  { id: 'gelassen', tier: 4, say: () => ['Mein Kaffee ist leer, ich bin gleich zurück. Kannst du solange einen Nachweis hochladen, dass du nicht ungeduldig bist?'], doc: 'Gelassenheitsnachweis.pdf' },
  { id: 'haustier', tier: 4, say: () => ['Falls du ein Haustier hast: Wir benötigen auch dessen Vermögensverhältnisse. Ein Pfotenabdruck als Unterschrift reicht.'], doc: 'Pfotenabdruck.jpg' },
  { id: 'kuehlschrank', tier: 4, say: () => ['Du hast 2011 einen Kühlschrank für 80 € verkauft. Bitte reiche den Kaufbeleg ein und erkläre, warum er so günstig war.'], doc: 'Kaufbeleg_Kuehlschrank_2011.pdf' },
  { id: 'ordner', tier: 4, say: () => ['Bitte schick uns noch einmal alles, was du bisher geschickt hast, aber diesmal in einem Ordner. Der Ordner braucht einen Namen.'], doc: 'Neuer_Ordner_(3)_final_FINAL_v2.zip' },
  {
    id: 'gefuehl', tier: 4, type: 'text', say: () => ['Bitte beschreib in eigenen Worten, wie sich die Herkunft deines Vermögens anfühlt.'], suggest: ['Gut.', 'Ehrlich gesagt: müde.'],
    check: () => null, ok: () => ['Danke für deine Offenheit. Unsere Psychologin meldet sich.'],
  },
];
const REQ = Object.fromEntries(KYC_REQ.map((r) => [r.id, r]));

/* ---------- Texte nach Frechheits-Stufe (0 freundlich … 3 frech) ---------- */

const KYC_ACK = [
  ['Danke, „{doc}“ ist angekommen.', 'Super, vielen Dank für „{doc}“!', 'Prima, „{doc}“ liegt uns vor.'],
  ['„{doc}“ ist da. Theoretisch.', 'Okay, „{doc}“ liegt vor. Fast vollständig.', 'Danke. „{doc}“ ist angekommen. Irgendwie.'],
  ['Hm. „{doc}“. Mutig.', 'Ich hab „{doc}“ aufgemacht. Und wieder zugemacht.', 'Danke. Das wievielte Dokument war das jetzt? Egal.'],
  ['„{doc}“. Ich sag lieber nichts.', 'Ich hab „{doc}“ an die Fachabteilung weitergeleitet. Sie hat es ausgedruckt und eingerahmt.', 'Wow. Einfach wow. Nicht im guten Sinn.'],
];
const KYC_LEADIN = [
  [''],
  ['', 'Okay, nächster Punkt.', 'Eine Sache noch.'],
  ['Wo waren wir? Ach ja.', 'Ich hab da noch was gefunden.', 'Nicht erschrecken.'],
  ['Halt dich fest.', 'Du wirst es lieben.', 'Ich hab mir was Neues ausgedacht. Spaß. Oder?', 'Jetzt wird’s lustig.'],
];
const KYC_COMPLAIN2 = [
  ['Das verstehe ich total, und danke für deine Geduld! Leider sind wir gesetzlich verpflichtet, ganz genau hinzuschauen.', 'Absolut nachvollziehbar! Es ist wirklich nur noch dieser eine Nachweis. Versprochen.'],
  ['Ich habe deinen Hinweis notiert. Den Nachweis brauchen wir trotzdem.', 'Ich habe es als Beschwerde erfasst. Für die Bearbeitung brauchen wir allerdings einen Nachweis über die Herkunft deines Vermögens.', 'Wie bereits erwähnt: Es ist nur noch dieser eine. Und danach vielleicht noch ein paar.'],
  ['Ach, du schon wieder.', 'Ich hab das an die Fachabteilung weitergegeben. Sie hat gelacht.', '„Alles“ ist ein großes Wort.', 'Sagen alle.'],
  ['Ich mach hier auch nur meinen Job. Und mein Job ist anscheinend, dich zu ärgern.', 'Weißt du, wer auch „alles geschickt“ hat? Niemand.', 'Ich hab deine Beschwerde ausgedruckt, gestempelt und in den Ordner „Später“ gelegt.', 'Danke für dein Feedback. Es ist uns wichtig. Also, irgendwie.'],
];
const KYC_HOWLONG2 = [
  ['Wir sind fast fertig! Schätzungsweise fehlen noch drei bis fünf Nachweise.', 'Nicht mehr lange. Die meisten Kund:innen sind nach zehn bis zwölf Nachweisen durch.'],
  ['Schätzungsweise noch fünf bis elf Nachweise.', 'Laut System bist du schon bei 97 %. Die letzten 3 % dauern erfahrungsgemäß am längsten.'],
  ['Kommt drauf an. Wie schnell findest du Dokumente, die es nicht gibt?', 'Das System sagt „ca. 4 Werktage“. Das sagt es allerdings seit 2019.'],
  ['Ehrlich? Ich bin seit Stunden in diesem Chat und weiß es auch nicht mehr.', 'Bis die Fachabteilung aus dem Urlaub zurück ist. Sie hat keinen Rückflug gebucht.'],
];
const KYC_NUDGES = [
  ['Hallo? Wir warten noch auf deinen Nachweis.', 'Kleine Erinnerung: Bei deiner Anfrage fehlt noch etwas.'],
  ['Nur zur Erinnerung: Wir warten immer noch.', 'Huhu. Der Nachweis lädt sich nicht von allein hoch.'],
  ['Ich sehe, dass du online bist.', 'Wir können das auch den ganzen Tag machen.'],
  ['Ich weiß, dass du die App gerade offen hast.', 'Psst. Die Fachabteilung fragt, ob du noch lebst.'],
];
const KYC_FAREWELL = [
  'Ich übergebe dich jetzt an {name} ({team}). Danke für deine Geduld!',
  'Ich gebe dich mal weiter an {name} ({team}). Freut sich schon.',
  'Ich übergebe an {name}. Ich brauch kurz frische Luft.',
  'Ich bin raus. {name} übernimmt. Viel Glück, ehrlich.',
];
const KYC_BOT = {
  ack: ['Dokument „{doc}“ empfangen. Status: unklar.', 'Upload erfolgreich. Bedeutung: unbekannt.'],
  complain: ['Ich habe dich leider nicht verstanden. Meintest du: „Dokument hochladen“?', 'Deine Nachricht enthält Unzufriedenheit. Unzufriedenheit ist kein unterstütztes Dateiformat.'],
  howlong: ['Die geschätzte Wartezeit beträgt: [WERT FEHLT].', 'Berechne Wartezeit … Berechne Wartezeit … Berechne Wartezeit …'],
};
const KYC_PILL = ['Weitere Nachweise erforderlich', 'Nachweis zum Nachweis erforderlich', 'Rückfrage zu deiner Akte', 'Deine Akte wächst', 'Bitte etwas Geduld'];
const KYC_QUEUE_POS = ['3', '1', '0', '47', '2', '−1', '∞', '12.408'];
const KYC_PROGRESS = [12, 34, 58, 81, 97, 99, 99.9, 3, 64, 100.4];

/* ---------- Hilfen ---------- */

const pickR = (R, list) => list[Math.floor(R.raw() * list.length)];
function kycR(tag) {
  const k = S.kyc;
  return makeRand(hashStr((k.salt || S.seed) + '|' + tag + '|' + k.round + '|' + k.seq));
}
function kycNewRef() {
  const R = makeRand((Date.now() ^ (S.seq * 2654435761)) >>> 0);
  return 'MH-' + new Date().getFullYear() + '-' + String(R.i(100000, 999999)) + '-' + 'ABCDEFGHKLMNPRSTXZ'[R.i(0, 17)];
}
/** Frechheits-Stufe: automatisch mit der Zahl der Nachforderungen, oder fest per Demo-Menü. */
function kycSass() {
  if (ui.kycTone === 'nice') return 0;
  if (ui.kycTone === 'sassy') return 3;
  return clamp(Math.floor(((S.kyc && S.kyc.round) || 0) / 6), 0, 3);
}
const kycCurAgent = () => (S.kyc && S.kyc.agents ? S.kyc.agents[S.kyc.agent || 0] : null);
const isBot = () => !!(kycCurAgent() && kycCurAgent().bot);
function kycDocs() {
  return S.kyc.msgs.filter((m) => m.kind === 'doc' && m.from === 'me').map((m) => m.text);
}
function kycCtx(tag) {
  const k = S.kyc;
  const R = kycR('ctx' + tag);
  const docs = kycDocs();
  const last = docs[docs.length - 1] || kycSource().docs[0];
  return { last, any: docs.length ? pickR(R, docs) : last, page: R.i(14, 480), first: S.user.first, ref: k.ref };
}
const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));

/** Fehlende Felder bei älteren Ständen ergänzen. */
function kycEnsure() {
  const k = S.kyc;
  if (!k) return;
  if (!k.agents) k.agents = [{ name: kycAgent(), team: 'Kundenservice' }];
  if (k.agent === undefined) k.agent = 0;
  if (!k.ref) k.ref = kycNewRef();
  if (!k.salt) k.salt = String(Date.now());
  if (!k.used) k.used = [];
  if (k.pages === undefined) k.pages = 0;
  if (k.round === undefined) k.round = 0;
  if (!k.nextHandover) k.nextHandover = 5;
}

/* ---------- Ablauf ---------- */

function kycHandoverItems(R, reason) {
  const k = S.kyc;
  const lvl = kycSass();
  const used = k.agents.map((a) => a.team);
  let team;
  if (reason === 'escalate') team = KYC_TEAMS.find((t) => t.team === 'Teamleitung');
  else {
    const fresh = KYC_TEAMS.slice(1).filter((t) => !used.includes(t.team));
    team = fresh.length ? pickR(R, fresh) : pickR(R, KYC_TEAMS.slice(1).filter((t) => t.team !== (kycCurAgent() || {}).team));
  }
  const taken = k.agents.map((a) => a.name).concat(S.user.first);
  const name = team.bot ? team.name : pickR(R, POOL.first.filter((n) => !taken.includes(n)));
  const prev = kycCurAgent();
  k.agents.push({ name, team: team.team, bot: !!team.bot });
  const idx = k.agents.length - 1;
  const items = [];
  if (prev && !prev.bot) items.push({ t: 'agent', text: fill(reason === 'escalate' ? (lvl >= 2 ? 'Gern. Viel Spaß.' : 'Natürlich, ich leite dich weiter.') : KYC_FAREWELL[lvl], { name, team: team.team }), by: k.agent });
  items.push({ t: 'sys', text: `${prev ? prev.name + ' hat den Chat verlassen · ' : ''}${name} (${team.team}) ist dem Chat beigetreten`, agent: idx });
  if (team.intro) items.push({ t: 'agent', text: pickR(R, team.intro), by: idx });
  if (reason === 'escalate' && k.escalations > 1) items.push({ t: 'agent', text: 'Ich bin übrigens die Vorgesetzte meiner Vorgesetzten. Dein Anliegen ist jetzt ganz oben angekommen. Ganz oben ist leider gerade niemand.', by: idx });
  // Widerspruch zur Vorgängerin bzw. zum Vorgänger
  const docs = kycDocs();
  if (prev && docs.length && R.raw() < 0.55) items.push({ t: 'agent', text: `Kurze Info: ${prev.name} hat dir gesagt, „${pickR(R, docs)}“ reicht so. Das stimmt leider nicht.`, by: idx });
  k.nextHandover = k.round + R.i(4, 7);
  return items;
}

/** Nächste Nachforderung auswählen: erzwungene Fortsetzung, sonst zufällig aus den freigeschalteten Stufen. */
function kycPickReq(R) {
  const k = S.kyc;
  if (k.forced && REQ[k.forced]) {
    const id = k.forced;
    k.forced = null;
    return REQ[id];
  }
  const maxTier = k.round < 4 ? 1 : k.round < 10 ? 2 : k.round < 17 ? 3 : 4;
  const open = KYC_REQ.filter((r) => !r.hidden && r.tier <= maxTier && !k.used.includes(r.id));
  if (!open.length) return null;
  // höhere Stufen bevorzugen, damit es absurder wird
  const top = open.filter((r) => r.tier === Math.max(...open.map((x) => x.tier)));
  return R.raw() < 0.6 && top.length ? pickR(R, top) : pickR(R, open);
}

function kycEndlessNext(prefix) {
  const k = S.kyc;
  kycEnsure();
  const R = kycR('next');
  const lvl = kycSass();
  const items = [];
  if (prefix) (Array.isArray(prefix) ? prefix : [prefix]).forEach((p) => items.push(typeof p === 'string' ? { t: 'agent', text: p } : p));

  // Übergabe an andere Mitarbeitende
  if (k.round >= k.nextHandover && !k.forced) items.push(...kycHandoverItems(R));
  const by = () => k.agents.length - 1 >= 0 ? (items.filter((x) => x.agent !== undefined).pop() || { agent: k.agent }).agent : 0;

  // Einschübe: Warteschlange, Fortschritt, Akte, kleine Pannen
  if (k.round > 1 && R.raw() < 0.32) {
    const kind = R.i(0, 2);
    if (kind === 0) items.push({ t: 'sys', text: 'Du bist in der Warteschlange. Position: ' + pickR(R, KYC_QUEUE_POS) });
    else if (kind === 1) {
      const p = KYC_PROGRESS[(k.progressIdx = ((k.progressIdx || 0) + 1)) % KYC_PROGRESS.length];
      items.push({ t: 'sys', text: 'Prüfungsfortschritt: ' + nf01.format(p) + ' %', pct: p });
    } else items.push({ t: 'sys', text: `Deine Akte ${k.ref} umfasst jetzt ${nf0.format(k.pages)} Seiten.` });
  }
  if (lvl >= 2 && R.raw() < 0.12) items.push({ t: 'agent', text: 'Okay, ich bring nachher noch Milch mit.', by: by() }, { t: 'agent', text: 'Sorry. Falscher Chat.', by: by() });
  else if (lvl >= 1 && R.raw() < 0.1) items.push({ t: 'deleted', by: by() });

  const req = kycPickReq(R);
  if (!req) {
    // Vorrat aufgebraucht: Akte verloren, alles beginnt von vorn
    k.used = [];
    k.lost = (k.lost || 0) + 1;
    k.ref = kycNewRef();
    k.step = 'source';
    k.cur = null;
    items.push({ t: 'sys', text: `Akte nicht gefunden. Neues Aktenzeichen: ${k.ref}` });
    items.push({ t: 'agent', text: 'Oh. Die Fachabteilung hat deine Akte verloren. Kein Stress, wir starten einfach neu.', by: by() });
    items.push({ t: 'agent', text: 'Woher stammt der Großteil deines Vermögens?', by: by() });
    k.restarts = (k.restarts || 0) + 1;
    k.round++;
    kycSay(items);
    return;
  }
  if (!req.hidden) k.used.push(req.id);
  k.cur = req.id;
  k.tries = 0;
  k.round++;
  if (req.next) k.forced = req.next;
  const c = kycCtx(req.id);
  const lead = req.hidden ? '' : pickR(R, KYC_LEADIN[lvl]);
  const say = req.say(c);
  const type = req.type || 'doc';
  if (type === 'form') items.push({ t: 'agentdoc', text: req.form, size: nf01.format(R.f(0.2, 0.9)) + ' MB', by: by() });
  say.forEach((s, i) => items.push({ t: 'agent', text: (i === 0 && lead ? lead + ' ' : '') + s, by: by() }));
  if (type === 'doc' || type === 'form') {
    k.step = 'docs';
    k.want = typeof req.doc === 'function' ? req.doc(c) : req.doc;
  } else k.step = type;
  kycSay(items);
}

/** Antwort auf eine Auswahlfrage. */
function kycEndlessChoice(i) {
  const k = S.kyc;
  const req = REQ[k.cur];
  if (!req || !req.pick) return;
  const c = kycCtx(req.id);
  const label = req.choices(c)[i];
  kycPush('me', label);
  const res = req.pick(i, c, k) || { next: true };
  const lines = (res.say || []).map((t) => ({ t: 'agent', text: t }));
  if (res.follow && REQ[res.follow]) {
    k.cur = res.follow;
    k.step = 'choice';
    kycSay(lines);
  } else if (res.want) {
    k.want = res.want;
    k.step = 'docs';
    kycSay(lines);
  } else kycEndlessNext(lines);
}

/** Antwort auf eine Textaufgabe. Gibt true zurück, wenn der Text verarbeitet wurde. */
function kycEndlessText(text) {
  const k = S.kyc;
  const req = REQ[k.cur];
  if (!req || req.type !== 'text') return false;
  const c = kycCtx(req.id);
  const err = req.check(text, c, k);
  k.tries = (k.tries || 0) + 1;
  if (err) kycSay([err]);
  else kycEndlessNext(req.ok(text, c));
  return true;
}

function kycEndlessUpload() {
  const k = S.kyc;
  const R = kycR('up');
  const name = k.want || kycSource().docs[0];
  const big = /\.(zip|mp4)$/i.test(name);
  kycPush('me', name, { kind: 'doc', size: nf01.format(big ? R.f(48, 900) : R.f(0.3, 3.8)) + ' MB' });
  k.docs++;
  k.pages += big ? R.i(80, 400) : R.i(1, 60);
  const lvl = kycSass();
  const ack = fill(pickR(R, isBot() ? KYC_BOT.ack : KYC_ACK[lvl]), { doc: name });
  kycEndlessNext(ack);
}

function kycEndlessComplain() {
  const k = S.kyc;
  const R = kycR('complain');
  kycPush('me', 'Ich habe doch schon alles geschickt.');
  k.complaints = (k.complaints || 0) + 1;
  if (isBot()) return kycSay([pickR(R, KYC_BOT.complain)]);
  const lines = [pickR(R, KYC_COMPLAIN2[kycSass()])];
  if (R.raw() < 0.3) {
    lines.push('Die Fachabteilung bittet übrigens um einen Nachweis, dass du schon alles geschickt hast.');
    k.want = 'Nachweis_dass_alles_geschickt.pdf';
    k.step = 'docs';
  }
  kycSay(lines);
}

function kycEndlessHowLong() {
  const k = S.kyc;
  const R = kycR('howlong');
  kycPush('me', 'Wie lange dauert das noch?');
  k.asks = (k.asks || 0) + 1;
  kycSay([pickR(R, isBot() ? KYC_BOT.howlong : KYC_HOWLONG2[kycSass()])]);
}

/** „Was fehlt noch?“: eine Checkliste, die mehr verwirrt als hilft. */
function kycEndlessMissing() {
  const k = S.kyc;
  const R = kycR('missing');
  kycPush('me', 'Was fehlt denn noch?');
  const docs = kycDocs();
  const extra = R.sample(['Nachweis zum Nachweis', 'Geburtsurkunde des Notars', 'Formular MH-7d (noch nicht erfunden)', 'Foto vom Foto', 'Beglaubigte Geduld', 'Unterschrift von 2014', 'Antrag auf Antrag'], 3);
  const lines = []
    .concat(docs.slice(-2).map((d) => '☑ ' + d + ' (abgelehnt)'))
    .concat([(k.want ? '☐ ' + k.want : '☐ Antwort auf die letzte Frage')])
    .concat(extra.map((x) => '☐ ' + x))
    .concat(['☑ Geduld (teilweise)']);
  kycSay([`Hier ist deine aktuelle Checkliste für Akte ${k.ref}:\n` + lines.join('\n'), kycSass() >= 2 ? 'Ich hoffe, das hilft. Mir hilft es nicht.' : 'Ich hoffe, das hilft dir weiter!']);
}

/** Vorgesetzte verlangen: Übergabe an die Teamleitung, die erst einmal alles noch einmal braucht. */
function kycEndlessEscalate() {
  const k = S.kyc;
  const R = kycR('esc');
  kycPush('me', 'Ich möchte mit deiner oder deinem Vorgesetzten sprechen.');
  k.escalations = (k.escalations || 0) + 1;
  const items = kycHandoverItems(R, 'escalate');
  const idx = k.agents.length - 1;
  items.push({ t: 'agent', text: 'Als Erstes bräuchte ich bitte alles noch einmal, damit ich mir ein eigenes Bild machen kann.', by: idx });
  k.want = 'Alles_nochmal_fuer_die_Teamleitung.zip';
  k.step = 'docs';
  kycSay(items);
}

/* ---------- Meldungen bei geschlossenem Chat ---------- */

let kycNudgeTimer = null;
function kycScheduleNudge() {
  clearTimeout(kycNudgeTimer);
  kycNudgeTimer = setTimeout(() => {
    kycNudge();
    kycScheduleNudge();
  }, 55000 + Math.random() * 40000);
}
/** Neue Nachricht vom Support, wenn der Chat zu ist (höchstens drei ungelesene). */
function kycNudge() {
  const k = S.kyc;
  if (!ui.notice || !isEndless() || !ui.kycNudge || !k || k.status !== 'open' || !k.round) return false;
  if (ui.sheets.some((s) => s.type === 'kyc') || kycBusy() || (k.unread || 0) >= 3) return false;
  kycEnsure();
  const text = pickR(kycR('nudge' + (k.unread || 0)), KYC_NUDGES[kycSass()]);
  kycPush('agent', text, { by: k.agent });
  k.unread = (k.unread || 0) + 1;
  save();
  render();
  toast((kycCurAgent() ? kycCurAgent().name + ': ' : 'Kundenservice: ') + text);
  return true;
}
