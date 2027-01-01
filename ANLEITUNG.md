# CollabHub: Phase 2 (Chat)

## Was drin ist

- Channels (`#general` entsteht automatisch, auch in bestehenden Workspaces)
- Nachrichten senden, bearbeiten, löschen; ältere nachladen
- Ungelesen-Zähler und Live-Updates über Supabase Realtime
- Dateien bis 10 MB, 500 MB pro Workspace, privat gespeichert
- Höchstens 30 Nachrichten pro Minute und Person, 50 Channels pro Workspace
- 22 neue Zugriffstests
- **Fix aus Phase 1:** `src/middlewear.ts` hieß falsch und wurde nie ausgeführt

Nicht drin: Reaktionen, Threads (laut Roadmap erst auf Nachfrage), private Channels,
Umbenennen oder Löschen von Channels.

## Geprüft und nicht geprüft

**Geprüft:** Lint, Typecheck, Cloudflare-Build, der Sperrschalter im lokalen Worker und
39 Zugriffstests (normales Postgres mit nachgebautem `auth`- und `storage`-Schema).
Für den Build habe ich die Google-Schriften vorübergehend ausgebaut (kein Netzzugriff).

**Nicht geprüft:** der Chat im Browser, Realtime und Datei-Upload mit echtem Supabase.
Das ist Schritt 2.

## 0. Zuerst: Live-Seite ansehen

Öffne https://collab-hub.com.de/sign-in. Erscheint ein Login, war die App offen, obwohl
`APP_ENABLED` aus sein sollte. Dann in Supabase unter Authentication > Users nach fremden
Konten sehen. Nach diesem Deploy antwortet die Seite ohne `APP_ENABLED=true` mit 404.

## 1. Dateien übernehmen

```bash
git checkout main
git pull
git checkout -b phase-2
git mv src/middlewear.ts src/middleware.ts
# ZIP ins Projektverzeichnis entpacken und vorhandene Dateien überschreiben
```

Neue Pakete gibt es keine.

## 2. Lokal testen (Docker Desktop läuft)

```bash
npm run db:start
npm run db:reset    # löscht die lokalen Testdaten und spielt alle Migrationen ein
npm run test:db     # 39 Tests, alle grün
npm run dev
```

Anmeldecodes findest du unter `http://127.0.0.1:54324`. Melde zwei Konten in zwei
Browsern an (eines normal, eines privat) und lade das zweite in den Workspace ein.

- [ ] Nachricht erscheint beim anderen ohne Neuladen
- [ ] Bearbeiten und Löschen erscheinen ebenfalls live
- [ ] Neuen Channel anlegen, beim anderen Seite neu laden, dort schreiben: Zähler erscheint
- [ ] Zähler verschwindet beim Öffnen des Channels
- [ ] Datei hochladen und beim anderen Konto herunterladen
- [ ] Member kann fremde Nachrichten nicht löschen, Owner schon
- [ ] Netzwerk kurz trennen, der andere schreibt, verbinden: Nachricht kommt nach
- [ ] Ansicht am Handy bzw. in schmalem Fenster

## 3. Produktion

Erst die Datenbank, dann der Code.

```bash
npx supabase db push --remote --dry-run   # darf nur 20270101000000_chat.sql zeigen
npm run db:push
```

Danach committen, pushen, nach `main` mergen und wie gewohnt deployen.

```bash
git add -A
git commit -m "phase-2: chat, fix middleware file name"
git push -u origin phase-2
```

Keine neuen Secrets oder Variablen. Zum Ausprobieren live: `APP_ENABLED` = `true`,
danach wieder löschen.

## Gut zu wissen

- Beim Löschen bleibt ein Platzhalter, Text und Datei verschwinden. In Phase 4 muss dann
  auch der Gedächtnis-Eintrag dazu verschwinden.
- Wer private Channels will, ändert zuerst `private.can_access_channel` und die
  Channel-Policy.
- Vor der Beta gehören Nachrichten und Dateien in die Datenschutzerklärung.
