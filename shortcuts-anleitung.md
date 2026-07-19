# Apple Pay → BudgetPlaner: iOS-Kurzbefehle-Anleitung

Stand: 2026-07-06 · Voraussetzung: **iOS 17 oder neuer**

## Wie es funktioniert

iOS hat seit iOS 17 einen echten **„Transaktion"-Trigger** für persönliche Automationen:
Er feuert bei jeder Apple-Pay-Zahlung (NFC-Tap, also an der Kasse / am Automaten) und
liefert **Betrag, Händler und Karte** an den Kurzbefehl. Der Kurzbefehl schickt das per
HTTP an den Worker — die Ausgabe erscheint automatisch im Dashboard.

**Grenze:** Der Trigger feuert **nur bei NFC-Zahlungen** (physisches Terminal).
Online-Käufe mit Apple Pay im Browser/Apps lösen ihn **nicht** aus.

**Tanksäulen-Eigenheit:** Automaten-Säulen reservieren oft erst einen Betrag
(z. B. CHF 150.–) und buchen später den echten. Darum zeigt der Kurzbefehl den
erkannten Betrag kurz als **editierbares Feld** — 1× „Fertig" tippen wenn er stimmt,
sonst kurz korrigieren.

## Zugangsdaten

| Was | Wert |
|---|---|
| App (gehostet) | https://budgetplaner.questside.workers.dev |
| API-Endpunkt | `https://budget-tracker-ch.questside.workers.dev/api/transaction` |
| API-Key | in der App unter **Einstellungen** einsehbar (Login-Key) |
| Methode | POST, Header `X-API-Key`, JSON-Body |

Der Worker versteht Beträge als Text („CHF 45.30", „45,30") — keine Umrechnung im
Kurzbefehl nötig. Kategorie wird serverseitig automatisch erkannt (siehe unten).

## Einrichtung in der Kurzbefehle-App (Schritt für Schritt)

1. **Kurzbefehle-App** öffnen → unten Tab **„Automation"** → **+** (Neue Automation)
2. Runterscrollen / suchen: **„Transaktion"** auswählen
3. Konfigurieren:
   - **Karte:** deine Apple-Pay-Karte(n) anhaken
   - **Kategorie:** alle angehakt lassen (Erkennung macht der Server)
   - **Händler:** nicht filtern
   - **„Sofort ausführen"** wählen (nicht „Vor Ausführung bestätigen")
4. **„Neuer leerer Kurzbefehl"** / Weiter → jetzt Aktionen hinzufügen:

   **Aktion 1 — „Nach Eingabe fragen"** (Suche: „Eingabe")
   - Eingabetyp: **Zahl**
   - Frage: `Betrag prüfen (CHF)`
   - **Standardwert:** Variable **„Kurzbefehl-Eingabe"** wählen → Eigenschaft **„Betrag" (Amount)**
   - → Das ist der 1-Tap-Dialog: stimmt der Betrag, einfach „Fertig".

   **Aktion 2 — „Inhalte von URL abrufen"** (Suche: „URL")
   - URL: `https://budget-tracker-ch.questside.workers.dev/api/transaction`
   - Auf **„Mehr anzeigen"** tippen:
     - Methode: **POST**
     - **Header:** Schlüssel `X-API-Key` → Wert: *dein API-Key*
     - Text anfordern: **JSON**
     - JSON-Felder:
       - `amount` → Variable **„Bereitgestellte Eingabe"** (aus Aktion 1)
       - `description` → Variable **„Kurzbefehl-Eingabe"** → Eigenschaft **„Händler" (Merchant)**
       - `categoryName` → Variable **„Kurzbefehl-Eingabe"** → Eigenschaft **„Name"** (falls vorhanden, sonst weglassen)

   **Aktion 3 (optional) — „Benachrichtigung anzeigen"**
   - Text: `Gebucht ✓` — kurze Bestätigung nach jedem Tap.

5. **Fertig** → Automation sichern.

## Test ohne Tanken

In der Automation den Kurzbefehl-Teil manuell ausführen (oder als normalen Kurzbefehl
duplizieren) → Betrag eingeben → in der App unter **Übersicht** nachschauen.
Alternativ Terminal-Test:

```bash
curl -X POST https://budget-tracker-ch.questside.workers.dev/api/transaction \
  -H "X-API-Key: DEIN_KEY" -H "Content-Type: application/json" \
  -d '{"amount":"CHF 68.40","description":"SOCAR Winterthur"}'
```

## Automatische Kategorie-Erkennung

Der Worker ordnet Zahlungen so zu (Reihenfolge):
1. Emoji exakt → 2. Name exakt → 3. Name enthalten →
4. **Auto-Erkennung**: Begriffe pro Kategorie (Spalte „Auto-Erkennung" in den
   Einstellungen der App, kommagetrennt) werden gegen Händlername + Kategorie geprüft →
5. Fallback: 💡 Diverses

⛽ **Motorrad-Benzin** kommt vorbelegt mit: Tankstelle, Gas Station, Fuel, Benzin,
Petrol, Esso, Shell, BP, Avia, Agrola, Socar, Migrol, Tamoil, Coop Pronto,
Ruedi Rüssel, Oel-Pool, Eni, Jubin.

Eigene Regeln: **Einstellungen → Kategorien → Spalte „Auto-Erkennung"** — z. B. bei
🍔 Essen gehen `McDonalds, Burger King, Kebab` eintragen.

## Architektur (Referenz)

```
iPhone (Apple Pay NFC-Tap)
  → iOS-Automation „Transaktion" (sofort, ohne Bestätigung)
  → Kurz-Dialog: Betrag prüfen (editierbar, wegen Säulen-Reservationen)
  → POST /api/transaction  (Cloudflare Worker budget-tracker-ch)
  → Speicherung in Cloudflare KV (Namespace BUDGET_STATE, Key "state")
  → Dashboard: https://budgetplaner.questside.workers.dev (oder Lokal-Modus)
```

- Worker-Code: `Claude-Brain/projects/budget-tracker/backend/worker.js`
  — Deploy: `cd backend && wrangler deploy`
- App-Hosting: `Claude-Brain/projects/budget-tracker/app/`
  — Deploy: HTML nach `app/public/index.html` kopieren, dann
  `cd app && CLOUDFLARE_ACCOUNT_ID=<deine-cloudflare-account-id> wrangler deploy`
- API-Key rotieren: `wrangler secret put API_KEY` (im backend/-Ordner)
- Kein Supabase nötig — alles läuft über Cloudflare (Gratis-Kontingent).

## Quellen (Recherche 2026-07-06)

- Apple Support: Transaction trigger in Shortcuts — https://support.apple.com/guide/shortcuts/transaction-trigger-apd65c67538a/ios
- Graham Haley: Apple Pay automation (Praxis-Details, NFC-only-Limite) — https://grahamhaley.co.uk/2024/11/19/apple-pay-automation/
- TravelSpend: Set Up Apple Pay Automation — https://help.travel-spend.com/shortcuts--automation/ignQHsp85RQDsig2QwVcdX/set-up-apple-pay-automation/7tL8XfjBceg4D7mQeiSK2V
