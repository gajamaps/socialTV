# Prototyp «Tagesausgabe»

Ein klickbarer Prototyp für Interviews mit Creators und Zuschauern. Er soll zeigen, wie sich Social TV anfühlt: eine endliche, fair gezogene Tagesausgabe statt eines Feeds. Er ist nicht die fertige App.

Die Ausgabe berechnet die **echte Verteil-Engine** aus `engine/`, direkt im Browser.

## Was der Prototyp zeigt

| Bereich | Adresse | Inhalt |
| --- | --- | --- |
| Discover | `#/` | Die Tagesausgabe: höchstens 24 Teaser im Raster, sachliche Karte (Titel, Creator, Dauer, Kategorie), keine Zahlen, keine Badges. Am Ende: «Das war die heutige Ausgabe.» |
| Watch | `#/werk/<id>` | Das Werk im eingebetteten Player von Vimeo oder PeerTube, mit «Wiedergabe über …». Nach dem Video: nur «Merken» und «Zurück», kein nächstes Video. |
| Personen | oben | Fünf Beispielpersonen mit unterschiedlichen Filtern. Jede bekommt eine andere faire Ausgabe. |
| Transparenz | `#/transparenz` | Die Regeln in Alltagssprache, der Fingerabdruck (Hash) des Tagesseeds, «Selbst nachrechnen» und das Protokoll jeder Ziehung: Pool, Ausweichen, Zahl der Creators, gezogener Creator. |
| Gemerkt | `#/gemerkt` | Gemerkte Werke der gewählten Person. |
| Werkzeuge | `#/werkzeuge` | Nur für Interviews: Tag vorspulen, Verlauf löschen, Schalter für F7 und F18, Wochenvergleich der Wochengrenze. |

### Beispielpersonen

| Person | Sprachen | Kategorien |
| --- | --- | --- |
| Lena | Deutsch, ohne Sprache | Dokumentation, Handwerk |
| Marco | alle | Kurzfilm, Animation |
| Aline | Deutsch, Französisch, ohne Sprache | alle |
| Sam | Englisch, ohne Sprache | Handwerk, Kunst, Animation |
| Ruth | alle | alle |

Die Personen stehen in `app/personen.ts`. Eine Region als Filter gibt es noch nicht, weil die Engine keine Region kennt. Ein neues Feld am `Beitrag` braucht laut `CLAUDE.md` zuerst eine bewusste Entscheidung.

### Interview-Werkzeuge

- **Einen Tag weiter:** Jede Ausgabe zählt ab dem nächsten Tag als gesehen. Ein Teaser erscheint höchstens zweimal. Mit dem kleinen Platzhalter-Katalog wird die Ausgabe nach wenigen Tagen kürzer, statt sich zu wiederholen. Das ist Absicht und eine gute Gesprächsfrage.
- **F7, Teaser im Raster:** «automatisch» spielt jeden Teaser einmal stumm, sobald die Kachel sichtbar ist, danach steht sie wieder ruhig (Standard). «erst auf Tippen»: Das erste Tippen spielt den Teaser, das zweite öffnet das Werk. Wer auf dem Gerät «Bewegung reduzieren» eingestellt hat, bekommt immer «auf Tippen».
- **F18, Wochengrenze pro Creator:** standardmässig aus. Wahlweise höchstens 2 oder 1 Teaser pro Creator, Person und Woche. Darunter zeigt eine Tabelle, wie oft jeder Creator in 7 Tagen erscheint: ohne Grenze, mit 2 und mit 1. Die Simulation verändert den echten Verlauf nicht.

Gespeichert wird alles nur auf dem Gerät (localStorage): gewählte Person, Verlauf, Gemerktes, Schalter.

## Technik und warum

**Einfaches HTML, CSS und TypeScript, ohne Framework und ohne Server.** Die fertige Seite besteht aus statischen Dateien und läuft auf GitHub Pages oder jedem anderen Webspace.

- **Kein Framework:** Fünf Ansichten brauchen keines. Ohne React und Ähnliches gibt es keine Abhängigkeiten, die veralten, und der ausgelieferte Code bleibt lesbar.
- **Fast kein Build:** Browser verstehen kein TypeScript. `werkzeuge/bauen.ts` entfernt die Typangaben mit der Funktion, die in Node 22.18 eingebaut ist, und ändert die Importe von `.ts` auf `.js`. Es gibt kein Bündeln, kein Verkleinern und kein `npm install`.
- **Echte Engine im Browser:** Die Engine brauchte dafür eine einzige Änderung: SHA-256 und HMAC in reinem TypeScript (`engine/src/sha256.ts`) statt `node:crypto`. Tests belegen, dass alle Ziehungen bitgenau gleich bleiben wie vorher.
- **Navigation über die Adresszeile** (`#/…`): funktioniert auf GitHub Pages ohne Serverregeln, der Zurück-Knopf des Handys geht wie erwartet.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html` | Einstieg |
| `katalog.json` | Die Werke. Diese Datei füllst du selbst. |
| `teaser/` | Teaser-Dateien und das Teaser-Skript |
| `app/main.ts` | Oberfläche und Ansichten |
| `app/katalog.ts` | Liest den Katalog und gibt der Engine nur die erlaubten Felder weiter |
| `app/ziehung.ts` | Verbindet Person, Verlauf und Katalog mit der Engine |
| `app/player.ts` | Einbettung von Vimeo und PeerTube, Erkennen des Videoendes |
| `app/personen.ts` | Beispielpersonen |
| `app/speicher.ts` | Speicher auf dem Gerät |
| `app/stil.css` | Gestaltung |
| `werkzeuge/bauen.ts` | Baut die statische Website nach `_site/` |
| `werkzeuge/vorschau.ts` | Baut und startet einen lokalen Server, auch fürs Handy im WLAN |
| `werkzeuge/katalog-pruefen.ts` | Prüft den Katalog, auf Wunsch auch alle Links |
| `test/` | Tests (`node --test`) |

## Lokal ansehen

Voraussetzung: Node.js ab 22.18.

```bash
cd prototyp
npm run vorschau
```

Die Ausgabe nennt zwei Adressen: eine für den Computer und eine fürs Handy im selben WLAN (z. B. `http://192.168.1.23:8080/`).

## Testen

```bash
cd prototyp
npm test              # Katalog, Ziehung, Player-Adressen, Build, Teaser-Skript (braucht ffmpeg)
npm run pruefen       # Katalog prüfen, ohne Internet
cd ../engine && npm install && cd ../prototyp
npm run typecheck     # Typprüfung (nutzt TypeScript aus engine/)
```

## Veröffentlichen auf GitHub Pages

Einmalig:

1. **Repository öffentlich machen.** GitHub → Repository → *Settings* → *General* → ganz unten *Danger Zone* → *Change repository visibility* → *Public*. Bei einem privaten Repository geht Pages nur mit einem bezahlten Plan (GitHub Pro oder Team).
2. **Pages einschalten:** *Settings* → *Pages* → bei *Build and deployment* unter *Source* «GitHub Actions» wählen.
3. Den Pull Request mit dem Prototyp nach `main` übernehmen.

Danach baut und veröffentlicht der Workflow `.github/workflows/prototyp.yml` den Prototyp bei jedem Push auf `main`, sofern alle Tests bestehen. Die Adresse lautet:

```
https://gajamaps.github.io/socialTV/
```

Sie steht auch unter *Settings* → *Pages* und im Lauf unter *Actions*. Den Fortschritt siehst du unter *Actions* → «Prototyp Tagesausgabe».

Die Seite ist öffentlich erreichbar, aber für Suchmaschinen gesperrt (`noindex`). Für Interviews den Link direkt weitergeben, am besten als QR-Code.

## Mit echten Werken füllen

### 1. Werk in `katalog.json` eintragen

```json
{
  "titel": "Die letzte Glockengiesserei",
  "creator": "Anna Muster",
  "quelle": "vimeo",
  "link": "https://vimeo.com/123456789",
  "kategorie": "handwerk",
  "sprache": "de",
  "datum": "2026-12-08",
  "teaserStart": "4:12",
  "teaser": "teaser/glockengiesserei.mp4"
}
```

| Feld | Pflicht | Bedeutung |
| --- | --- | --- |
| `titel` | ja | Sachlich, höchstens 60 Zeichen, keine Wörter in Grossbuchstaben, keine Emojis |
| `creator` | ja | Name. Gleicher Name = gleicher Creator = ein Los in der Ziehung (F1) |
| `quelle` | ja | `vimeo` oder `peertube` (YouTube ist im MVP nicht zugelassen, F15) |
| `link` | ja | Vimeo: `https://vimeo.com/123456789`, nicht gelistet `https://vimeo.com/123456789/abcdef1234`. PeerTube: `https://server/w/…` oder `https://server/videos/watch/…` |
| `kategorie` | ja | Eine Kategorie oder eine Liste mit höchstens drei, z. B. `["dokumentation", "handwerk"]`. Erlaubte Werte stehen oben in `kategorien` (dort ergänzbar) |
| `sprache` | ja | Sprachcode aus `sprachen`, z. B. `de`; `zxx` = ohne Sprache |
| `datum` | ja | Tag der Aufnahme bei Social TV, `JJJJ-MM-TT`. Er bestimmt den Pool: jünger als 7 Tage = «neu», älter als 30 Tage = «Archiv». Für Demos geht auch `"vor 3 Tagen"` |
| `teaserStart` | ja | Beginn des Teasers: `83`, `1:23` oder `0:01:23` |
| `teaser` | nein | Pfad zur Teaser-Datei. Ohne Teaser zeigt die Kachel nur den Titel |
| `dauer` | nein | Laufzeit in Sekunden; `npm run pruefen -- --ergaenzen` trägt sie automatisch ein |
| `format` | nein | `quer` oder `hoch` (für die Grösse des Players); wird mit `--ergaenzen` ergänzt |
| `id` | nein | Eigene Kennung; sonst aus dem Link gebildet |
| `ausspielungen` | nein | Nur im Prototyp: simulierte bisherige Ausspielungen (für den Pool «wenig gezeigt») |
| `platzhalter`, `lizenz`, `quellenangabe` | nein | Kennzeichnung fremder Platzhalter-Werke |

### 2. Teaser erzeugen

Der Creator gibt die Originaldatei und die gewünschte Startzeit. Voraussetzung ist [ffmpeg](https://ffmpeg.org).

```bash
cd prototyp
node teaser/teaser-erstellen.ts ~/Filme/glockengiesserei.mov 4:12 teaser/glockengiesserei.mp4
```

Das Skript erzeugt den standardisierten Teaser nach Abschnitt 6 des Konzepts:

- genau 8 Sekunden ab der Startzeit; kürzere Werke ganz; reicht das Werk ab der Startzeit nicht, rückt der Ausschnitt nach vorne
- einheitliche Kachel 4:5 (720 × 900), Quer- und Hochformat ohne Zuschnitt auf neutralem Hintergrund
- Lautheit normalisiert auf -16 LUFS (EBU R128, zwei Durchgänge), Spitzen höchstens -1,5 dBTP
- je 0,5 Sekunden Ein- und Ausblenden von Bild und Ton, sonst keine Effekte und keine Änderung an Farbe oder Tempo
- im Raster läuft der Teaser stumm; der Ton bleibt in der Datei für später

Optionen: `--breite 540` für kleinere Dateien (die Demo-Teaser haben 540 × 676), `--stumm` ohne Tonspur.

Nicht enthalten sind Untertitel und Fingerabdruck. Sie gehören zur späteren Teaser-Pipeline.

### 3. Prüfen und veröffentlichen

```bash
npm run pruefen                     # Form und Titelregeln
npm run pruefen -- --online         # zusätzlich jeden Link bei Vimeo bzw. PeerTube abfragen
npm run pruefen -- --ergaenzen      # fehlende Dauer und Format eintragen
npm run vorschau                    # ansehen
```

Danach `katalog.json` und die Teaser committen und auf `main` bringen; Pages aktualisiert sich selbst.

**Vimeo:** Das Video muss eingebettet werden dürfen (*Settings* → *Privacy* → *Embed*: «Anywhere» oder die Pages-Adresse). Empfehlung an Creators: Endbildschirm auf «leer» stellen. Der Prototyp blendet den Player am Ende ohnehin aus, sobald Vimeo das Ende meldet.

**Platzhalter entfernen:** Alle Einträge mit `"platzhalter": true` und die zugehörigen Dateien in `teaser/` löschen. Bei weniger als 24 passenden Werken wird die Ausgabe kürzer. Das ist gewollt.

## Platzhalter-Werke

Der mitgelieferte Katalog enthält 30 frei lizenzierte Fremdwerke (Creative Commons oder gemeinfrei), nur zur Veranschaulichung. Sie stammen nicht von Social-TV-Creators. Bei jedem Werk stehen Quelle, Urheber und Lizenz. Auf der Watch-Seite steht «Platzhalter für den Prototyp».

- **20 Werke auf PeerTube** (u. a. video.blender.org, makertube.net, tube.tchncs.de). Die Lizenz kommt aus der PeerTube-API: CC BY, CC BY-SA oder CC0.
- **10 Werke auf Vimeo**, gefunden über Vimeos eigenen Lizenzfilter (CC BY bzw. CC BY-SA). Vimeo zeigt die Lizenz nur auf der Videoseite; vor einer öffentlichen Vorführung lohnt es sich, sie dort nochmals zu prüfen.
- **Teaser:** 14 Demo-Teaser wurden mit dem Teaser-Skript aus den PeerTube-Werken erzeugt (Lizenzen erlauben Bearbeitungen; Startzeit bei 30 % der Laufzeit, ohne Auswahl nach Inhalt). Die übrigen 16 Werke zeigen die Titelfläche. So sind beide Zustände sichtbar.
- **Simuliert** sind Datum (`"vor N Tagen"`) und Ausspielungen, damit alle vier Pools vorkommen. Sprachen und Kategorien sind nach Titel und Beschreibung geschätzt.

Wegen der Lizenzen gilt für die Demo-Teaser: Namensnennung wie in `katalog.json`; Teaser aus CC-BY-SA-Werken stehen ebenfalls unter CC BY-SA.

## Grenzen des Prototyps

- **Tagesseed offen:** Ohne Server kann der Seed nicht geheim sein. Er wird aus dem Datum abgeleitet (`social-tv-prototyp|JJJJ-MM-TT`); die Transparenz-Seite sagt das. Im echten Betrieb bleibt er bis Tagesende geheim, vorab wird nur der Hash veröffentlicht.
- **Ausspielungen statisch:** Es gibt keine gemeinsamen Zähler über alle Personen. Die Werte im Katalog sind simuliert und ändern sich nicht.
- **«Gesehen» vereinfacht:** Die ganze Ausgabe eines Tages zählt als gesehen, auch Teaser, zu denen nicht gescrollt wurde.
- **Videoende:** Vimeo und PeerTube melden das Ende über ihre Player-Schnittstelle. Klappt das bei einem Server nicht, bleiben «Merken» und «Zurück» unter dem Player erreichbar.
- **Kategorien und Zufalls-Pool:** Findet die Engine in den Pools mit Kategoriefilter keinen Creator mehr, weicht sie auf den Zufalls-Pool aus, der Kategorien ignoriert. Bei kleinem Katalog füllt sich die Ausgabe von Personen mit Kategoriefilter (z. B. Marco) deshalb mit Werken anderer Kategorien. Sprachfilter gelten dagegen immer. Das ist heutiges Engine-Verhalten und eine Frage für die Interviews.
