# Interrail 2027

Reise-App für die Interrail-Tour von Ambar & Dällen, 2.–16. Januar 2027:
**Bern → Berlin → Danzig → Breslau → Prag → (Nachtzug) → Bern**.

Eine schlichte Web-App fürs Handy (HTML/CSS/JavaScript, kein Build-Schritt nötig).
Sie lässt sich auf den Homescreen legen und funktioniert offline.

**Live:** https://interrail.al-daellen.ch (auf Alains VPS, mit Synchronisierung zwischen den Handys)

## Funktionen

- **Ablauf** – Stationen mit Daten, Unterkünften und den Zugverbindungen dazwischen
- **Unternehmungen** – Ideen pro Stadt sammeln, planen und abhaken
- **Überraschungen** – eine Unternehmung lässt sich als 🎁 Geschenk verstecken; die beschenkte Person sieht nur einen Hinweis und kann sie ab einem Datum (z. B. 24.12.) auspacken
- **Listen** – To-dos, Packliste und Necessaire, mit Zuständigkeit (Ambar / Dällen / Beide)
- **Infos** – Währungsrechner (Fr. / € / zł / Kč), Mini-Sprachführer, Interrail-Tipps
- **Daten teilen** – Export/Import als JSON-Datei, um die Daten zwischen Handys auszutauschen

Auf dem Server werden die Daten in Postgres gespeichert und alle 15 Sekunden zwischen den
Handys abgeglichen. Ändern beide gleichzeitig etwas, werden die Änderungen pro Eintrag
zusammengeführt. Offline wird lokal weitergearbeitet und später synchronisiert.
Ohne Server (z. B. GitHub Pages) bleibt alles nur im Browser des jeweiligen Geräts.

## Deploy (wie bei Nook)

Push auf `main` → GitHub Actions baut das Docker-Image (`ghcr.io/ambarconca-png/interrail2027`)
→ SSH auf den VPS → `docker compose up -d` in `/opt/interrail`.

**Einmalig einrichten:**

1. **GitHub-Secrets** in diesem Repo (Settings → Secrets and variables → Actions):
   `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, optional `VPS_PORT` (gleiche Werte wie bei Nook)
   und `INTERRAIL_PASSWORD` (gemeinsames Login-Passwort, mind. 8 Zeichen).
2. **DNS:** `interrail.al-daellen.ch` auf die IP des VPS zeigen lassen.
3. **Caddy** im `/opt/ambardaellen/`-Stack ergänzen und neu laden:
   ```
   interrail.al-daellen.ch {
       reverse_proxy interrail-app:3000
   }
   ```

Das Datenbank-Passwort erzeugt der Deploy-Workflow beim ersten Mal selbst (`/opt/interrail/.env`).

## Lokal starten

Nur die App (ohne Sync): `python3 -m http.server 8000` und http://localhost:8000 öffnen.

Mit Sync-Server (braucht ein lokales Postgres):

```bash
cd server && npm install
DATABASE_URL=postgres://… APP_PASSWORD=irgendwas123 node server.mjs
# http://localhost:3000
```

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Grundgerüst |
| `style.css` | Design (inkl. Dark Mode) |
| `app.js` | Logik, Startdaten, Formulare |
| `sw.js` | Offline-Cache (bei Änderungen `CACHE`-Version erhöhen) |
| `server/server.mjs` | Sync-Server: liefert die App aus, Login, `GET/PUT /api/state` |
| `Dockerfile`, `deploy/`, `.github/workflows/deploy.yml` | Deploy auf den VPS |
| `manifest.webmanifest`, `icons/` | Homescreen-App |
