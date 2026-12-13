# Projektgedächtnis Social TV

Diese Datei ist das Gedächtnis des Projekts für alle, die am Code arbeiten, auch für Claude in neuen Sitzungen. Sie hält fest, was gilt und was entschieden ist. Das vollständige Produktkonzept liegt in `docs/produktkonzept.md` (Kopie des lebenden Dokuments «Social TV – Produktkonzept»: https://claude.ai/artifact/RmkFiZa5y2dXE33a75Kmmv). Eine Zusammenfassung des Gründungs-Chats steht in `docs/uebergabe.md`.

## Rollen

- **Initiant und Maintainer:** besitzt Repository und Zugänge, gibt Versionen frei, bringt Fehlermeldungen und Wünsche ein.
- **Claude:** Entwicklung (Architektur, Code, Tests, Dokumentation). Arbeitet nur in Sitzungen, nicht dauerhaft im Hintergrund.

## Arbeitsweise

- **Plan vor Umsetzung:** Bei jeder neuen Aufgabe zuerst einen Plan vorlegen und offene Produktentscheidungen als Fragen stellen. Keine Dateien ändern, bevor der Maintainer den Plan freigibt. Kleine Korrekturen innerhalb einer freigegebenen Aufgabe brauchen keine neue Freigabe.
- **Produktentscheidungen trifft der Maintainer:** Wo das Konzept etwas offenlässt, nachfragen statt selbst entscheiden.
- **Jede Änderung als Pull Request,** nie direkt auf `main`.

## Unverhandelbare Grundprinzipien

1. Keine erfolgs- oder inhaltsabhängige Verteilung. Der Verteilalgorithmus ist öffentlich, regelbasiert und prüfbar.
2. Keine Optimierung auf Verweildauer oder Engagement. Kein Endlos-Feed, kein Autoplay der nächsten Videos.
3. Keine öffentlichen Followerzahlen, Like-Zahlen oder Rankings.
4. Keine gekaufte Reichweite.
5. Statistiken dürfen nur informieren. Ausspielungszähler dürfen ausschliesslich ausgleichend wirken.
6. KI unterstützt die Produktion, bewertet aber nie Qualität oder Relevanz.
7. Die faire Ziehung steht im Zentrum des Startbildschirms.

## Getroffene Entscheidungen

| Nr. | Entscheidung |
| --- | --- |
| F1 | Fairness-Einheit ist der Creator, nicht der Beitrag |
| F2 | Video, Quer- und Hochformat; Teaser in einheitlicher Kachel ohne Zuschnitt |
| F3 | Nur explizite Nutzerfilter (Sprache, Kategorien, Region), nie verhaltensbasierte Profile |
| F4 | Privates Folgen von Creators und Channels erlaubt, ohne sichtbare Zahlen; neue Werke erscheinen in der Bibliothek, nicht in der Ausgabe |
| F8 | Discover ist eine endliche Tagesausgabe |
| F15 | Zugangslayer: Werke bleiben bei Vimeo oder PeerTube; YouTube im MVP nicht zugelassen |
| F17 | Startbildschirm ist die faire Tagesausgabe; Channels haben einen eigenen Bereich |
| F19 | Strengere Erstprüfung des ersten Werks jedes Creators: Charta vor dem ersten Upload, öffentliche Ja/Nein-Checkliste, begründete Rückmeldung; zweistufig mit 3 zufällig gezogenen Freiwilligen, bei Uneinigkeit oder Nein entscheidet die Moderation |
| Ausblenden | «Diesen Creator mir nicht mehr zeigen»: privat, ohne Zahlen, wirkt nur auf die eigene Tagesausgabe; Gegenstück zum Merken. Befehl beim Creator-Namen neben Folgen; schliesst Folgen aus; Rückfrage zu gemerkten Werken |
| Hosting | Vimeo und PeerTube gleichwertig, Quellenwechsel mit einem Klick, eigene PeerTube-Instanz in der Schweiz als vorbereitetes Hosting |
| Start | Garage-Modus: ohne Kapital, Start in der Deutschschweiz mit dokumentarischem Erzählen, Kurzfilm und Handwerk |

## Offene Entscheidungen mit Auswirkung auf den Code

- Wochengrenze pro Creator und Person (`maxCreatorProPersonUndWoche`): ein oder aus, und welcher Wert?
- Definition «etabliert» bzw. Archiv-Pool (F5): derzeit nur nach Alter (> 30 Tage)
- Titel auf der Teaser-Karte (F6), Teaser automatisch abspielen oder erst auf Tippen (F7)
- Nutzung ohne Konto (F14)
- Lizenz des Codes (Vorschlag AGPL-3.0)
- Rekurs gegen Entscheide der Erstprüfung (F20), gemeinsame Erarbeitung der Checkliste mit Creators (F21)

## Technische Konventionen

- TypeScript, direkt ausgeführt mit Node.js ab 22.18 (Typ-Stripping). Nur «löschbare» Syntax: keine `enum`, keine Parameter-Properties, keine Namespaces.
- Bezeichner und Kommentare auf Deutsch, Schweizer Schreibweise (ss statt ß).
- Relative Importe mit Endung `.ts`.
- Tests mit `node:test`. Jede Regel der Verteil-Engine hat einen Test.
- Die Verteil-Engine erhält nie Engagement-Daten. Neue Felder am Typ `Beitrag` nur nach bewusster Entscheidung und mit Begründung im Konzept.
- Determinismus: gleiche Eingaben ergeben immer dieselbe Ausgabe. Kein `Math.random()` in der Engine, nur `Zufallsstrom`.
- Die Engine (`engine/src`) importiert keine Node-Module, damit sie auch im Browser läuft (Prototyp, «Selbst nachrechnen»).
- Prototyp (`prototyp/`): einfaches HTML, CSS und TypeScript ohne Framework; `werkzeuge/bauen.ts` entfernt die Typen mit Node-Bordmitteln. Keine Laufzeit-Abhängigkeiten.

## Stand

- Verteil-Engine mit Tests und Simulation, läuft in Node und im Browser. Ausgeblendete Creators sind ein persönlicher Filter in allen Pools.
- Ausblenden ist in Engine und Prototyp umgesetzt: auf der Watch-Seite beim Creator-Namen neben Folgen, nach dem Video als «X ausblenden», mit Rückfrage, Aufheben in der Bibliothek, wirksam für die Ziehung ab der nächsten Ausgabe.
- Creator-Sicht «Meine Sendezeit» im Prototyp: Verteilung pro Werk aus der echten Engine mit simuliertem Publikum, Regelwert als Satz über das gleiche Los, simulierte Nutzung in eigenem Modul `statistik.ts`, das die Verteilung nie liest.
- Prototyp «Tagesausgabe» in `prototyp/` für Interviews: Ausgabe (Discover), Watch, Bibliothek mit privatem Folgen (F4) und Gemerktem, Beispielpersonen im Blatt, Transparenz, Interview-Werkzeuge (F7, F18). Gestaltungssystem mit Dunkelmodus, selbst gehosteter Schrift Geist mit fester Schriftskala, Phosphor-Symbolen, Tab-Leiste, Übergängen und installierbarer PWA. Katalog mit 30 frei lizenzierten Platzhaltern, Teaser-Skript mit ffmpeg.

## Nächste Schritte

1. Interviews mit dem Prototyp; danach F7, F18 und F6 entscheiden.
2. Prüfen, ob der Zufalls-Pool bei Kategoriefiltern als Ausweichpool dienen soll (er füllt Ausgaben mit fremden Kategorien auf, siehe `prototyp/README.md`).
3. Teaser-Pipeline vervollständigen: Untertitel, Fingerabdruck, Flackerprüfung.
4. Quellen-Adapter Vimeo und PeerTube.
5. Datenmodell und Web-App (Discover, Watch, Studio).
