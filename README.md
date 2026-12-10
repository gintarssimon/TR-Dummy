# Cash-Unterkonten · Klick-Prototyp

Funktionaler Dummy im Stil der Trade-Republic-App, gebaut um das **ausgedachte Feature „Unterkonten im Cash-Bereich“** zu präsentieren.
Alle Namen, Beträge, Kurse und IBANs sind zufällig erzeugt. Es gibt kein Login, kein Backend und keine echten Daten. Das ist ein privates Konzept für eine Präsentation: Es stammt nicht von Trade Republic und steht in keiner Verbindung zum Unternehmen; Name und Wortmarke gehören Trade Republic.

![Vorschau: Cash-Übersicht, Unterkonto, Umbuchen, Details](docs/preview.png)

## Starten

- **Live:** <https://tr-dummy.pages.dev> (Cloudflare Pages). Am Handy öffnen und über „Zum Home-Bildschirm“ hinzufügen, dann läuft die App im Vollbild ohne Browserleiste. Die Seite ist für jeden mit dem Link erreichbar, aber von Suchmaschinen ausgeschlossen.
- **Lokal:** `index.html` im Browser öffnen. Am Rechner erscheint die App in einem Handy-Rahmen.

`index.html` ist eine einzelne, eigenständige Datei (CSS, JS, Schrift und Logos inline) und funktioniert auch offline.

## Zufallsdaten

- Beim ersten Öffnen wird ein Datensatz gewürfelt und im Browser gespeichert, damit er während der Präsentation stabil bleibt.
- Die Demo-Steuerung ist **versteckt**, damit das Profil wie in der echten App aussieht: Im Profil (Avatar oben rechts) **lange auf den eigenen Namen drücken** oder **5× schnell darauf tippen**. Dort gibt es:
  - **Depotwert:** Bereich wählen (100 € – 1.000 € bis 1 – 10 Mio. €) oder einen eigenen Von–bis-Bereich eingeben; gleiche Werte ergeben einen festen Betrag. Die Positionen werden passend neu zusammengestellt (größere Depots haben mehr Titel), der Sparplan wird mitskaliert. „Neuer Wert im Bereich“ würfelt einen anderen Betrag. Die Wahl bleibt gespeichert und gilt auch für neue Zufallsdaten.
  - **Layout:** „Aktuelles Layout“ (Standard) oder „Vorheriges Layout“. Die Wahl bleibt gespeichert. Im aktuellen Layout lässt sich außerdem ein geschlossenes Banner wieder einblenden.
  - **Herkunft des Vermögens** (standardmäßig aus): Blendet oben den Hinweis „Herkunft deines Vermögens angeben“ ein. Ein Tipp darauf (oder auf „Kundenservice“ im Profil) öffnet einen Chat: Der Support nennt bei größeren Beträgen dein Gesamtvermögen, fragt nach der Herkunft (Gehalt, Erbschaft, Immobilie, Unternehmen, Krypto, Sonstiges) und bittet um Nachweise. Das Hochladen ist nur simuliert – es öffnet sich keine Dateiauswahl, es werden keine Dokumente gespeichert. Danach steht die Anfrage auf „In Prüfung“; im Menü lässt sich die Prüfung abschließen oder die Anfrage zurücksetzen. Passt gut zu einem hohen Depotwert.
    - **Support gibt sich nie zufrieden** (Unterschalter): Ein Vorrat von gut 50 Nachforderungen in vier Absurditätsstufen, jede Unterhaltung in eigener Reihenfolge und ohne Wiederholung – von zehn Jahren Kontoauszügen über einen beglaubigten Pizza-Kassenbon, die Geburtsurkunde der Oma (die per Video an einem Dienstag bestätigen muss, dass sie die Oma ist) bis zum Nachweis der aktuellen Mondphase. Dazu Textaufgaben mit Regeln (höchstens drei Zeichen, genau sieben Wörter, ohne „e“, als Gedicht, in Großbuchstaben), Auswahlfragen (Roboter-Check, Termin am 29. Februar 2027, Fax oder Brieftaube, Sternebewertung, Sicherheitsfragen zu früheren Dokumenten, ablaufende Aktenzeichen) und Formulare, die der Support selbst schickt. Wechselnde Mitarbeitende (Fachabteilung, Compliance, KlaraBot, Praktikum, Teamleitung, Nachtschicht, Abteilung für Nachweise über Nachweise) übergeben sich gegenseitig, widersprechen einander und werden mit der Zeit frecher. Akte mit Aktenzeichen und wachsender Seitenzahl, Warteschlange, ein Prüfungsfortschritt, der von 99,9 % auf 3 % springt, gelöschte Nachrichten, ein „falscher Chat“, und wenn alles durch ist, geht die Akte verloren und es beginnt von vorn. Antworten: „Hab doch alles geschickt“, „Wie lange noch?“, „Was fehlt noch?“ (Checkliste) und „Vorgesetzte:n bitte“. Bei geschlossenem Chat meldet sich der Support von selbst (Zähler am Hinweis). Im Menü einstellbar: Ton (wird frecher, freundlich, sofort frech) und ob der Support sich von selbst meldet. Beenden lässt sich das nur über „Prüfung abschließen“.
  - **Neue Zufallsdaten**, **Ohne Unterkonten starten** (Einstieg ins Feature: nur Hauptkonto + Hinweiskarte) und **Kartenzahlung simulieren**.
- Mit `index.html?seed=1234` lässt sich ein fester Datensatz erzwingen (gleicher Seed = gleiche Namen und Zahlen).

## Das Feature: Unterkonten

| Wo | Was |
| --- | --- |
| Cash → „Konten“ | Übersicht aller Konten mit Saldo und Anteil am gesamten Cash, „Neu +“ legt ein Unterkonto an |
| Tippen auf ein Konto | Eigene Ansicht je Unterkonto: Saldo, Sparziel-Fortschritt, Transaktionen, eigene IBAN. Der Pfeil oben rechts führt zurück zur Übersicht |
| „Überweisung“ → „Umbuchen“ | Geld sofort zwischen Konten verschieben (Konten wählbar, Tauschen-Knopf, Schnellbeträge) |
| Karten im Unterkonto | Sparziel, monatliche Regel (Dauerauftrag vom Hauptkonto), Kartenverknüpfung, Details |
| Karte | „Zahle mit“ legt fest, von welchem Konto Kartenzahlungen abgebucht werden; „Round up“ wählt das Unterkonto fürs Aufrunden. „Kartenzahlung simulieren“ zeigt das live |
| Details | IBAN kopieren, Name und Symbol ändern, Unterkonto schließen (Guthaben geht zurück aufs Hauptkonto) |
| Transaktionen, Statistik | Filter-Chips je Konto |
| Kaufen, Sparpläne | „Zahlen mit“ lässt ein Unterkonto als Quelle wählen |

Der Rest der App ist ebenfalls klickbar, damit der Kontext stimmt: Ladescreen, Portfolio mit Chart, Suche, Einzelwert-Ansicht (Chart in Markenfarbe, Kennzahlen, Orderbuch, Derivate, Nachrichten, Ereignisse), Kaufen/Verkaufen, Sparpläne, Karten-Menü, Zinsen, Statistik und Profil.

### Vorschlag für den Ablauf einer Demo

1. Profil → Name lange drücken → „Ohne Unterkonten starten“ → Cash zeigt die Hinweiskarte.
2. Unterkonto eröffnen (z. B. „Urlaub“), Sparziel setzen, Geld umbuchen.
3. Monatliche Regel anlegen → erscheint unter „Demnächst“.
4. Karte → Aufrunden aktivieren → „Kartenzahlung simulieren“.
5. Zurück zur Übersicht: Split aller Konten, Transaktionen und Statistik je Konto filtern.

## Aktien, Logos und Symbole

- Aktien und Kryptowährungen sind echte Titel mit ihren echten Logos; viele Händler in den Transaktionen ebenfalls. **Kurse, Renditen und Umsätze sind erfunden.**
- Die Logos stammen als Vektordaten aus dem Paket [simple-icons](https://simpleicons.org) (CC0) und werden mit `tools/make-logos.mjs` nach `src/js/logos.js` übernommen. Die Marken gehören ihren Inhabern – gedacht ist das für die private Präsentation, nicht für eine Veröffentlichung.
- Unterkonten haben schlichte Symbole im selben Schwarz-Weiß-Stil wie die übrigen Icons (keine Emojis, keine Farben).
- Kennzahlen, Nachrichten und Termine in der Einzelwert-Ansicht sind Platzhalter und frei erfunden; nur die Kurzbeschreibungen der Unternehmen sind allgemein gehalten und sachlich.
- Schrift: [Inter](https://rsms.me/inter/) (SIL Open Font License), als Datei eingebettet, damit die App auf jedem Gerät gleich aussieht.

## Zwei Layouts

Das **aktuelle Layout** bildet den Stand der App ab Dezember 2026 nach:

- **Portfolio:** Kontoname mit rundem Pfeil, Zeitraum als Pille, eine seitlich wischbare Reihe unter dem Chart („Verkauft“, „Beliebt bei Peers“, „Im Fokus“ …), wechselndes Banner (eines davon wirbt für die Unterkonten), Positionen mit Mini-Tageschart, darunter Sparpläne/Order/Analytics und ein Watchlist-Abschnitt.
- **Watchlist:** sortiert nach Tagesveränderung, mit Mini-Charts; „Täglich relativ/absolut“ schaltet Prozent ↔ €.
- **Suche:** „Jetzt“ mit Beliebt, Branchen-Heatmaps zum Durchblättern, Top movers, IPOs, Aktien, Derivate und Crypto; „Makro“ mit Heatmaps, Rohstoffen, Währungen und Anleihen.
- **Derivate** (neu, aus der Suche und aus jeder Einzelwert-Ansicht): Knock-Outs, Optionsscheine und Faktoren, Long/Short, Sortierung nach Hebel und Hebel-Schritte über −/+. Alle Produkte sind erfunden und nicht handelbar.

Das **vorherige Layout** ist unverändert erhalten und lässt sich jederzeit im versteckten Demo-Menü wieder einschalten.

## Schriftgrößen

Die Schriftgrößen sind an deinen Screenshots ausgemessen (gleiche Texte, gleiche Bildbreite von 1080 px, umgerechnet auf 412 px Bildschirmbreite). Im Mittel weichen sie weniger als 1 % ab, keine Stelle mehr als 3 %. `docs/vergleich-schrift.png` zeigt Original und Prototyp nebeneinander. Auf dieselbe Weise sind Höhe und Abstände der Charts ausgemessen (Portfolio in beiden Layouts und Einzelwert-Ansicht, jeweils auf 1–2 px genau).

## Logo

Ladescreen und Karte zeigen die Original-Wortmarke von der Trade-Republic-Website (als SVG-Symbol in `src/index.html`). Die Marke gehört der Trade Republic Bank GmbH; sie wird hier nur im privaten Konzept-Prototyp verwendet.

## Prozent oder Euro

Tippen auf eine Veränderung (z. B. „▲ 15,26 %“ im Portfolio, in einer Depotzeile, in der Suche oder in der Einzelwert-Ansicht) schaltet überall zwischen Prozent und absolutem €-Wert um. Die Wahl bleibt gespeichert und gilt auch beim Scrubben über den Chart.

## Animationen

Zustandswechsel werden nicht hart umgeschaltet: Ansichten gleiten ineinander (Tabs seitlich, Konten in die Tiefe), Sheets fahren weich ein und die Ebene dahinter tritt zurück, der Chart morpht zwischen Zeiträumen, Beträge zählen hoch, Schalter, Chips, Ringe, Sparziel-Balken und Statistik-Bubbles laufen in ihren neuen Zustand. Zwischen Portfolio und Cash kann man wischen, Sheets lassen sich nach unten wegziehen. Bei „Bewegung reduzieren“ im System sind die Animationen aus.

## Entwicklung

```
src/index.html      Grundgerüst
src/styles.css      Styling
src/fonts/          Schrift Inter
src/js/util.js      Zufall (Seed), Formatierung, Icons, Konto-Symbole
src/js/logos.js     Marken-Logos (erzeugt, nicht von Hand bearbeiten)
src/js/data.js      Datenpools und Generator
src/js/meta.js      Beschreibungen und (erfundene) Kennzahlen je Wertpapier, Handelszeiten
src/js/store.js     Zustand, Speicherung, Aktionen auf den Daten
src/js/charts.js    Kursverläufe und SVG-Charts
src/js/views.js     Hauptansichten (Portfolio, Cash, Profil)
src/js/sheets.js    Alle Sheets (Transaktionen, Umbuchen, Suche, …)
src/js/newlayout.js Aktuelles Layout: Portfolio, Watchlist, Suche, Heatmaps, Derivate, Layout-Umschaltung
src/js/kyc.js       Demo: Anfrage zur Herkunft des Vermögens (Hinweis + Kundenservice-Chat)
src/js/kyc-endless.js Demo: Modus „Support gibt sich nie zufrieden“ (Nachforderungen, Mitarbeitende, Ton)
src/js/app.js       Rendering (DOM-Abgleich, Übergänge), Events, Sheet-Stack
tools/              Logo-Import und Deployment
```

Zum Entwickeln `src/index.html` direkt öffnen. `node build.mjs` schreibt daraus die einzelne `index.html` im Hauptverzeichnis und den Ordner `dist/` zum Ausliefern (keine Abhängigkeiten nötig).

## Deployment (Cloudflare Pages)

```
CLOUDFLARE_ACCOUNT_ID=… CLOUDFLARE_API_TOKEN=… tools/deploy-pages.sh
```

Das Skript baut, bettet `dist/` in einen kleinen Pages-Worker ein und legt über die Cloudflare-API ein neues Deployment des Projekts `tr-dummy` an. Das Token braucht das Recht „Cloudflare Pages: Edit“. Alternativ: `npx wrangler pages deploy dist --project-name=tr-dummy`.
