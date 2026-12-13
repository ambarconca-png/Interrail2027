# Interrail 2027

Reise-App für unsere Interrail-Tour **Berlin → Danzig → Breslau → Prag**.

Eine schlichte Web-App fürs Handy (HTML/CSS/JavaScript, kein Build-Schritt nötig).
Sie lässt sich auf den Homescreen legen und funktioniert offline.

## Funktionen

- **Ablauf** – Stationen mit Daten, Unterkünften und den Zugverbindungen dazwischen
- **Unternehmungen** – Ideen pro Stadt sammeln, planen und abhaken
- **Listen** – To-dos und Packliste, mit Zuständigkeit (Ich / Dällen / Beide)
- **Infos** – Währungsrechner (€ / zł / Kč), Mini-Sprachführer, Interrail-Tipps
- **Daten teilen** – Export/Import als JSON-Datei, um die Daten zwischen Handys auszutauschen

Die Daten werden im Browser (`localStorage`) des jeweiligen Geräts gespeichert.

## Lokal starten

```bash
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Grundgerüst |
| `style.css` | Design (inkl. Dark Mode) |
| `app.js` | Logik, Startdaten, Formulare |
| `sw.js` | Offline-Cache (bei Änderungen `CACHE`-Version erhöhen) |
| `manifest.webmanifest`, `icons/` | Homescreen-App |
