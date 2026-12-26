# Apple Pay → BudgetPlaner: iOS-Kurzbefehle-Anleitung

Stand: 2026-12-25 · iOS 27: beschreiben lassen · iOS 17 bis 26: von Hand

## Wie es funktioniert

iOS startet bei jeder Apple-Pay-Zahlung an der Kasse oder am Automaten eine Automation (Auslöser
„Transaktion“, seit iOS 26 „Wallet“) und liefert **Betrag, Händler und Karte** an den Kurzbefehl.
Der schickt das an den Server, die Ausgabe erscheint in der App.

**Grenze:** Nur beim Hinhalten von iPhone oder Watch. Online-Käufe mit Apple Pay lösen nichts aus.

**Tanksäule:** Automaten reservieren oft erst einen Betrag (z. B. CHF 150.–) und buchen später den echten.
Eine Rückfrage vor dem Buchen geht nicht: Bei gesperrtem
iPhone wartet der Kurzbefehl auf die Antwort und bucht nicht. Stimmt der Betrag nicht, in der App löschen und neu erfassen.

## Zugangsdaten

| Was | Wert |
|---|---|
| App (gehostet) | https://budgetplaner.questside.workers.dev |
| Adresse für den Kurzbefehl | `https://<deine-worker-adresse>/api/transaction` |
| Schlüssel | in der App: **Einstellungen → iOS Kurzbefehl / Shortcut API → Kopieren** |
| Methode | POST, Header `X-API-Key`, JSON-Body |

- „Worker URL kopieren“ in der App kopiert nur den Anfang der Adresse, `/api/transaction` fehlt dann.
- Der Schlüssel öffnet alle Daten der App. Nicht in das Beschreibungsfeld von iOS 27 eintippen (Apple sagt nicht,
  wo der Text verarbeitet wird) und den fertigen Kurzbefehl nie teilen.
- Betrag immer als Text senden („CHF 45.30“, „45,30 CHF“), der Server rechnet um. Umwandeln in eine Zahl ergibt am iPhone oft 0.

## iOS 27: beschreiben lassen

Braucht iPhone 15 Pro oder neuer mit eingeschalteter Apple Intelligence. Deutsch (Schweiz) wird unterstützt.
Die Knopf-Namen unten sind die englischen.

1. **Wallet-App** → Karte antippen: Stehen dort die letzten Zahlungen mit Betrag und Händler? Wenn nicht, liefert die
   Bank die Angaben nicht, und kein Kurzbefehl kann sie verschicken.
2. Eine alte Automation dafür ausschalten oder löschen, sonst wird doppelt gebucht.
3. **Kurzbefehle-App → +** → diesen Text in das Beschreibungsfeld einfügen:

```
Erstelle einen Kurzbefehl mit dem Namen "Budget Buchung".

Automation: Er startet jedes Mal sofort und ohne Nachfrage, wenn ich mit Apple Pay bezahle (Wallet, beim Tippen mit einer beliebigen Karte).

Er hat genau zwei Aktionen:

1. "Inhalte von URL abrufen"
URL: https://<deine-worker-adresse>/api/transaction
Methode: POST
Header: X-API-Key mit dem Wert SCHLUESSEL_HIER
Inhalt der Anfrage: JSON mit zwei Textfeldern
- amount = Betrag der Zahlung
- description = Händler der Zahlung

2. "Mitteilung anzeigen" mit der Antwort aus Aktion 1 als Text.

Wichtig: amount und description sind die Werte Amount und Merchant der Variable "Transaction" aus dem Wallet-Auslöser, nicht "Shortcut Input" und kein fester Text. Den Betrag unverändert als Text senden, nicht in eine Zahl umwandeln. Keine Rückfragen und keine weiteren Aktionen.
```

4. **Edit** (Bearbeiten) antippen. Blauer Pfeil hinter der Adresse im Block „Get contents of …“ öffnet die Einzelheiten:
   - Schlüssel erst jetzt in der Budget-App kopieren und anstelle von `SCHLUESSEL_HIER` einsetzen (unter „Headers“ bei `X-API-Key`).
   - Unter „Request Body“: `amount` = **Transaction → Amount**, `description` = **Transaction → Merchant**. Steht dort „Shortcut Input“
     oder getippter Text: mit der Löschtaste entfernen → „Select Variable“ über der Tastatur → blaues „Transaction“ unter dem Wallet-Block → im Feld antippen → Amount bzw. Merchant.
     Erkennbar am kleinen Zeichen im Kästchen: gleich wie beim obersten Block „Receive …“ = „Shortcut Input“, gleich wie beim Wallet-Block = richtig.
   - Blauer Pfeil hinter „When Any Card is tapped“: **Enabled** eingeschaltet, „Notify“ kann aus bleiben. Fehlt der Block: Edit → Automation → Wallet.
   - Info-Knopf (i) → Privacy → **Allow Running When Locked** einschalten.
5. Einmal auf **▶** tippen und die Verbindung **immer erlauben**. Von Hand gestartet fehlt die Zahlung, darum ist
   „amount is required“ hier die richtige Antwort.
6. An einer Kasse bezahlen und in der App nachsehen.

| Mitteilung | Bedeutung |
|---|---|
| `"ok":true` | nach einer Zahlung: gebucht. Bei ▶ dagegen falsch: Dann steht ein fester Betrag im Kurzbefehl, und es entstand eine Buchung, die du löschen musst |
| `amount is required and must be a number` | Adresse und Schlüssel stimmen, es kam kein Betrag mit. Bei ▶ normal. Nach einer echten Zahlung: Variable „Betrag“ fehlt oder die Karte liefert ihn nicht |
| `Unauthorized` | Schlüssel fehlt oder ist falsch |
| `Not found` | Adresse unvollständig, `/api/transaction` fehlt |

Passiert nach einer echten Zahlung gar nichts: Automation eingeschaltet? Karte ausgewählt? Mobile Daten für Wallet an
(Einstellungen → Apps → Wallet)? Einmal mit entsperrtem iPhone versuchen. Sonst von Hand buchen und den Fall notieren.

## iOS 17 bis 26: von Hand

1. **Kurzbefehle-App** → unten Tab **„Automation“** → **+**
2. **„Transaktion“** (iOS 26: „Wallet“) auswählen
3. Karte(n) anhaken, Kategorie und Händler nicht einschränken, **„Sofort ausführen“** wählen
4. **„Neuer leerer Kurzbefehl“**, dann zwei Aktionen:

   **Aktion 1: „Inhalte von URL abrufen“**, auf „Mehr anzeigen“ tippen
   - URL: `https://<deine-worker-adresse>/api/transaction`
   - Methode: **POST**, Header: `X-API-Key` → *dein Schlüssel*, Text anfordern: **JSON**
   - `amount` (Text) → Variable **„Kurzbefehl-Eingabe“** → Eigenschaft **„Betrag“**
   - `description` (Text) → Variable **„Kurzbefehl-Eingabe“** → Eigenschaft **„Händler“**

   **Aktion 2: „Mitteilung anzeigen“** mit der Variable **„Inhalte der URL“**. Keinen festen Text wie `Gebucht ✓`
   nehmen: Der erscheint auch, wenn der Server einen Fehler meldet.
5. **Fertig**, dann testen wie oben (Schritte 5 und 6, gleiche Tabelle).

## Automatische Kategorie-Erkennung

Der Worker ordnet Zahlungen so zu (Reihenfolge):
1. Emoji exakt → 2. Name exakt → 3. Name enthalten →
4. **Auto-Erkennung**: Begriffe pro Kategorie (Spalte „Auto-Erkennung" in den
   Einstellungen der App, kommagetrennt) werden gegen Händlername + Kategorie geprüft →
5. Fallback: 💡 Diverses

⛽ **Motorrad-Benzin** kommt vorbelegt mit: Tankstelle, Gas Station, Fuel, Benzin,
Petrol, Esso, Shell, BP, Avia, Agrola, Socar, Migrol, Tamoil, Coop Pronto,
Ruedi Rüssel, Oel-Pool, Eni, Jubin.

Kurze Begriffe (bis 7 Zeichen) gelten nur als ganzes Wort: „Esso" trifft nicht „Nespresso". Längere
treffen auch als Wortteil. Ausgeblendete Kategorien werden übersprungen. Ein Minusbetrag zählt als Einnahme.

Eigene Regeln: **Einstellungen → Kategorien → Spalte „Auto-Erkennung"** — z. B. bei
🍔 Essen gehen `McDonalds, Burger King, Kebab` eintragen.

## Architektur (Referenz)

```
iPhone (Apple Pay NFC-Tap)
  → iOS-Automation „Wallet“/„Transaktion“ (sofort, ohne Bestätigung)
  → POST /api/transaction  (Cloudflare Worker budget-tracker-ch)
  → Speicherung im Durable Object BudgetStore (eine Buchung nach der anderen)
    Cloudflare KV (BUDGET_STATE) hält nur noch eine alte Sicherung und den Scan-Zähler
  → Dashboard: https://budgetplaner.questside.workers.dev (oder Lokal-Modus)
```

- Server: `backend/worker.js`, hochladen mit `cd backend && npx wrangler deploy`
- App: `app/public/index.html`, hochladen mit `cd app && npx wrangler deploy`
- API-Key rotieren: `wrangler secret put API_KEY` (im backend/-Ordner)
- Alles läuft über Cloudflare (Gratis-Kontingent).

## Quellen (Recherche 2026-07-06 und 2026-12-25)

- Apple: Kurzbefehl beschreiben (iOS 27) — https://support.apple.com/guide/shortcuts/apd84c576f8c/ios
- Apple: Automation im Kurzbefehl, Ausführen bei gesperrtem iPhone (iOS 27) — https://support.apple.com/guide/shortcuts/add-automations-apdfbdbd7123/ios
- Apple: Sprachen und Regionen — https://www.apple.com/ios/feature-availability/
- MacStories: Grenzen der Beschreibung in iOS 27 — https://www.macstories.net/stories/ios-and-ipados-27-review/13/
- Variable „Transaction“ statt „Shortcut Input“ in iOS 27 — https://qalta.app/tutorials/apple-pay-ios-27 , https://thetailapp.com/blog/apple-pay/
- Betrag als Text, Fehlerquellen — https://github.com/DmitryTeplov182/apple-pay-webhook , https://www.cashjot.com/blog/apple-pay-expense-tracking
- Apple Support: Transaction trigger in Shortcuts — https://support.apple.com/guide/shortcuts/transaction-trigger-apd65c67538a/ios
- Graham Haley: Apple Pay automation (Praxis-Details, NFC-only-Limite) — https://grahamhaley.co.uk/2024/11/19/apple-pay-automation/
- TravelSpend: Set Up Apple Pay Automation — https://help.travel-spend.com/shortcuts--automation/ignQHsp85RQDsig2QwVcdX/set-up-apple-pay-automation/7tL8XfjBceg4D7mQeiSK2V
