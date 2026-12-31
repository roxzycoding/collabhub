# CollabHub: Phase 0 abschließen, Phase 1 einbauen

## Stand vor diesem Paket

| Roadmap, Phase 0 | Stand |
|---|---|
| Marketing-Route-Group, Navbar im Layout | erledigt, heißt `(landing)` |
| `(app)` Route-Group | fehlte |
| Auf Cloudflare, `cacheComponents` aus, Warteliste läuft | erledigt |
| Getrennte Entwicklung und Produktion | fehlte |
| Datenbankänderungen als Migrationen | SQL lag lose in `supabase/` |
| Fehlerprotokoll | nur `observability` in Wrangler |

Phase 1 war noch nicht begonnen. Das Paket enthält beides.

**Geprüft:** Lint, Typecheck, Cloudflare-Build, der Sperrschalter im lokalen Worker und die 17 Zugriffstests (in einem normalen Postgres mit nachgebautem `auth`-Schema).
**Nicht geprüft:** Login, E-Mails, Google und die Seiten mit echtem Supabase. Das machst du in Schritt 3.

## 1. Dateien übernehmen

```bash
git checkout -b phase-1
# ZIP ins Projektverzeichnis entpacken und vorhandene Dateien überschreiben
git rm supabase/waitlist.sql supabase/waitlist-confirmation.sql supabase/waitlist-legal.sql
npm ci
```

Die drei alten SQL-Dateien stecken jetzt in `supabase/migrations/20261201000000_waitlist.sql`.

## 2. Entwicklung von Produktion trennen

Lokal läuft ein eigenes Supabase. Dafür brauchst du Docker Desktop.

1. Falls du `.env` oder `.env.local` mit echten Schlüsseln hast: entferne sie (Werte vorher sicher notieren). Der OpenNext-Build packt diese Dateien sonst in den Live-Worker.
2. `.env.example` nach `.env.development.local` kopieren.
3. `npm run db:start`, dann die ausgegebenen Schlüssel „Publishable“ und „Secret“ eintragen.
4. `npm run dev`

## 3. Phase 1 lokal testen

1. `npm run test:db`: alle 17 Tests müssen grün sein.
2. Auf `http://localhost:3000/sign-in` mit `anna@a.test` anmelden. Den Code findest du unter `http://127.0.0.1:54324`.
3. Workspace anlegen und eine zweite echte Adresse von dir einladen. Einladungen laufen über Resend, dafür muss `RESEND_API_KEY` gesetzt sein.
4. Den Link in einem privaten Fenster öffnen, anmelden, beitreten.
5. Prüfen: Ein drittes Konto sieht den Workspace nicht (404), ein Member kann niemanden einladen, der letzte Owner kann nicht gehen.

## 4. Produktion: Datenbank

Deine Warteliste existiert dort schon. Darum wird die erste Migration nur als erledigt markiert.

```bash
npx supabase login
npx supabase link --project-ref DEINE_PROJEKT_REF
npx supabase migration repair --status applied 20261201000000 --remote
npx supabase db push --remote --dry-run   # darf nur 20261229000000_teams.sql zeigen
npm run db:push
```

Führe **nicht** `supabase config push` aus. Es würde deine lokalen Einstellungen (localhost) live stellen.

## 5. Produktion: Supabase-Dashboard

- **Authentication > URL Configuration:** Site URL `https://collab-hub.com.de`, Redirect URL `https://collab-hub.com.de/auth/callback`
- **Email Templates:** bei „Magic Link“ und „Confirm signup“ den Inhalt von `supabase/templates/code.html` einsetzen.
- **SMTP:** Host `smtp.resend.com`, Port `465`, Benutzer `resend`, Passwort = Resend-API-Key, Absender `login@updates.collab-hub.com.de`. Der eingebaute Mailversand von Supabase reicht nicht für fremde Nutzer.
- **Providers > Google:** In der Google Cloud Console einen OAuth-Client (Webanwendung) anlegen, als Redirect-URI `https://DEINE_PROJEKT_REF.supabase.co/auth/v1/callback`. Client-ID und Secret in Supabase eintragen.

Google lokal testen (optional): In `supabase/config.jsonc` unter `auth.external` ergänzen, in Google zusätzlich `http://127.0.0.1:54321/auth/v1/callback` erlauben, das Secret vor `npm run db:start` als Umgebungsvariable setzen.

```jsonc
"google": {
  "enabled": true,
  "client_id": "DEINE_CLIENT_ID",
  "secret": "env(SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET)",
  "skip_nonce_check": true
}
```

## 6. Deployen

1. In Cloudflare beim Worker `collabhub` das Secret `SUPABASE_PUBLISHABLE_KEY` anlegen (vom Produktionsprojekt).
2. `APP_ENABLED` noch **nicht** setzen. Dann antworten alle App-Seiten live mit 404, die Website läuft wie bisher.
3. Branch committen, nach `main` mergen und wie gewohnt deployen (`npm run deploy`, falls Cloudflare nicht automatisch baut).
4. Warteliste live einmal testen.

Zum Ausprobieren live: Secret `APP_ENABLED` = `true` setzen, danach wieder löschen.

**Bevor die App dauerhaft offen ist:** Datenschutzerklärung um Konten, Google-Login, Einladungen und Session-Cookies ergänzen. Solange sie offen ist, kann sich jeder registrieren.

## Fertig, wenn

- `npm run test:db`, `npm run lint` und `npm run typecheck` grün sind
- Login per Code und Google, Einladen und Beitreten funktionieren
- die Website samt Warteliste unverändert läuft

## Gut zu wissen für Phase 2

- `src/middleware.ts` statt `proxy.ts` ist Absicht: Next.js meldet „deprecated“, aber OpenNext unterstützt `proxy.ts` nur experimentell.
- Jede neue Tabelle braucht RLS, Grants und Tests in `supabase/tests/`.
- Neue Migration: `npx supabase migration new name`, testen mit `npm run db:reset`.
- Für Realtime im Browser kommen dann `NEXT_PUBLIC_…`-Variablen dazu.
