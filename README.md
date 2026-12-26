# Budgetplaner

Ein Haushaltsbuch für die Schweiz, in das sich Einkäufe mit Apple Pay von selbst eintragen.

_A budget book for Switzerland that records Apple Pay purchases in shops by itself._

![Budgetplaner mit erfundenen Beträgen](docs/screenshot.png)

Ausprobieren / try it: [budgetplaner.questside.workers.dev](https://budgetplaner.questside.workers.dev), dort „Lokal nutzen“ wählen / choose "Lokal nutzen"

Die Beträge im Bild sind erfunden. / The amounts in the picture are made up.

## Deutsch

### Problem

In den meisten Budget-Apps tippt man jede Ausgabe selbst ein, und irgendwann lässt man es bleiben. Sobald Einträge fehlen, stimmt die ganze Übersicht nicht mehr.

### Lösung

Ein Kurzbefehl auf dem iPhone reagiert, wenn man im Laden mit Apple Pay bezahlt, und schickt Betrag und Händler an die App. Sie ordnet die Zahlung einer Kategorie zu und zieht sie vom Budget ab. Bargeld, Überweisungen und Käufe im Internet trägt man von Hand ein.

Die Kategorien passen zur Schweiz, zum Beispiel Krankenkasse, ÖV und Wohnen. Pro Monat sieht man Einnahmen, Ausgaben und was in jeder Kategorie noch übrig ist.

Wer nichts auf einen Server legen will, nutzt die App lokal. Dann bleiben alle Angaben im Browser, und der Kurzbefehl fällt weg.

### Wie es gebaut ist

- Die Oberfläche ist eine einzelne HTML-Datei ohne Framework und lässt sich auf den Startbildschirm legen.
- Der Server ist ein Cloudflare Worker mit einem Durable Object als Speicher. Das Durable Object verarbeitet Buchungen streng nacheinander, damit bei zwei Zahlungen kurz hintereinander keine verloren geht.
- Mehrere Geräte gleichen ihren Stand ab. Wurde an zwei Orten etwas geändert, führt die App beide Änderungen zusammen.
- Den Zugang schützt ein persönlicher Schlüssel.

## English

### Problem

Most budget apps expect you to type in every expense, and at some point you stop doing it. As soon as entries are missing, the whole overview is wrong.

### Solution

A shortcut on the iPhone reacts when you pay with Apple Pay in a shop and sends the amount and the shop to the app. The app files it under a category and deducts it from the budget. Cash, bank transfers and online purchases are entered by hand.

The categories fit life in Switzerland, such as health insurance, public transport and rent. For each month you see income, expenses and what is left in every category.

If you do not want your data on a server, use the app locally. Everything then stays in your browser, and the shortcut is not available.

### How it is built

- The front end is a single HTML file without a framework. You can add it to your home screen.
- The server is a Cloudflare Worker that stores its data in a Durable Object. The Durable Object handles bookings strictly one after another, so two payments in quick succession cannot overwrite each other.
- Several devices keep their data in sync. If something changed in two places, the app merges both changes.
- A personal key protects access.

## Einrichten / Setup

Die Automation auf dem iPhone ist in [`shortcuts-anleitung.md`](shortcuts-anleitung.md) beschrieben (nur Deutsch). Den Schlüssel setzt man mit `npx wrangler secret put API_KEY`. / The iPhone automation is described in `shortcuts-anleitung.md` (German only). Set the key with `npx wrangler secret put API_KEY`.
