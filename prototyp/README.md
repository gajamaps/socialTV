# Prototyp «Tagesausgabe»

Ein klickbarer Prototyp für Interviews mit Creators und Zuschauern. Er soll zeigen, wie sich Social TV anfühlt: eine endliche, fair gezogene Tagesausgabe statt eines Feeds. Er ist nicht die fertige App.

Die Ausgabe berechnet die **echte Verteil-Engine** aus `engine/`, direkt im Browser.

## Was der Prototyp zeigt

| Bereich | Adresse | Inhalt |
| --- | --- | --- |
| Ausgabe (Discover) | `#/` | Die Tagesausgabe: höchstens 24 Teaser im Raster, einheitliche Kachel 16:9 mit Ruhebild, sachliche Karte (Titel, Creator, Dauer, Kategorie), keine Zahlen, keine Badges. Bereits geöffnete Werke tragen ein dezentes «Angesehen». Am Ende: «Das war die heutige Ausgabe.» |
| Watch | `#/werk/<id>` | Das Werk im eingebetteten Player von Vimeo oder PeerTube, mit «Wiedergabe über …», Teilen, «Merken» und beim Creator-Namen privatem «Folgen» und «Ausblenden». Hochformat in begrenzter Höhe. Die Tab-Leiste bleibt sichtbar; der Pfeil oben und der Tab führen zurück in den Bereich, aus dem das Werk geöffnet wurde. Nach dem Video: nur «Ende.», «Merken» und «X ausblenden», kein nächstes Video. |
| Bibliothek | `#/bibliothek` | Nur für die Person sichtbar (F4): die gefolgten Creators, ihre neuen Werke (letzte 30 Tage) und das Gemerkte, in denselben grossen Karten wie die Ausgabe, dazu die ausgeblendeten Creators zum Aufheben. Ohne Zahlen. Folgen und Merken beeinflussen die Ziehung nicht. |
| Personen | Kreis oben rechts | Öffnet ein Blatt mit fünf Beispielpersonen, «Einen Tag weiter» und dem Weg zu allen Werkzeugen. Jede Person bekommt eine andere faire Ausgabe. |
| Transparenz | `#/transparenz` | Die Regeln in Alltagssprache, der Fingerabdruck (Hash) des Tagesseeds, «Selbst nachrechnen» und das Protokoll jeder Ziehung: Pool, Ausweichen, Zahl der Creators, gezogener Creator. |
| Meine Sendezeit | `#/sendezeit`, `#/sendezeit/<id>` | Creator-Sicht für Interviews mit Creators: Man wählt einen Creator aus dem Katalog und sieht, was die garantierte Sendezeit für ihn bedeutet. Getrennt nach «Verteilung» (Ergebnis der Engine) und «Nutzung, simuliert». Zugang über «Als Creator ansehen» im Personen-Blatt und über die Werkzeuge, nicht über die Tab-Leiste. |
| Werkzeuge | `#/werkzeuge` | Nur für Interviews: Tag vorspulen, Verlauf löschen, Schalter für F7, Kachelformat und F18, Wochenvergleich der Wochengrenze. |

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
- **F7, Teaser im Raster:** Jede Kachel zeigt zuerst ihr Ruhebild (das erste volle Bild des Teasers). Teaser laufen immer stumm, und es läuft höchstens einer.
  - «beim Zeigen» (Standard): Am Computer läuft der Teaser, solange die Maus auf der Kachel liegt; ein Klick öffnet das Werk. Auf dem Handy spielt das erste Tippen den Teaser, das zweite öffnet das Werk.
  - «automatisch»: Jeder Teaser läuft einmal, sobald die Kachel sichtbar ist.
  - «erst auf Tippen oder Klicken»: überall wie auf dem Handy.
  - Wer auf dem Gerät «Bewegung reduzieren» eingestellt hat, bekommt immer «auf Tippen».
  - Teaser in der Nähe des sichtbaren Bereichs werden vorgeladen, damit sie ohne Warten starten.
- **Kachelformat (Vergleichsschalter):** «16:9 ohne Zuschnitt» ist der Standard. Querformat füllt die Kachel, Hochformat steht schmal in der Mitte auf neutralem Grund (F2). «4:5 mit Zuschnitt» zeigt zum Vergleich, wie das Raster mit hochformatigen Kacheln aussähe: Die Vorschau wird dann zugeschnitten, beim Querformat fehlen die Ränder links und rechts. So lässt sich im Gespräch fragen, was stärker stört.
- **F18, Wochengrenze pro Creator:** standardmässig aus. Wahlweise höchstens 2 oder 1 Teaser pro Creator, Person und Woche. Darunter zeigt eine Tabelle, wie oft jeder Creator in 7 Tagen erscheint: ohne Grenze, mit 2 und mit 1. Die Simulation verändert den echten Verlauf nicht.

Gespeichert wird alles nur auf dem Gerät (localStorage): gewählte Person, Verlauf, Gemerktes, Gefolgte, Angesehenes, Schalter. «Verlauf löschen» behält Gemerktes und Gefolgte.

### Ausblenden

«Ausblenden» steht auf der Watch-Seite beim Namen des Creators neben «Folgen», denn es gilt dem Creator, nicht dem Werk. Nach dem Video fehlt diese Zeile, dort heisst der Knopf «X ausblenden». Der Creator erscheint dann nicht mehr in der Ausgabe dieser Person. Das ist privat und wird nicht gezählt. (Früher hiess der Knopf «Nicht mehr zeigen» und stand neben «Merken»; das liess sich als «diesen Clip nicht mehr zeigen» missverstehen.)

- **Rückfrage:** Hat die Person Werke des Creators gemerkt, fragt die App, ob sie diese behalten oder entfernen soll. Folgt sie ihm, weist die App darauf hin, dass das Folgen aufgehoben wird (Folgen und Ausblenden schliessen sich aus). Ohne Gemerktes und ohne Folgen wird sofort ausgeblendet, mit «Rückgängig».
- **Umgekehrt:** Wer einem ausgeblendeten Creator folgt, hebt die Ausblendung auf.
- **Wirkung:** Die Ziehung erhält eine Ausblendung erst ab der nächsten Ausgabe, damit die heutige Ausgabe den ganzen Tag gleich und nachrechenbar bleibt. Heute verschwinden die Kacheln des Creators trotzdem sofort, ohne neue Ziehung; die Ausgabe wird um diese Kachel kürzer.
- **Aufheben:** in der Bibliothek unter «Ausgeblendet».
- Gespeichert nur auf dem Gerät; «Verlauf löschen» behält die Ausblendungen.

### Meine Sendezeit

Zeigt Creators im Interview, was die garantierte Sendezeit (Konzept, Abschnitt 13) für sie bedeutet. Nur für den Creator selbst gedacht: keine Zahlen anderer Creators, kein Durchschnitt, keine Rangliste.

- **Verteilung:** Ein simuliertes Publikum von 200 Mitgliedern (je 40 mit den Filtern einer Beispielperson) erhält 7 Tage lang ab dem angezeigten Tag seine Ausgabe von der echten Engine. Gezählt werden pro Werk die Ausspielungen der Teaser und ihre Herkunft nach Pool, dazu der Garantie-Stand (Resttage im Neu-Pool, Pools von heute) und die Ausgaben, in denen der Creator vorkommt (`app/sendezeit.ts`).
- **Gleiches Los:** Statt eines Vergleichs steht ein Satz über die Regel: Plätze aller Ausgaben geteilt durch die Zahl der Creators. Dazu, warum der eigene Wert davon abweichen kann, und zwar nur aus Regelgründen (Filter der Mitglieder, Neu-Pool, höchstens zwei Ansichten pro Teaser, weitere Werke füllen freie Plätze).
- **Nutzung, simuliert:** Wiedergaben, Sendezeit, geschauter Anteil, Gemerkt und privat Folgende sind erfunden, nach festen Raten für alle Werke (`app/statistik.ts`): 15 % der Ausspielungen werden geöffnet, geschaut werden 30 bis 90 % des Werks, 8 % der Wiedergaben werden gemerkt, 5 % der Mitglieder, die etwas geöffnet haben, folgen. Die Ansicht kennzeichnet jeden dieser Blöcke als «simuliert».
- **Einbahnstrasse:** `statistik.ts` liest die Verteilung, aber weder `ziehung.ts` noch `sendezeit.ts` noch die Engine importieren `statistik.ts`. Ein Test prüft das.
- **Nicht gezeigt:** wer oder wie viele den Creator ausgeblendet haben.
- **Grenzen:** Die Ausspielungszähler im Katalog bleiben während der Simulation fest; im echten Betrieb würden sie mitzählen und über «Wenig gezeigt» zusätzlich ausgleichen. Beim kleinen Katalog sehen viele Mitglieder jeden Teaser innerhalb der Woche zweimal; die Zahlen stossen dann an diese Grenze. Die Wochengrenze aus den Werkzeugen (F18) gilt auch hier. Die Rechnung (etwa 0,5 Sekunden) wird pro Tag und Einstellung im Speicher behalten, nicht auf dem Gerät gespeichert.

### Bedienung und Gestaltung

- **App-Gefühl:** Tab-Leiste unten auf dem Handy (Ausgabe, Bibliothek, Transparenz), Menü oben am Computer. Die Kachel geht beim Öffnen fliessend in den Player über (View Transitions), «Zurück» kehrt an dieselbe Stelle im Raster zurück. Rückmeldungen erscheinen kurz unten, mit «Rückgängig».
- **Dunkelmodus** folgt der Einstellung des Geräts, auch im Player.
- **Schrift:** Geist, selbst gehostet unter `schrift/` (SIL Open Font License, Lizenztext liegt bei). Es werden keine fremden Server angefragt. Eine feste Schriftskala steht als Variablen am Anfang von `app/stil.css` (Seitentitel, Abschnitt, Kartentitel, Text, Metazeile, Überzeile, Marke, Tab).
- **Symbole:** Phosphor Icons (MIT-Lizenz), fest eingebaut in `app/symbole.ts`. Der aktive Tab und «Gemerkt» zeigen die gefüllte Variante. Der Tab «Ausgabe» trägt einen Fernseher.
- **Installierbar (PWA):** Manifest, Symbole und ein kleiner Service Worker (`sw.ts`). Die Seite selbst kommt immer frisch vom Netz; Schriften und Bilder werden zwischengespeichert, Videos nie.
- **Bewegung reduzieren** schaltet alle Übergänge ab.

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
| `app/symbole.ts` | Symbole (Phosphor, MIT) |
| `app/sendezeit.ts` | «Meine Sendezeit»: simuliertes Publikum, Ausspielungen, Garantie-Stand, Regelwert |
| `app/statistik.ts` | Simulierte Nutzung für «Meine Sendezeit»; wird von der Verteilung nie gelesen |
| `app/bibliothek.ts` | Neu von gefolgten Creators, Folgen und Merken umschalten |
| `sw.ts`, `manifest.webmanifest`, `icons/` | Installierbare App (PWA) |
| `schrift/` | Selbst gehostete Schriften mit Lizenz |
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
- einheitliche Kachel 16:9 (960 × 540), Quer- und Hochformat ohne Zuschnitt auf neutralem Hintergrund
- daneben das Standbild `<name>.jpg`: das erste volle Bild nach dem Einblenden, als Ruhebild der Kachel
- Lautheit normalisiert auf -16 LUFS (EBU R128, zwei Durchgänge), Spitzen höchstens -1,5 dBTP
- je 0,5 Sekunden Ein- und Ausblenden von Bild und Ton, sonst keine Effekte und keine Änderung an Farbe oder Tempo
- im Raster läuft der Teaser stumm; der Ton bleibt in der Datei für später

Optionen: `--breite 768` für kleinere Dateien (die Demo-Teaser haben 768 × 432), `--format 4:5` für die frühere Hochformat-Kachel, `--stumm` ohne Tonspur.

Nicht enthalten sind Untertitel und Fingerabdruck. Sie gehören zur späteren Teaser-Pipeline.

### 3. Prüfen und veröffentlichen

```bash
npm run pruefen                     # Form und Titelregeln
npm run pruefen -- --online         # zusätzlich jeden Link bei Vimeo bzw. PeerTube abfragen
npm run pruefen -- --ergaenzen      # fehlende Dauer und Format eintragen
npm run vorschau                    # ansehen
```

Danach `katalog.json`, die Teaser und ihre Standbilder committen und auf `main` bringen; Pages aktualisiert sich selbst.

**Vimeo:** Das Video muss eingebettet werden dürfen (*Settings* → *Privacy* → *Embed*: «Anywhere» oder die Pages-Adresse). Empfehlung an Creators: Endbildschirm auf «leer» stellen. Der Prototyp blendet den Player am Ende ohnehin aus, sobald Vimeo das Ende meldet.

**Platzhalter entfernen:** Alle Einträge mit `"platzhalter": true` und die zugehörigen Dateien in `teaser/` (`.mp4` und `.jpg`) löschen. Bei weniger als 24 passenden Werken wird die Ausgabe kürzer. Das ist gewollt.

## Platzhalter-Werke

Der mitgelieferte Katalog enthält 30 frei lizenzierte Fremdwerke (Creative Commons oder gemeinfrei), nur zur Veranschaulichung. Sie stammen nicht von Social-TV-Creators. Bei jedem Werk stehen Quelle, Urheber und Lizenz. Auf der Watch-Seite steht «Platzhalter für den Prototyp».

- **28 Werke auf PeerTube** (u. a. video.blender.org, makertube.net, tube.tchncs.de, share.tube). Die Lizenz kommt aus der PeerTube-API: CC BY, CC BY-SA oder CC0.
- **2 Werke auf Vimeo:** «Big Buck Bunny» und «Elephants Dream» der Blender Foundation (CC BY). Vimeo gibt keine Quelldateien heraus; für diese beiden stammt der Teaser aus der gleichen Fassung bei video.blender.org bzw. download.blender.org. Weitere Vimeo-Werke brauchen die Originaldatei vom Creator.
- **Teaser:** Alle 30 Werke haben einen Demo-Teaser mit Standbild, erzeugt mit dem Teaser-Skript (Lizenzen erlauben Bearbeitungen; Startzeit ohne Auswahl nach Inhalt, meist bei rund 30 % der Laufzeit). Werke ohne Teaser zeigen sonst den Titel auf neutraler Fläche.
- **Simuliert** sind Datum (`"vor N Tagen"`) und Ausspielungen, damit alle vier Pools vorkommen. Sprachen und Kategorien sind nach Titel und Beschreibung geschätzt.

Wegen der Lizenzen gilt für die Demo-Teaser: Namensnennung wie in `katalog.json`; Teaser aus CC-BY-SA-Werken stehen ebenfalls unter CC BY-SA.

## Grenzen des Prototyps

- **Tagesseed offen:** Ohne Server kann der Seed nicht geheim sein. Er wird aus dem Datum abgeleitet (`social-tv-prototyp|JJJJ-MM-TT`); die Transparenz-Seite sagt das. Im echten Betrieb bleibt er bis Tagesende geheim, vorab wird nur der Hash veröffentlicht.
- **Ausspielungen statisch:** Es gibt keine gemeinsamen Zähler über alle Personen. Die Werte im Katalog sind simuliert und ändern sich nicht.
- **«Gesehen» vereinfacht:** Die ganze Ausgabe eines Tages zählt als gesehen, auch Teaser, zu denen nicht gescrollt wurde.
- **Videoende:** Vimeo und PeerTube melden das Ende über ihre Player-Schnittstelle. Klappt das bei einem Server nicht, bleiben «Merken» unter dem Player und die Navigation erreichbar.
- **Kategorien und Zufalls-Pool:** Findet die Engine in den Pools mit Kategoriefilter keinen Creator mehr, weicht sie auf den Zufalls-Pool aus, der Kategorien ignoriert. Bei kleinem Katalog füllt sich die Ausgabe von Personen mit Kategoriefilter (z. B. Marco) deshalb mit Werken anderer Kategorien. Sprachfilter gelten dagegen immer. Das ist heutiges Engine-Verhalten und eine Frage für die Interviews.
