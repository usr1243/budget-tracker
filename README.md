# 💰 Budget Tracker CH

**Budget-Apps scheitern am manuellen Eintippen — nach zwei Wochen lässt man es bleiben. Dieser Tracker für die Schweiz (CHF) erfasst Ausgaben von selbst: ein iOS-Kurzbefehl bucht jede Apple-Pay-Zahlung automatisch.**
_Budget apps fail at manual entry — after two weeks you stop. This Switzerland-focused tracker records expenses for you: an iOS Shortcut books every Apple Pay payment automatically._

![Screenshot](docs/screenshot.png)

**Live:** https://budgetplaner.questside.workers.dev

---

## 🇩🇪 Deutsch

### Das Problem
Bestehende Budget-Apps sind entweder überladen, teuer im Abo, oder erfassen Ausgaben nur manuell — was man nach zwei Wochen bleiben lässt. Und ohne lückenlose Erfassung ist die ganze Übersicht wertlos.

### Die Lösung
Ein Budget-Tracker, zugeschnitten auf die Schweiz (CHF, typische Kategorien wie Krankenkasse, ÖV, Wohnen) — mit dem Kniff: **Ausgaben erfassen sich von selbst.** Ein iOS-Kurzbefehl wird bei jeder Apple-Pay-Transaktion ausgelöst und schickt Betrag + Händler direkt an die API, nichts mehr abtippen. Dazu Einnahmen und Ausgaben pro Monat, Budget je Kategorie mit Fortschrittsbalken, Sparquote. Wahlweise **lokal** (alles im Browser, kein Konto) oder mit **Cloud-Sync** über einen eigenen Server.

### Wie funktioniert es?
- **Frontend:** Single-File-Web-App (Vanilla JS), läuft auch als PWA auf dem Handy.
- **Backend:** Cloudflare Worker + KV, geschützt per persönlichem API-Key.
- **Automation:** iOS-Kurzbefehl (Shortcuts) → Trigger bei Apple-Pay-Transaktion → POST an die API. So werden Ausgaben ohne manuelles Eintippen gebucht.
- **Privacy-First:** Der Lokal-Modus kommt ganz ohne Server aus — alle Daten bleiben im Browser.

## 🇬🇧 English

### The problem
Existing budget apps are bloated, subscription-priced, or rely on manual entry — which people abandon after two weeks. And without complete capture, the whole overview is worthless.

### The solution
A budget tracker tailored to Switzerland (CHF, typical categories like health insurance, public transport, rent) — with a twist: **expenses record themselves.** An iOS Shortcut fires on every Apple Pay transaction and sends amount + merchant straight to the API, no more typing. Plus monthly income and expenses, per-category budgets with progress bars, savings rate. Runs either **locally** (all in the browser, no account) or with **cloud sync** via your own server.

### How it works
- **Frontend:** single-file web app (vanilla JS), installable as a PWA.
- **Backend:** Cloudflare Worker + KV, protected by a personal API key.
- **Automation:** an iOS Shortcut triggers on an Apple Pay transaction and POSTs to the API, booking expenses automatically.
- **Privacy-first:** local mode needs no server at all — data stays in the browser.

---

## Tech
`Cloudflare Workers` · `Cloudflare KV` · `Vanilla JS / PWA` · `iOS Shortcuts` · `Apple Pay`

## Setup
Siehe [`shortcuts-anleitung.md`](shortcuts-anleitung.md) für die iOS-Kurzbefehl-Automation. / See `shortcuts-anleitung.md` for the iOS Shortcuts automation.
Der API-Key wird als Cloudflare-Secret gesetzt: `wrangler secret put API_KEY`.
