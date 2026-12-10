# Social TV

Eine Plattform für Videos, die Aufmerksamkeit verdienen will, statt sie zu erzwingen.

- **Für Zuschauer:** eine endliche Tagesausgabe statt Endlos-Feed, keine Werbung, kein Verhaltensprofil.
- **Für Creators:** garantierte Sendezeit. Jeder Creator hat bei jeder Ziehung dieselbe Chance, egal wie bekannt er ist oder wie oft er veröffentlicht.
- **Für alle:** Der Verteilalgorithmus ist öffentlich, inhaltsblind und nachprüfbar.

Das vollständige Produktkonzept liegt in [`docs/produktkonzept.md`](docs/produktkonzept.md), der Stand des Gründungs-Chats in [`docs/uebergabe.md`](docs/uebergabe.md).

## Stand

| Baustein | Status |
| --- | --- |
| Verteil-Engine (`engine/`) | Erste Version mit Tests und Simulation, läuft auch im Browser |
| Prototyp «Tagesausgabe» (`prototyp/`) | Klickbar, für Interviews; veröffentlicht über GitHub Pages |
| Teaser-Pipeline | Teaser-Skript mit ffmpeg (Ausschnitt, Kachel, Lautheit, Blenden); Untertitel und Fingerabdruck offen |
| Quellen-Adapter Vimeo und PeerTube | offen |
| Web-App, Studio, Channels | offen |

## Loslegen (Maintainer)

Voraussetzung: [Node.js](https://nodejs.org) ab Version 22.18. Node führt TypeScript-Dateien direkt aus, ein Build-Schritt ist nicht nötig.

```bash
cd engine
npm install          # holt nur TypeScript und Typdefinitionen für die Typprüfung
npm test             # alle Tests
npm run simulation   # Simulation eines Monats mit 200 Creators und 500 Mitgliedern (dauert rund 1-2 Minuten)
npm run typecheck    # Typprüfung
```

## Prototyp ansehen

```bash
cd prototyp
npm run vorschau     # baut und startet einen lokalen Server, auch fürs Handy im WLAN
```

Veröffentlichen, mit echten Werken füllen und alle Details: [`prototyp/README.md`](prototyp/README.md).

## Repository auf GitHub anlegen

```bash
cd social-tv
git init
git add .
git commit -m "Verteil-Engine: erste Version"
git branch -M main
git remote add origin https://github.com/<dein-konto>/social-tv.git
git push -u origin main
```

## Mitarbeit

Wer mitarbeitet, liest zuerst `CLAUDE.md`. Dort stehen die unverhandelbaren Grundprinzipien und die bereits getroffenen Entscheidungen. Jede Änderung an der Verteil-Engine braucht Tests.

## Lizenz

Noch nicht festgelegt. Vorschlag: AGPL-3.0, damit der Verteilalgorithmus auch in abgeleiteten Versionen offen bleiben muss. Vor der ersten öffentlichen Veröffentlichung entscheiden.
