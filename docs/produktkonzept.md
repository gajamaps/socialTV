# Social TV – Produktkonzept

Dec 10, 2026 · @david

## Kurzfassung

Social TV ist machbar, aber nur, wenn wir das Prinzip «kein Algorithmus» präziser fassen: Die Plattform braucht sehr wohl einen Verteilungsalgorithmus. Dieser muss aber **inhaltsblind und erfolgsblind** sein, also nur Alter, bisherige Ausspielungen, Kategorie und Zufall kennen.

Die drei grössten Risiken:

- **Fairness pro Beitrag lädt zum Fluten ein.** Wer 100 Videos hochlädt, bekommt 100-mal mehr Ausspielung. Entschieden: Die Fairness-Einheit ist der Creator, nicht der Beitrag.
- **Fairness skaliert nicht von selbst.** Wachsen die Uploads schneller als die Zuschauer, wird jeder Beitrag fair, aber unsichtbar. Es braucht Upload-Kontingente oder eine garantierte Mindestausspielung.
- **Ohne Viralität fehlt der Wachstumsmotor.** Wachstum muss über Channels, Kuratoren, externes Teilen und eine klar umrissene Start-Nische kommen.

Empfohlenes Geschäftsmodell: Mitgliedschaft für Zuschauer, nutzerzentrierte Creator-Vergütung, keine Werbung im MVP. Für den Start empfiehlt sich ein Zugangslayer mit eigenem Teaser statt eigenem Hosting (Abschnitt 12). Das Versprechen an Creators: garantierte Sendezeit (Abschnitt 13). Die offenen Grundsatzentscheidungen stehen am Ende des Dokuments; sie sind bewusst nicht vorentschieden.

## 1. Analyse der Philosophie

Die Vision ist stimmig, aber mehrere Grundprinzipien widersprechen sich in der Praxis oder sind manipulierbar. Die folgenden Punkte müssen geklärt sein, bevor Design und Entwicklung beginnen.

### Widersprüche in den Grundprinzipien

| # | Widerspruch | Warum es ein Problem ist | Lösungsansatz |
| --- | --- | --- | --- |
| W1 | «Keine algorithmische Priorisierung» vs. festes Ausspielungsbudget | Jede Auswahl aus Millionen Beiträgen ist ein Algorithmus. Die Quote 40/30/20/10 ist selbst einer. | Prinzip umformulieren: «Keine inhalts- oder erfolgsabhängige Verteilung. Der Verteilalgorithmus ist öffentlich, regelbasiert und prüfbar.» |
| W2 | Statistiken dürfen Verteilung nicht beeinflussen vs. Pool «bisher wenig gezeigt» | Der Pool braucht Ausspielungszahlen, also eine Statistik. | Klarstellen: Ausspielungszahlen dürfen nur **ausgleichend** wirken (weniger gezeigt = mehr Chance), nie verstärkend. Alle anderen Messwerte bleiben gesperrt. |
| W3 | Pool «bereits etablierte Beiträge» (20 %) | «Etabliert» lässt sich kaum ohne Popularität definieren. Speicherungen oder Channel-Aufnahmen wären Engagement-Signale. | Etabliert = nur nach Alter (z. B. älter als 30 Tage). Alternativ Pool umbenennen in «Archiv». Entscheidung offen (Frage F5). |
| W4 | Faire Chancen pro Beitrag vs. faire Chancen pro Creator | Viel-Uploader erhalten automatisch mehr Reichweite. Das belohnt Masse statt Inhalt. | Zweistufige Ziehung: erst Creator, dann Beitrag. Entschieden (F1). |
| W5 | Channels erzeugen keine Reichweite vs. Channels als Entdeckungsebene | Beliebte Channels werden faktisch zu Gatekeepern. Abonnentenzahlen wären Followerzahlen durch die Hintertür. | Keine öffentlichen Abonnentenzahlen für Channels. Channel-Verzeichnis ohne Popularitätsreihenfolge. |
| W6 | «Nutzer entscheidet selbst» vs. Discover verteilt nach Budget | Der Nutzer wählt zwar, was er öffnet, aber nicht, welche Teaser er sieht. | Explizite Filter erlauben (Sprache, Kategorien, Region), die der Nutzer selbst setzt. Keine impliziten, verhaltensbasierten Profile. Entschieden (F3). |
| W7 | Suche ohne Bewertung | Jede Trefferliste braucht eine Reihenfolge. Relevanz-Ranking ist eine Form von Inhaltsbewertung. | Nur Textabgleich auf Titel, Beschreibung, Creator, Kategorie. Sortierung wählbar: neueste, älteste, zufällig. |
| W8 | Werbung vs. keine Optimierung auf Verweildauer | Werbeerlöse steigen mit Nutzungszeit, auch ohne Personalisierung. Das erzeugt genau den Anreiz, den wir vermeiden wollen. | Werbung höchstens als feste Anzahl pro Sitzung oder als gekennzeichnetes Channel-Sponsoring. Empfehlung: keine Werbung im MVP. |
| W9 | «Alle Creator erhalten dieselben Werkzeuge» vs. Premiumfunktionen | Kostenpflichtige Creator-Werkzeuge schaffen ungleiche Produktionsmöglichkeiten. | Premium nur für Zuschauer, oder Creator-Premium nur für Kapazität (Speicher), nie für Qualität oder Sichtbarkeit. Entscheidung offen (F9). |
| W10 | Plattform soll ohne Bewertungen funktionieren vs. Qualität im Discover | Ohne jede Qualitätsschwelle füllt sich Discover mit Spam und Massenware. Nutzer springen ab. | Technische Mindeststandards (Auflösung, Ton, Länge), eine strengere Erstprüfung des ersten Werks jedes Creators nach öffentlicher Ja/Nein-Checkliste (Abschnitt 5), Moderation und menschlich kuratierte Channels als Qualitätsebene. Dazu kann jedes Mitglied einen Creator privat für sich ausblenden (Abschnitt 7). Keine Qualitätsbewertung durch KI, kein Urteil über Stil oder Talent. |

### Manipulationsmöglichkeiten

Weil Klicks und Likes die Verteilung nicht beeinflussen, entfallen die klassischen Angriffe (Klickfarmen, gekaufte Likes, Bot-Views). Neue Angriffe zielen auf die Fairness-Regeln selbst.

| Angriff | Wirkung | Gegenmassnahme |
| --- | --- | --- |
| Fluten mit vielen Uploads | Mehr Lose in der Ziehung | Ziehung pro Creator, Upload-Kontingent pro Tag |
| Mehrere Creator-Konten | Mehr Lose pro Person | Verifizierung (Telefon oder ID) für Creator, ein Creator-Konto pro Person |
| Erneutes Hochladen alter Inhalte | Beitrag gilt wieder als «neu» | Duplikaterkennung per Video-Fingerprint |
| Kategorie-Stuffing | Sichtbarkeit in allen Kategorien | Höchstens 2 bis 3 Kategorien pro Beitrag, Moderation korrigiert |
| Metadaten-Stuffing für die Suche | Treffer bei fremden Begriffen | Begrenzte Textlänge, Meldefunktion |
| Klickköder in der markierten Teaser-Sequenz | Text-Einblendungen oder Schocksequenz im Teaser | Nicht technisch verhinderbar. Meldegrund «Teaser irreführend», Moderation. |
| Channel-Absprachen | Gegenseitige Aufnahme in Channels | Wirkungslos, da Channels keine Reichweite erzeugen |

Die Architektur ist damit grundsätzlich robuster als heutige Plattformen. Die Schwachstelle verschiebt sich von gefälschtem Engagement zu gefälschter Identität.

## 2. Technische und wirtschaftliche Machbarkeit

Technisch ist Social TV gut machbar. Wirtschaftlich ist es die grösste Hürde: Video ist teuer, und ohne Viralität wächst die Plattform langsamer.

### Technisch

- **Video-Infrastruktur** (Upload, Transkodierung, Speicher, Auslieferung) ist ein gelöstes Problem und für den MVP als Managed Service einkaufbar. Der grösste laufende Kostenblock ist die Auslieferung (CDN), die mit gesehenen Stunden wächst.
- **Standardisierte Teaser** sind technisch einfach: ein Ausschnitt, einheitlicher Schnitt, Lautheitsnormalisierung, Untertitel. Das läuft in derselben Pipeline wie die Transkodierung.
- **Das faire Verteilsystem** ist rechnerisch günstiger als ein Empfehlungsalgorithmus. Es braucht kein Machine Learning, nur Pools, Zähler und Zufallsziehungen.
- **Auditierbarkeit** erfordert ein unveränderbares Protokoll aller Ziehungen und einen öffentlich nachprüfbaren Zufallswert.

### Das Skalierungsproblem der Fairness

Fairness verteilt eine feste Menge Aufmerksamkeit. Die garantierte Ausspielung pro neuem Beitrag ergibt sich aus:

```latex
\text{Ausspielungen pro neuem Beitrag} = \frac{\text{Teaser-Ansichten pro Tag} \times \text{Anteil Neu-Pool}}{\text{neue Beiträge pro Tag}}
```

Rechenbeispiel (Annahmen, nicht Prognose): 100 000 tägliche Nutzer sehen je 30 Teaser, also 3 Mio. Teaser-Ansichten. 40 % gehen an neue Beiträge, also 1,2 Mio. Bei 5 000 Uploads pro Tag erhält jeder neue Beitrag rund 240 Ausspielungen. Bei 100 000 Uploads pro Tag sind es noch 12.

Daraus folgt: Die Plattform muss das Verhältnis von Uploads zu Zuschauern steuern. Mittel dafür sind Upload-Kontingente pro Creator, Creator-Verifizierung und eine bewusste Startgrösse.

### Wirtschaftlich

- **Kosten:** Speicher und Auslieferung pro Nutzer sind real und fallen ab dem ersten Tag an. Ein werbefreies Modell muss sie über Mitgliedsbeiträge decken.
- **Wachstum:** Ohne Viralität und Follower fehlen die zwei stärksten Wachstumsmotoren heutiger Plattformen. Wachstum muss über Kuratoren, Channels, externes Teilen und Partnerschaften entstehen.
- **Creator-Angebot:** Die Plattform verspricht eine verlässliche Grundreichweite ohne Viralitäts-Chance. Das ist attraktiv für kleine und mittlere Creator, Filmschaffende und Handwerk, kaum für grosse Influencer.
- **Empfehlung:** Mit einer klaren Nische starten (Region und Themen), statt einen Generalisten zu bauen. Die Zielgruppe ist offen (F11).

## 3. Verteilungsmodell: das Programm-Los

Jeder Platz im Discover wird durch eine öffentliche, inhaltsblinde Ziehung vergeben. Die Ziehung kennt nur vier Merkmale eines Beitrags: Alter, bisherige Ausspielungen, Kategorie und Sprache. Klicks, Wiedergabezeit, Speicherungen und Feedback sind für die Engine technisch unzugänglich.

### Ablauf einer Ziehung

1. **Pool wählen.** Für jeden freien Platz wird ein Pool nach der Quote gezogen (Ausgangsentwurf 40/30/20/10).
2. **Nutzerfilter anwenden.** Nur Beiträge, die zu den selbst gesetzten Filtern passen (Sprache, gewählte Kategorien, Jugendschutz). Bereits gesehene Teaser werden ausgeschlossen, jeder Teaser höchstens zweimal pro Person. Creators, die die Person für sich ausgeblendet hat, sind ausgeschlossen (Abschnitt 7).
3. **Creator ziehen.** Gleichverteilt unter allen Creators, die im Pool mindestens einen passenden Beitrag haben. Damit zählt jeder Creator gleich, egal wie viel er hochlädt (entschieden, F1).
4. **Beitrag ziehen.** Unter den Beiträgen dieses Creators, gewichtet nach wenigen bisherigen Ausspielungen.
5. **Position zuweisen.** Die gezogenen Teaser werden zufällig auf die Rasterplätze verteilt. Kein Platz ist fest einem Pool zugeordnet.
6. **Protokollieren.** Jede Ziehung wird mit Zufallswert und Ergebnis in ein unveränderbares Protokoll geschrieben.

### Die vier Pools

| Pool | Anteil (Entwurf) | Aufnahmeregel | Gewichtung innerhalb |
| --- | --- | --- | --- |
| Neu | 40 % | Jünger als 7 Tage | Weniger Ausspielungen = höhere Chance |
| Wenig gezeigt | 30 % | Älter als 7 Tage, Ausspielungen unter dem Median seines Jahrgangs | Weniger Ausspielungen = höhere Chance |
| Etabliert / Archiv | 20 % | Älter als 30 Tage (Definition offen, F5) | Gleichverteilt |
| Zufall | 10 % | Alle Beiträge | Gleichverteilt, ignoriert auch die Kategoriefilter |

Die Zahlen sind Startwerte. Sie werden mit echten Daten zu Contentvolumen und Nutzerzahl justiert, aber nie automatisch und nie nach Erfolg.

### Garantien statt Wahrscheinlichkeiten

Creators verstehen eine Garantie besser als eine Quote. Empfehlung: Jeder neue Beitrag erhält eine **Mindestausspielung** in den ersten 7 Tagen (z. B. 200 Teaser-Ansichten). Die Plattform steuert über Upload-Kontingente, dass diese Garantie bezahlbar bleibt. Die Höhe wird festgelegt, sobald Nutzerzahlen vorliegen.

### Ausgeblendete Creators und die Garantie

Jedes Mitglied kann einen Creator für sich ausblenden (Abschnitt 7). Für die Engine ist das ein persönlicher Filter wie Sprache oder Kategorie: Sie erhält pro Person eine Liste ausgeblendeter Creators und schliesst diese bei der Ziehung für diese Person aus. Das ist eine ausdrückliche Wahl der Person, kein aus Verhalten abgeleitetes Profil, und passt damit zu F3.

Ehrlich gesagt hat das Ausblenden eine Nebenwirkung: Wer von vielen ausgeblendet wird, hat ein kleineres mögliches Publikum. Die Mindestausspielung muss dann mit weniger Personen erreicht werden, und bei einer kleinen Mitgliederzahl kann das eng werden. Das ist dieselbe Wirkung wie bei Sprach- und Kategoriefiltern. Damit daraus kein verdecktes Bewertungssystem wird, gelten feste Regeln:

- Die Engine sieht nur die Liste der jeweiligen Person, nie eine Summe über alle Personen. Wie oft ein Creator ausgeblendet wurde, wird nicht gezählt, nicht angezeigt und nicht für die Verteilung an andere verwendet.
- Die Ausblendung einer Person ändert nichts an der Ziehung für andere Personen.
- Der Fairness-Bericht weist aus, wie viele Creators ihre Mindestausspielung nicht erreicht haben, ohne den Grund pro Creator zu nennen.

Die Wochengrenze pro Creator (F18) und das Ausblenden ergänzen sich: Die Wochengrenze verdünnt jeden Creator für alle gleich, das Ausblenden entfernt einen Creator nur für die Person, die das will.

### Auditierbarkeit

- **Offener Algorithmus:** Der Code der Verteil-Engine ist öffentlich.
- **Nachprüfbarer Zufall:** Der Zufallswert jeder Tagesrunde wird vorab als Hash veröffentlicht und danach offengelegt (Commit-Reveal). So kann niemand nachträglich Ziehungen verändern.
- **Fairness-Bericht:** Monatlich veröffentlicht, mit der Verteilung der Ausspielungen über alle Creators (z. B. Gini-Koeffizient) und Abweichungen von der Quote.
- **Creator-Einsicht:** Jeder Creator sieht, in welchem Pool sein Beitrag ist und wie viele Ausspielungen er bisher erhalten hat.
- **Externer Audit:** Eine unabhängige Stelle erhält Lesezugriff auf das Protokoll.

### Was die Engine nie darf

- Ausspielungen aufgrund von Klicks, Wiedergabezeit, Speicherungen oder Feedback erhöhen.
- Nutzerverhalten in ein implizites Profil übersetzen.
- Inhalte per KI nach Qualität, Klickwahrscheinlichkeit oder Thema-Attraktivität einstufen.
- Bezahlte Platzierungen vergeben.

### Erste Simulation der Engine

Die Verteil-Engine ist gebaut und getestet (19 Tests). Eine Simulation über 30 Tage mit 200 Creators (10 Vielproduzenten mit je 30 Werken, 190 mit 1 bis 3 Werken) und 500 Mitgliedern zeigt:

| Variante | Ausspielungen pro Werk (viel / andere) | Reichweite kleiner Creators | Gini über Creators |
| --- | --- | --- | --- |
| Ziehung pro Creator (entschieden) | 272 / 733 | 94 % | 0,38 |
| dazu höchstens 2 Teaser pro Creator, Person und Woche | 138 / 838 | 98 % | 0,27 |
| Vergleich: Ziehung pro Beitrag | 532 / 527 | 86 % | 0,52 |

Kleine Creators erreichen fast alle Mitglieder, und jedes ihrer Werke wird deutlich öfter gezeigt. Vielproduzenten erhalten insgesamt trotzdem mehr, weil sich kleine Kataloge erschöpfen: Wer alle Werke der Kleinen gesehen hat, bekommt die Werke der Vielproduzenten. Das Versprechen «garantierte Sendezeit» muss deshalb präzise lauten: **gleiche Chance bei jeder Ziehung, solange die Person das Werk noch nicht kennt.** Gesamt-Sendezeit hängt auch von der Zahl der Werke ab.

Offen (F18): Soll die Wochengrenze pro Creator eingeschaltet werden, und mit welchem Wert?

## 4. Informationsarchitektur

Die App hat fünf Hauptbereiche, die direkt dem Drei-Stufen-Modell folgen: Discover, Channels, Kategorien, Bibliothek und Studio. Watch ist kein eigener Bereich, sondern die Detailansicht, die aus jedem Bereich geöffnet wird.

| Bereich | Stufe | Inhalt |
| --- | --- | --- |
| Discover | 1 Discover | Teaser-Raster aus der fairen Ziehung, eigene Filter (Sprache, Kategorien) |
| Channels | 3 Explore | Channel-Verzeichnis, einzelne Channels mit Programm und Archiv |
| Kategorien | 3 Explore | Feste Themenwelten, je mit fairem Teaser-Raster und chronologischem Archiv |
| Suche | 3 Explore | Textsuche über Beiträge, Creators, Channels; Sortierung wählbar |
| Bibliothek | 3 Explore | Gemerkt, eigene Sammlungen, gefolgte Channels und Creators (privat), ausgeblendete Creators, Verlauf |
| Watch | 2 Watch | Vollansicht eines Beitrags mit Creator, Kategorien, Channels, in denen er vorkommt |
| Creator-Profil | 3 Explore | Portfolio: Beschreibung, chronologisches Archiv, eigene Sammlungen |
| Studio | (Creator) | Upload, Teaser-Markierung, KI-Werkstatt, Dashboard, eigene Channels verwalten |
| Konto | – | Mitgliedschaft, Filter, Datenschutz, Benachrichtigungen (standardmässig aus) |

Suche liegt als Symbol in der Kopfzeile, nicht in der Hauptnavigation. Studio erscheint nur für verifizierte Creators.

## 5. Nutzerrollen und Rechte

Es gibt sieben Rollen. Rollen sind kombinierbar: Ein Creator ist immer auch Zuschauer und kann Kurator sein. Keine Rolle kann Reichweite kaufen oder vergeben.

| Rolle | Darf | Darf nicht |
| --- | --- | --- |
| Gast (ohne Konto, offen: F14) | Discover und Watch eingeschränkt nutzen, geteilte Links öffnen | Merken, Sammlungen, Channels erstellen |
| Mitglied (Zuschauer) | Discover, Watch, Explore; Filter setzen; merken, Sammlungen anlegen; Channels und Creators privat folgen; Creators privat ausblenden; Feedback an Creator; melden; als zufällig gezogene Freiwillige an der Erstprüfung mitwirken (mit Charta und Einführung, F19) | Bewertungen veröffentlichen, Zahlen anderer sehen |
| Creator (verifiziert) | Beiträge veröffentlichen, Teaser-Schwerpunkte setzen, Kategorien wählen (max. 3), KI-Werkstatt nutzen, eigenes Dashboard sehen, Beiträge zurückziehen | Teaser gestalten, Thumbnails setzen, Statistiken anderer sehen, sehen, wer oder wie viele ihn ausgeblendet haben, mehrere Creator-Konten führen |
| Channel-Kurator (Eigentümer, Co-Kuratoren) | Channel anlegen, Beiträge aufnehmen und ordnen, Programm planen, visuelle Identität gestalten, Co-Kuratoren einladen | Beiträge verändern, Urheberschaft verschleiern, Reichweite im Discover erzeugen |
| Moderator (Trust & Safety) | Erstprüfung nach öffentlicher Checkliste durchführen, Meldungen prüfen, Beiträge sperren, Kategorien korrigieren, Konten sperren; jede Massnahme begründet und protokolliert | Beiträge nach Qualität oder Geschmack entfernen, Ausspielung beeinflussen |
| Plattform-Admin | Pool-Parameter ändern (nur per öffentlich angekündigtem Release), Kategorien pflegen | Einzelne Beiträge oder Creators bevorzugen |
| Auditor (extern) | Lesezugriff auf Ziehungsprotokoll und Parameterhistorie | Personenbezogene Daten von Zuschauern einsehen |

### Rechte am Inhalt

- Die Urheberschaft bleibt immer beim Creator. Sein Name erscheint auf jedem Teaser und in jedem Channel.
- Ein Creator kann einen Beitrag jederzeit zurückziehen. Er verschwindet dann auch aus allen Channels und Sammlungen.
- Ob Creators der Aufnahme in fremde Channels zustimmen müssen (Opt-in) oder sie ablehnen können (Opt-out), ist offen (F13).

### Strengere Erstprüfung des ersten Werks (entschieden)

Jedes neue Werk erhält eine kurze Sichtprüfung von etwa 5 Minuten. Für das allererste Werk eines Creators gilt eine strengere Erstprüfung. Sie prüft Regeln, nicht Geschmack, und alle Creators durchlaufen dieselbe Schwelle.

1. **Charta vor dem ersten Upload:** Der Creator unterschreibt die Charta (Abschnitt 13), bevor er sein erstes Werk hochladen kann.
2. **Ganz angesehen, zweistufig (entschieden, F19):** Das erste Werk wird vollständig angesehen, nicht nur 5 Minuten. Drei zufällig gezogene Freiwillige aus den Mitgliedern beantworten die Checkliste unabhängig voneinander. Mitmachen darf, wer die Charta unterschrieben und eine kurze Einführung gemacht hat. Sind sich alle drei einig, gilt das Ergebnis. Bei Uneinigkeit oder einem Nein entscheidet eine Person aus der Moderation und begründet den Entscheid. Weil niemand die Prüfung auswählen kann, kann auch niemand gezielt Creators fördern oder versenken. Die rechtliche Verantwortung bleibt bei der Plattform.
3. **Öffentliche Checkliste mit Ja/Nein-Fragen:**
   - Ist der Ton verständlich und das Bild erkennbar, nicht nur technisch gültig?
   - Passt der Beitrag zur gewählten Kategorie und zur Nische?
   - Hält der Teaser, was der Beitrag zeigt?
   - Sind die Quellen genannt und werden die Protagonisten respektvoll behandelt?
   - Ist es ein eigenes Werk und nicht Massenware, Werbung oder umgeschnittenes fremdes Material?
4. **Begründete Rückmeldung statt stiller Ablehnung:** Bei einem Nein erhält der Creator eine Begründung entlang der Checkliste und kann das Werk überarbeiten und erneut einreichen. Jeder Entscheid wird protokolliert. Ob es einen Rekurs gibt, ist offen (F20).
5. **Ab dem zweiten Werk** gilt wieder die normale Kurzprüfung.

Das Werk gilt erst nach bestandener Prüfung als veröffentlicht. Erst dann beginnen die 7 Tage im Neu-Pool, damit die Prüfung keine garantierte Sendezeit kostet.

**Warum das zu den Grundprinzipien passt:** Die Kriterien sind öffentlich und für alle gleich, jede Ablehnung ist begründet und nachvollziehbar, und nach dem Bestehen gilt die volle Fairness der Ziehung. Stil, Talent oder Relevanz werden nicht bewertet, und die KI ist an der Prüfung nicht beteiligt.

**Grenze:** Ein langweiliger, aber sauberer Beitrag kommt durch. Das ist gewollt. Wer einen Creator trotzdem nicht mehr sehen will, kann ihn privat ausblenden (Abschnitt 7). Ob die Checkliste gemeinsam mit den Creators erarbeitet wird, ist offen (F21).

## 6. Teaser-System

Der Creator setzt 3 bis 4 Schwerpunkte, eine für alle gleiche KI wählt daraus die 8 Sekunden. Die Plattform bestimmt, wie sie gezeigt werden. Jeder Teaser durchläuft dieselbe Pipeline und sieht im Raster gleich aus.

### Spezifikation (Entwurf)

| Merkmal | Regel |
| --- | --- |
| Länge | 8 Sekunden, fest; kürzere Beiträge werden ganz gezeigt |
| Bildformat | Quer- und Hochformat erlaubt. Jeder Teaser sitzt ohne Zuschnitt in derselben 16:9-Kachel auf neutralem Hintergrund, damit kein Format grösser wirkt |
| Ton | Lautheit normalisiert; im Raster stumm, mit Untertiteln |
| Untertitel | Automatisch erzeugt, einheitliche Schrift und Position |
| Übergänge | Einheitliches Ein- und Ausblenden, keine Effekte |
| Bildbearbeitung | Keine Farb-, Tempo- oder Zoomänderung durch die Plattform |
| Karte unter dem Teaser | Titel, Creator-Name, Dauer, Kategorie, Veröffentlichungsdatum |
| Titel | Sachlich, max. 60 Zeichen, keine Grossbuchstaben-Wörter, keine Emojis (ob es überhaupt Titel gibt: F6) |
| Was fehlt bewusst | Thumbnail, Badges, Zahlen, «Neu»-Labels, Fortschrittsbalken |

### Ablauf beim Upload

1. Creator lädt den vollständigen Beitrag hoch.
2. Im Studio setzt er auf der Zeitleiste 3 bis 4 Schwerpunkte, also Stellen, die ihm besonders wichtig sind. Die KI wählt daraus die 8 Sekunden, er sieht sofort die standardisierte Vorschau.
3. Die Pipeline schneidet, normalisiert und untertitelt den Teaser.
4. Der Creator bestätigt. Er kann die Schwerpunkte bis zur Veröffentlichung ändern, danach nur noch einmal pro Woche (gegen ständiges Testen).
5. Die Moderation prüft das Werk: beim allerersten Werk eines Creators mit der strengeren Erstprüfung, danach mit der kurzen Sichtprüfung (Abschnitt 5). Vor dem allerersten Upload unterschreibt der Creator die Charta.

### Einheitliche KI-Auswahl

Alle Teaser wählt dasselbe, öffentlich dokumentierte KI-Modell nach denselben Kriterien aus, so wie es auch ein Mensch täte. Die KI sucht die «spannendste» Stelle innerhalb der Schwerpunkte des Creators, ohne Schwerpunkte über die ganze Laufzeit. Sie wirkt nur auf den Ausschnitt, nie auf die Verteilung: Die Engine bleibt inhaltsblind.

### Grenzen

- Klickköder innerhalb der eigenen Sequenz (Text-Einblendungen, Schockbilder) lässt sich technisch nicht verhindern. Gegenmittel: Meldegrund «Teaser irreführend» und klare Richtlinien.
- Flacker- und Stroboskopeffekte werden aus Sicherheitsgründen automatisch erkannt und abgelehnt. Das ist Sicherheitsprüfung, keine Qualitätsbewertung.
- Ob Teaser im Raster automatisch stumm laufen oder erst auf Tippen, ist offen (F7). Automatisches Abspielen ist ein Aufmerksamkeitsreiz, Standbilder wären aber wieder Thumbnails.

## 7. Creators, Channels und Categories

Jeder Beitrag hat genau einen Urheber, ein bis drei Kategorien und beliebig viele Channels. Nur die Kategorien wirken auf Discover, und zwar nur als Filter, nie als Verstärker. Channels sind eine reine Entdeckungsebene für Menschen.

### Beziehungen

- **Creator → Beitrag:** 1 zu n. Ko-Creators sind möglich; der Beitrag erscheint dann in allen beteiligten Profilen, zählt in der Ziehung aber für den Haupt-Creator.
- **Beitrag → Kategorie:** 1 bis 3, vom Creator gewählt, von der Moderation korrigierbar. Die Kategorienliste pflegt die Plattform.
- **Channel → Beitrag:** n zu m. Ein Channel kann Beiträge vieler Creators enthalten; ein Beitrag kann in vielen Channels sein.
- **Channel → Kurator:** 1 Eigentümer, beliebig viele Co-Kuratoren.

### Wer bestimmt die Reihenfolge?

| Fläche | Reihenfolge | Wer entscheidet |
| --- | --- | --- |
| Discover | Faire Ziehung, zufällige Plätze | Regelwerk, öffentlich |
| Kategorie-Seite | Oben faire Ziehung innerhalb der Kategorie, darunter chronologisches Archiv | Regelwerk |
| Channel | Vom Kurator gesetztes Programm | Mensch |
| Channel-Verzeichnis | Zufällig rotierend, filterbar nach Kategorie, alternativ alphabetisch oder neueste | Regelwerk und Nutzer |
| Creator-Profil | Chronologisch, neueste zuerst; eigene Sammlungen vom Creator geordnet | Creator |
| Suche | Neueste, älteste oder zufällig, vom Nutzer gewählt | Nutzer |
| Bibliothek | Vom Nutzer geordnet | Nutzer |

### Channels als Fernsehprogramm

Das Alleinstellungsmerkmal entsteht, wenn Channels mehr sind als Pinterest-Boards. Vorschlag für drei Darstellungsformen eines Channels:

1. **Programm:** eine geordnete Liste wie eine Sendung, die man von vorne bis hinten schauen kann. Am Ende stoppt die Wiedergabe.
2. **Ausgaben:** der Kurator veröffentlicht regelmässig eine Zusammenstellung (z. B. «Freitagsausgabe»). Das schafft Rituale statt Endlos-Feeds.
3. **Archiv:** alle je aufgenommenen Beiträge, chronologisch.

Ob ein Channel-Programm innerhalb einer Ausgabe automatisch weiterläuft, kollidiert mit «kein Autoplay». Empfehlung: Ja, aber nur innerhalb einer vom Kurator geschlossenen, endlichen Ausgabe und nur nach ausdrücklichem Start durch den Nutzer.

### Folgen ohne Followerzahlen

Nutzer können Channels und Creators privat folgen. Neue Beiträge erscheinen dann in der Bibliothek, nicht im Discover. Niemand sieht, wie viele Menschen folgen, auch der Creator nicht. So entschieden (F4).

### Ausblenden ohne Zahlen (entschieden)

Das Gegenstück zum Merken und Folgen: Jedes Mitglied kann einen Creator mit «Diesen Creator mir nicht mehr zeigen» für sich ausblenden. Ab dann erscheinen dessen Teaser nicht mehr in der eigenen Tagesausgabe.

- **Nur für die eigene Person:** Die Ausblendung wirkt nicht auf andere Mitglieder und nicht auf die Ziehung für andere.
- **Ohne Zahlen:** Niemand sieht, wie oft ein Creator ausgeblendet wurde, auch der Creator nicht. Die Zahl wird nicht einmal erhoben (Abschnitt 3).
- **Sichtbar und umkehrbar:** Die ausgeblendeten Creators stehen in der Bibliothek, die Ausblendung lässt sich dort jederzeit aufheben.
- **Nur Discover:** Channels, Suche und das Creator-Profil bleiben unverändert, weil dort Menschen oder die Person selbst bewusst auswählen.
- **Ort:** Der Befehl steht beim Namen des Creators, neben Folgen, damit klar ist, dass er dem Creator gilt und nicht dem einzelnen Werk. Wo der Name nicht daneben steht (nach dem Video), nennt der Befehl den Creator: «X ausblenden».
- **Folgen und Merken:** Folgen und Ausblenden schliessen sich aus: Wer einen Creator ausblendet, dem er folgt, folgt ihm danach nicht mehr; die App weist vorher darauf hin. Hat die Person Werke des Creators gemerkt, fragt die App, ob sie diese entfernen oder behalten und nur künftige Werke ausblenden will.

Das Ausblenden ist kein Bewertungsknopf und keine Meldung. Wer einen Regelverstoss sieht, meldet ihn.

## 8. Geschäftsmodell

Empfehlung: Zuschauer-Mitgliedschaft als Haupteinnahme, nutzerzentrierte Vergütung der Creators, keine Werbung im MVP. Nur dieses Modell verdient mehr, wenn Mitglieder zufrieden sind, und nicht, wenn sie länger bleiben.

### Einnahmequellen im Vergleich

| Quelle | Vereinbar mit den Prinzipien? | Risiko | Empfehlung |
| --- | --- | --- | --- |
| Mitgliedschaft Zuschauer | Ja. Umsatz hängt an Zufriedenheit, nicht an Nutzungszeit | Zahlungsbereitschaft für neue Plattform ungewiss | Kern des Modells |
| Freemium (Basis gratis, Mitglieder mit Sammlungen, Channels erstellen, höherer Qualität, offline) | Ja, solange Gratis-Nutzer dieselben Inhalte sehen | Abgrenzung muss fair wirken | Für Wachstum nötig |
| Creator-Premium | Nur für Kapazität (Speicher, Uploads), nie für Werkzeuge oder Sichtbarkeit | Widerspricht sonst «gleiche Werkzeuge» | Später, falls überhaupt (F9) |
| Nicht personalisierte Werbung | Eingeschränkt. Erlöse steigen mit Nutzungszeit | Erzeugt den unerwünschten Anreiz | Nicht im MVP; später höchstens fixe Anzahl pro Sitzung |
| Channel-Sponsoring | Ja, wenn gekennzeichnet und ohne Reichweiteneffekt | Kuratoren werden abhängig von Sponsoren | Später, mit Regeln |
| Institutionen und Lizenzen (Schulen, Kulturhäuser, Medienhäuser betreiben Channels) | Ja | Langsame Verkaufszyklen | Wichtiger Wachstumskanal |
| Spenden und Unterstützung an Creators | Ja, wenn Beträge nicht öffentlich sind | Gering | Im MVP prüfen |

### Vergütung der Creators

Wie Geld an Creators fliesst, entscheidet über die Anreize. Drei Optionen:

1. **Nach Wiedergabezeit (wie heute üblich):** schafft genau den Anreiz zu Länge und Bindung. Nicht empfohlen.
2. **Gleicher Betrag pro aktivem Creator:** fair, aber belohnt auch Massenware und ist anfällig für Fake-Konten.
3. **Nutzerzentriert:** Der Beitrag jedes Mitglieds wird auf die Creators verteilt, deren Beiträge dieses Mitglied vollständig angesehen oder gespeichert hat, gleich gewichtet pro Creator. Empfohlen.

Die Vergütung nutzt Wiedergabedaten, aber nur für Geld, nie für Verteilung. Das muss offen kommuniziert werden. Ob Creators ab Start vergütet werden, ist offen (F10).

### Governance

Die Prinzipien sind nur so stark wie die Struktur, die sie schützt. Investoren verlangen früher oder später Wachstum über Engagement. Zu prüfen: Rechtsform als Genossenschaft, Stiftung oder Gesellschaft mit festgeschriebenem Zweck, und die Grundprinzipien als nur mit Zustimmung der Mitglieder änderbare Charta (F12).

### Ausgangslage: Wer verdient heute?

Die Zielgruppe von Social TV verdient auf YouTube und Instagram praktisch nichts, und sie wird dort kaum gesehen. Das verändert die Monetarisierungsfrage: Social TV muss Creators zum Start nicht bezahlen, um besser zu sein als die Alternative.

- **Die Schwelle zu Werbeeinnahmen ist hoch.** YouTube verlangt 1000 Abonnenten und 4000 Stunden Wiedergabezeit in zwölf Monaten ([YouTube-Hilfe](https://support.google.com/youtube/answer/72851)). Ab 1. Februar 2027 verdoppelt sich die Stundenzahl auf 8000 ([9to5Google](https://9to5google.com/?p=725423)). Für jemanden, der zwei Dokumentationen pro Jahr macht, ist das kaum erreichbar.
- **Gutes Einkommen haben nur wenige.** Nach Goldman Sachs verdienen nur etwa 4 % der Creators weltweit mehr als 100 000 USD pro Jahr ([Goldman Sachs](https://goldmansachs.com/insights/articles/the-creator-economy-could-approach-half-a-trillion-dollars-by-2027)).
- **Auch Zuschauer fehlen.** 70 % der langen YouTube-Videos hatten in der ersten Woche weniger als 1000 Aufrufe (Abschnitt 13).

### Was «Zuschauer» für die Zielgruppe wert sind

Dokumentar- und Kurzfilmschaffende leben selten von Werbeeinnahmen, sondern von Fördergeldern, Aufträgen, Festivalpreisen und Lehrtätigkeit. Für sie ist Sichtbarkeit die Währung, die zum nächsten Projekt führt. Die Branche nutzt Vimeos Staff Picks seit Jahren, um neue Talente zu entdecken ([Hollywood Reporter](https://www.hollywoodreporter.com/news/how-vimeo-s-staff-picks-689632)). Social TV kann diese Rolle für die Schweiz übernehmen, wenn Festivals, Schulen und Förderstellen mitschauen. Zu prüfen: ob Social TV als Plattform von Förderstellen anerkannt werden kann.

### Ehrliche Grenze

«Wir geben euch Sichtbarkeit statt Geld» ist auch das Argument, mit dem grosse Plattformen Creators seit Jahren abspeisen. Social TV darf es nur so verwenden:

- Die Sichtbarkeit ist garantiert und messbar, nicht versprochen.
- Creators sind Miteigentümer der Genossenschaft. Was die Plattform an Wert aufbaut, gehört ihnen mit.
- Die Vergütung ist von Anfang an als feste Phase geplant, mit einer öffentlichen Schwelle (z. B. ab einer bestimmten Mitgliederzahl).

### Phasenmodell der Monetarisierung

| Phase | Creators erhalten | Plattform finanziert sich über |
| --- | --- | --- |
| 1 Start | Garantierte Sendezeit, KI-Werkstatt, Einladungskit, Genossenschaftsanteil | Crowdfunding, Stiftungen und Kulturförderung, Institutions-Channels |
| 2 Aufbau | Dazu Unterstützung durch Zuschauer (Spenden, Premieren mit Eintritt) | Mitgliedschaften |
| 3 Tragfähig | Dazu nutzerzentrierte Vergütung aus dem Mitgliedertopf | Mitgliedschaften, Sponsoring von Channels |

Die Schwellen zwischen den Phasen müssen mit echten Kosten- und Mitgliederzahlen festgelegt werden.

### Betriebskosten ohne eigenes Hosting

Ohne eigenes Hosting ist die Technik günstig. Der grosse Kostenblock sind die Menschen, die die Plattform bauen und betreiben: Personal macht über 90 % der Kosten aus.

| Szenario | Mitglieder | Creators | Technik pro Monat | Technik pro Jahr | Personal pro Jahr | Total pro Jahr | Zahlende Mitglieder für Kostendeckung |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pilot | 2000 | 200 | CHF 700 | CHF 8400 | CHF 300 000 (2,5 Stellen) | CHF 338 000 | rund 4600 |
| Aufbau | 10 000 | 800 | CHF 1900 | CHF 22 000 | CHF 480 000 (4 Stellen) | CHF 532 000 | rund 7200 |
| Tragfähig | 30 000 | 2000 | CHF 4700 | CHF 56 000 | CHF 720 000 (6 Stellen) | CHF 806 000 | rund 10 900 |

**Annahmen** (Schätzungen, mit echten Offerten zu ersetzen):

- Teaser-Auslieferung: 12 Besuche pro Mitglied und Monat, 24 Teaser pro Ausgabe, die Hälfte wird abgespielt, 3 MB pro Teaser. Das sind im Szenario «Tragfähig» 13 TB pro Monat. Bei 0.01 USD pro GB in Europa ([bunny.net](https://bunny.net/pricing/cdn/)) kostet das rund CHF 100 pro Monat.
- Untertitel aus der KI-Werkstatt: 20 Minuten pro Werk zu 0.0045 USD pro Minute ([OpenAI](https://developers.openai.com/api/docs/models/gpt-transcribe)). Selbst bei 600 Werken pro Monat unter CHF 50.
- Server, Datenbank, Backups, Teaser-Verarbeitung und Überwachung: CHF 650 bis 4150 pro Monat je nach Grösse.
- Personal: CHF 120 000 pro Stelle inklusive Sozialabgaben. Das Durchschnittsgehalt von Softwareentwicklern in der Schweiz liegt bei rund CHF 107 000 ([Indeed](https://ch.indeed.com/career/software-engineer/salaries)).
- Weitere Fixkosten: CHF 30 000 pro Jahr für Recht, Buchhaltung, Versicherung, Werkzeuge.
- Mitgliedschaft CHF 7 pro Monat inklusive 8,1 % Mehrwertsteuer, 5 % Zahlungsgebühren.
- Nicht enthalten: der einmalige Aufbau des MVP (Abschnitt 10: 5 bis 7 Personen über rund 6 Monate, also gut CHF 300 000 bis 400 000).

**Was die Zahlen zeigen:**

- Im Pilot fehlen rund CHF 190 000 pro Jahr. Diese Lücke müssen Crowdfunding, Stiftungen und Kulturförderung schliessen (Phase 1).
- Ab rund 7000 zahlenden Mitgliedern trägt sich ein Team von vier Personen.
- Bei 30 000 Mitgliedern bleiben nach allen Kosten rund CHF 1,4 Mio. pro Jahr. Das reicht für die Creator-Vergütung aus Phase 3, verteilt auf 2000 Creators im Schnitt rund CHF 700 pro Jahr. Das ist nicht viel, aber mehr, als die meisten heute auf YouTube verdienen.
- Weil kaum Technikkosten pro Nutzer anfallen, wächst die Marge mit jedem Mitglied. Das ist der grosse Vorteil des Zugangslayers.

### Woher die Personalkosten kommen

Die Personalkosten ergeben sich aus vier Aufgabenbereichen. Die Stellenzahl pro Bereich ist aus dem geschätzten Arbeitsaufwand abgeleitet, die Kosten aus Schweizer Marktlöhnen plus rund 15 % Arbeitgeberbeiträge (AHV/IV/EO 5,3 %, ALV 1,1 %, Familienzulagen, Pensionskasse, Unfallversicherung; [WEKA](https://www.weka.ch/themen/personal/sozialversicherungen/sozialversicherungsbeitraege/)).

| Bereich | Aufgaben | Pilot | Aufbau | Tragfähig | Kosten pro Stelle |
| --- | --- | --- | --- | --- | --- |
| Entwicklung und Betrieb | Fehler beheben, Sicherheitsupdates, Quellen-Adapter pflegen (Vimeo-Schnittstellen können sich ändern), Verteil-Engine und Protokoll, später Apps | 1,0 | 2,0 | 3,0 | rund CHF 123 000 (Lohn rund CHF 107 000, [Indeed](https://ch.indeed.com/career/software-engineer/salaries)) |
| Community und Partnerschaften | Creators gewinnen und begleiten, Festivals, Schulen, Förderstellen, Einladungskit, Programmbericht | 0,8 | 1,0 | 1,5 | rund CHF 97 000 (Lohn rund CHF 84 500, [Lohncheck](https://lohncheck.ch/en/lohn/marketing/community+manager)) |
| Moderation und Support | Neue Werke kurz prüfen, erste Werke neuer Creators vollständig prüfen, Meldungen bearbeiten, Creators verifizieren, Anfragen beantworten | 0,3 | 0,6 | 1,0 | rund CHF 97 000 |
| Leitung, Finanzen, Genossenschaft | Fundraising, Buchhaltung, Mitgliederverwaltung, Abstimmungen, Recht mit externer Hilfe | 0,4 | 0,5 | 0,5 | rund CHF 130 000 |
| **Total** |  | **2,5 Stellen, rund CHF 280 000** | **4,1 Stellen** | **6 Stellen** |  |

**Herleitung Moderation im Pilot:** 60 neue Werke pro Monat zu je 5 Minuten Sichtprüfung sind 5 Stunden. Dazu kommen 20 neue Creators zu je 10 Minuten Verifizierung, Meldungen und Support-Anfragen. Zusammen rund 40 bis 50 Stunden pro Monat, also etwa 0,3 Stellen. Die strengere Erstprüfung (Abschnitt 5) kommt dazu: Gerechnet ohne Freiwillige: Bei rund 20 neuen Creators pro Monat sehen zwei Personen aus der Moderation das erste Werk ganz an und schreiben bei Bedarf eine Begründung. Das sind etwa 10 bis 15 Stunden mehr, zusammen rund 50 bis 65 Stunden pro Monat oder eher 0,35 bis 0,4 Stellen. Die Tabelle rechnet noch mit 0,3 Stellen. Mit der Freiwilligen-Prüfung (F19) sieht die Moderation nur noch die uneinigen und abgelehnten Fälle ganz an; dafür kommen die Einführung der Freiwilligen und die Ziehung der Prüfenden dazu. Wie viel das spart, zeigt erst der Betrieb.

### Was strukturell wegfällt

Social TV braucht mehrere Teams nicht, die andere Plattformen teuer machen:

- **Kein Algorithmus-Team.** Die faire Ziehung braucht kein Machine Learning, keine Datenwissenschaft, keine Experimente zur Bindung.
- **Keine Redaktion.** Die Plattform kuratiert nicht selbst; das tun Channels aus der Gemeinschaft.
- **Kein Werbeverkauf.** Ohne Werbung braucht es kein Sales-Team und keine Werbetechnik.

### Wo sich sparen lässt

- **Gründer-Einsatz gegen Genossenschaftsanteile:** Im Pilot arbeiten Gründer teilweise ohne vollen Lohn und erhalten dafür Anteile.
- **Freelancer statt Festanstellung** für Spitzen in der Entwicklung, z. B. App-Veröffentlichung.
- **Hochschulpartnerschaften** für einzelne Funktionen oder Design, nicht aber für den laufenden Betrieb.
- **Open Source:** PeerTube und bestehende Bausteine sparen Entwicklung.
- **Gemeinschaft:** Meldungen aus der Community, die Charta und zufällig gezogene Freiwillige bei der Erstprüfung (F19) senken den Moderationsaufwand. Die rechtliche Verantwortung bleibt aber bei der Plattform; Moderation kann nicht ganz an Freiwillige gehen.

### Garage-Modus: Start ohne Kapital (entschieden)

Social TV startet wie die Firmen, die in einer Garage begonnen haben: ohne Kapital, mit einer radikalen Idee. Das Team arbeitet zum Start ohne Lohn, Claude übernimmt die Entwicklung, der Initiant die Maintainer-Rolle. Damit fallen die Personalkosten im Pilot weg, und die Plattform trägt sich fast vom ersten Tag an.

**Kosten im Garage-Modus:** Technik rund CHF 700 pro Monat (siehe oben), dazu rund CHF 3000 pro Jahr für Domain, Buchhaltung, Versicherung und Vereinsgebühren. Zusammen rund CHF 11 400 pro Jahr. Bei CHF 7 pro Monat und 5 % Zahlungsgebühren decken **rund 150 zahlende Mitglieder** die Kosten. Unter CHF 100 000 Umsatz fällt keine Mehrwertsteuer an.

**Was Claude als Entwickler übernimmt:**

- Architektur, sämtlicher Code, Tests und technische Dokumentation
- Verteil-Engine, Teaser-Pipeline, Quellen-Adapter, Web-App, Studio
- Skripte für Einrichtung und Deployment, Anleitungen für den Betrieb
- Fehlersuche und Weiterentwicklung, wenn ein Mensch Fehlermeldungen und Wünsche einbringt

**Was Menschen übernehmen müssen:**

- **Maintainer (5 bis 10 Stunden pro Woche):** besitzt Code-Repository, Server-Zugänge und Schlüssel, gibt neue Versionen frei, reagiert bei Ausfällen und Sicherheitslücken. Claude arbeitet nicht dauerhaft im Hintergrund und erinnert sich nicht von selbst an frühere Gespräche. Das Gedächtnis des Projekts sind Repository und Dokumentation.
- **Moderation (2 bis 3 Personen, je wenige Stunden pro Woche):** Entscheide über Sperrungen trifft ein Mensch, die rechtliche Verantwortung liegt beim Träger. Die strengere Erstprüfung der ersten Werke braucht zusätzlich bis zu 10 bis 15 Stunden pro Monat, weniger, soweit zufällig gezogene Freiwillige die erste Stufe übernehmen (F19).
- **Community und Partnerschaften:** Creators, Festivals, Schulen gewinnen.
- **Leitung und Finanzen:** Trägerschaft, Konto, Abrechnung, Crowdfunding.

**Rechtsform für den Start:** Ein Verein ist schnell gegründet. Die Genossenschaft folgt, sobald genug Mitglieder dabei sind: Sie braucht mindestens sieben Gründungsmitglieder, eine öffentliche Beurkundung und eine Verwaltung aus mindestens drei Personen ([KMU-Portal des Bundes](https://www.kmu.admin.ch/de/genossenschaft-fuer-wen-eignet-sich-die-rechtsform)).

**Reduzierter Garage-MVP:** responsive Web-App; Anmeldung; Studio mit Quellen-Verknüpfung und Teaser-Markierung; Teaser-Pipeline; faire Tagesausgabe mit öffentlichem Ziehungsprotokoll; Watch mit eingebettetem Player; einfache Channels und Bibliothek; Moderations-Warteschlange. Zunächst ohne native Apps, ohne volle KI-Werkstatt und ohne Zahlungen in der App (Beta gratis, Startkapital über Crowdfunding).

**Risiken:** Freiwilligenprojekte scheitern selten an der Technik, sondern an Müdigkeit und daran, dass alles an einer Person hängt. Jede Rolle sollte deshalb zwei Personen kennen, und die Dokumentation muss so gut sein, dass ein neuer Maintainer übernehmen kann.

## 9. UX-Konzept und erste Wireframes

Social TV fühlt sich an wie ein Programmheft, nicht wie ein Feed: ein ruhiges Raster, klare Endpunkte und jede Wiedergabe als bewusste Entscheidung.

### Gestaltungsprinzipien

- **Raster statt Feed.** Discover zeigt ein Raster von Teasern, kein endloses vertikales Scrollen.
- **Natürliche Endpunkte.** Discover kann als endliche «Ausgabe» angelegt werden (z. B. 24 Teaser pro Tag, danach «Das war die heutige Ausgabe»). Entschieden (F8).
- **Nach dem Video ist Ruhe.** Am Ende eines Beitrags erscheinen nur: Merken, In Sammlung, Zurück. Kein Countdown, kein nächstes Video.
- **Keine Zahlen für Zuschauer.** Keine Views, Likes, Follower, keine «Trending»-Flächen.
- **Benachrichtigungen aus.** Standardmässig keine Push-Nachrichten. Nutzer können sie für einzelne Channels aktivieren.
- **Ruhige Gestaltung.** Viel Weissraum, zurückhaltende Farben, Typografie als Träger der Identität. Keine Badges, Konfetti oder Streaks.

### Zentrale Abläufe

1. **Entdecken:** Discover öffnen → Teaser im Raster ansehen → Karte antippen → Watch.
2. **Wiederfinden:** Watch → Merken oder In Sammlung → später in der Bibliothek.
3. **Ausblenden:** «Diesen Creator mir nicht mehr zeigen» → der Creator verschwindet aus der eigenen Tagesausgabe → aufheben in der Bibliothek. Der Befehl steht beim Namen des Creators neben Folgen; bei gemerkten Werken oder Folgen fragt die App nach.
4. **Vertiefen:** Watch → Creator-Name → Profil mit Archiv; oder Watch → «Enthalten in» → Channel.
5. **Kuratieren:** Watch → «Zu Channel hinzufügen» → eigenen Channel wählen.
6. **Veröffentlichen:** Studio → Charta (nur beim ersten Werk) → Upload → KI-Werkstatt (optional) → Teaser-Schwerpunkte setzen → Kategorien → Einreichen → Prüfung (beim ersten Werk Erstprüfung) → Pool-Status im Dashboard.

### Wireframes

Drei Schlüsselbildschirme auf dem Smartphone: Discover, Watch und die Teaser-Markierung im Studio.

&#91;embedded content: Wireframes · Discover, Watch, Studio\]

Discover zeigt keine Zahlen, nur Teaser mit sachlicher Karte. Watch endet ohne Folgevideo. Im Studio setzt der Creator nur Schwerpunkte; Ausschnitt und Aussehen des Teasers legt die Plattform fest.

## 10. Technische Architektur und MVP

Das wichtigste Architekturprinzip ist eine Einbahnstrasse: Nutzungsdaten fliessen in die Statistik, aber es gibt keinen technischen Weg von der Statistik zur Verteil-Engine. Die Prinzipien werden so durch die Architektur erzwungen, nicht nur durch Richtlinien.

&#91;embedded content: Architektur · Trennung von Statistik und Verteilung\]

Die Verteil-Engine liest nur Metadaten aus dem Katalog und ihre eigenen Ausspielungszähler. Nutzungsereignisse landen ausschliesslich in der getrennten Statistik.

### Bausteine

| Baustein | Aufgabe | Technologie-Vorschlag für den MVP |
| --- | --- | --- |
| Apps | Web, iOS, Android | Web-App zuerst (responsive), dann native Apps oder React Native |
| API | Einheitlicher Zugang für alle Clients | REST oder GraphQL, ein Backend-Monolith mit klaren Modulen |
| Identität | Konten, Rollen, Creator-Verifizierung | Managed Auth-Dienst plus Verifizierungsanbieter |
| Medien-Pipeline | Upload, Transkodierung, Teaser-Schnitt, Untertitel, Fingerprint | Managed Video-Dienst; Teaser-Schnitt mit ffmpeg; Spracherkennung für Untertitel |
| Katalog | Beiträge, Creators, Channels, Kategorien, Sammlungen | PostgreSQL |
| Verteil-Engine | Pools, Ziehungen, Mindestausspielung | Eigener Dienst mit eigener Datenbank; liest nur Katalog-Metadaten und eigene Ausspielungszähler |
| Audit-Protokoll | Unveränderbares Log aller Ziehungen, Commit-Reveal-Zufall | Append-only-Speicher, täglicher Hash veröffentlicht |
| Suche | Textsuche ohne Relevanz-Ranking | PostgreSQL-Volltext im MVP |
| Statistik | Ereignisse für das Creator-Dashboard und die Vergütung | Event-Stream in getrennte Analyse-Datenbank, ohne Zugriff der Engine |
| Moderation | Erstprüfung mit Checkliste, Meldungen, Sicherheitsprüfung, Massnahmenprotokoll | Internes Werkzeug plus Erkennung für illegale Inhalte |
| Abrechnung | Mitgliedschaften, Creator-Auszahlungen | Zahlungsdienstleister |

Datenhaltung in der Schweiz oder EU ist für Vertrauen und das revidierte Datenschutzgesetz (revDSG) sinnvoll. Hosting-Region ist noch zu entscheiden.

### Quellen und Hosting-Vorsorge (entschieden)

Social TV hängt von keiner einzelnen Quelle ab. Drei Regeln gelten ab dem MVP:

1. **Vimeo und PeerTube sind gleichwertig.** Jede Quelle wird über einen eigenen Adapter angebunden: Einbettung, Konto-Verknüpfung als Besitznachweis, regelmässige Prüfung, ob das Werk noch erreichbar ist. Eine neue Quelle braucht nur einen neuen Adapter.
2. **Quellenwechsel mit einem Klick.** Jedes Werk hat bei Social TV eine eigene, von der Quelle unabhängige Kennung. Teaser, Channels, Sammlungen und Sendezeit hängen an dieser Kennung. Wechselt der Creator von Vimeo zu PeerTube, verknüpft er nur das neue Ziel; alles andere bleibt. Fällt eine Quelle aus, wird der Creator benachrichtigt.
3. **Eigenes Hosting ist vorbereitet.** Social TV betreibt ab dem MVP eine eigene PeerTube-Instanz mit Standort Schweiz. Sie dient als Notfallweg und für Creators ohne eigenes Konto. Bei Bedarf wird sie zur Hauptquelle ausgebaut, ohne dass sich für Zuschauer etwas ändert.

Die Kosten der eigenen Instanz sind im kleinen Massstab gering. Annahme: 20 Minuten Film entsprechen bei 3 Mbit/s rund 450 MB. 10 000 vollständige Wiedergaben pro Monat ergeben 4,5 TB Datenverkehr, bei 0.01 USD pro GB rund CHF 36 im Monat. Speicher für 100 Werke zu je 2 GB kostet rund CHF 2 im Monat. Teuer wird eigenes Hosting erst bei grosser Reichweite.

### MVP-Umfang

Ziel des MVP ist ein Beweis für eine Frage: Kommen Zuschauer wieder, wenn die Plattform sie nicht festhält? Dafür genügt eine Nische mit wenigen hundert Creators.

| Bereich | Im MVP | Später |
| --- | --- | --- |
| Discover | Faire Ziehung mit 4 Pools, Sprach- und Kategoriefilter | Endliche Tagesausgabe, falls nicht im MVP entschieden |
| Watch | Player, Merken, Teilen per Link | Offline, höhere Qualitätsstufen |
| Explore | Kategorien, Creator-Profile, einfache Suche, Sammlungen | Erweiterte Suche, öffentliche Sammlungen |
| Channels | Erstellen, kuratieren, Co-Kuratoren, Archiv | Ausgaben, Programmplanung, visuelle Identität |
| Studio | Upload, Teaser-Markierung, automatische Untertitel, Dashboard | Volle KI-Werkstatt (Schnitt, Audio, Texte) |
| Transparenz | Veröffentlichter Algorithmus, Ziehungsprotokoll | Externer Audit, monatlicher Fairness-Bericht |
| Geschäft | Mitgliedschaft (oder geschlossene Beta gratis) | Creator-Vergütung, Institutions-Channels, Sponsoring |
| Plattformen | Responsive Web-App | iOS und Android |

Grob geschätzt braucht der MVP ein Kernteam von 5 bis 7 Personen (Produkt, Design, 3 bis 4 Entwicklung, Moderation/Community) und rund 6 Monate. Das ist eine Erfahrungsschätzung und hängt stark von den offenen Entscheidungen ab.

## 11. Startnische: wer am meisten profitiert

Empfehlung: Social TV startet in der Deutschschweiz mit **dokumentarischem Erzählen**: Amateur- und Independent-Dokumentationen, Kurzfilm und Filmschulen, ergänzt durch Handwerk. Diese Gruppen leiden am stärksten unter der Klick-Logik, passen am besten zum Teaser-Prinzip und sind über Festivals und Schulen gezielt erreichbar.

### Bewertungskriterien

- **Schaden durch die Aufmerksamkeitsökonomie:** Wie stark verlieren gute Inhalte dieser Gruppe gegen reisserische?
- **Passung zum Konzept:** Video, langlebige Inhalte, ein aussagekräftiger 8-Sekunden-Ausschnitt.
- **Erreichbarkeit:** Gibt es Festivals, Schulen, Verbände, über die sich die ersten Creators gewinnen lassen?
- **Zahlungsbereitschaft:** Zahlt das Publikum für werbefreie, kuratierte Inhalte?
- **Upload-Rhythmus:** Wenige, aufwendige Beiträge sind gut für die Fairness-Rechnung; Massenproduktion belastet sie.

### Einschätzung der Gruppen

| Gruppe | Schaden durch Klick-Logik | Passung | Erreichbarkeit (CH) | Zahlungsbereitschaft | Gesamt |
| --- | --- | --- | --- | --- | --- |
| Amateur- und Independent-Doku | Hoch | Hoch | Mittel | Mittel bis hoch | Sehr gut |
| Kurzfilm und Filmschulen | Hoch | Hoch | Hoch | Mittel | Sehr gut |
| Handwerk und Making | Mittel bis hoch | Hoch | Mittel | Mittel | Gut |
| Wissensvermittlung, Erklärvideos | Hoch | Mittel | Mittel | Hoch | Gut, eher zweite Welle |
| Lokale Reportagen, Bürgerjournalismus | Hoch | Mittel | Gering | Gering | Später, hoher Moderationsaufwand |
| Musik, Tanz, Performance | Mittel | Mittel | Mittel | Mittel | Später |
| Humor, Lifestyle, Reisen | Gering, profitiert eher von Viralität | Gering | Hoch | Gering | Nicht für den Start |

Die Bewertung ist eine begründete Einschätzung, keine Messung. Sie sollte mit Interviews geprüft werden (siehe unten).

### Warum dokumentarisches Erzählen

- **Die Klick-Logik schadet hier am meisten.** Dokumentationen bauen langsam auf. Plattformen belohnen aber die ersten Sekunden, Gesichter und Überschriften-Thumbnails. Eine Studie mit bildungsorientierten YouTubern zeigt, dass Clickbait-Druck mit ihrem Auftrag kollidiert ([Studie, Universität Chicago](https://knowledge.uchicago.edu/records/pmmb1-14214/files/Playing-Googles-Game.pdf)). 2026 trafen YouTubes Massnahmen gegen KI-Massenware auch menschliche Erklärkanäle ohne Gesicht im Bild ([The Next Web](https://thenextweb.com/news/youtube-ai-slop-crackdown-faceless-creators-collateral-damage)).
- **Der Inhalt veraltet nicht.** Eine gute Dokumentation ist nach zwei Jahren noch sehenswert. Das passt zum Archiv-Pool und zu Stufe 3 Explore.
- **Die KI-Werkstatt hilft am meisten.** Amateure haben selten Budget für Untertitel, Tonmischung oder Schnitt. Gleiche Werkzeuge für alle sind hier ein echtes Argument.
- **Menschliche Kuratierung funktioniert nachweislich.** Bei Vimeo sind handverlesene Staff Picks seit 2008 der wichtigste Entdeckungsweg für Kurzfilme ([Vimeo](https://vimeo.com/blog/post/how-to-get-a-vimeo-staff-pick)). Das ist das Vorbild für Channels.
- **Zahlungsbereitschaft ist belegt.** Nebula, ein Abo-Dienst vorwiegend für Bildungs- und Dokumentarinhalte, kostet 5 USD pro Monat und hatte rund 650 000 Abonnenten ([Yahoo News](https://sg.news.yahoo.com/nebula-ceo-says-indie-streamer-180000618.html)).

### Warum Deutschschweiz

- **Eine Sprache** vereinfacht Moderation, Kategorien und Community-Aufbau. Die Romandie folgt als zweiter Schritt, danach DACH.
- **Dichte Szene:** Die Internationalen Kurzfilmtage Winterthur gelten als wichtigstes Kurzfilmfestival der Schweiz und zeigen jährlich rund 40 Schweizer Werke; ihr Filmschulentag präsentiert die fünf grossen Bachelor-Studiengänge ([Swiss Films](https://swissfilms.ch/en/news/winterthur-2023/6694)).
- **Das Prinzip Zufall gibt es schon:** Der Filmabig versteht sich als einziges zufallsbasiertes Kurzfilmfestival der Schweiz und steht allen Filmschaffenden offen ([FilmFreeway](https://filmfreeway.com/filmabig)). Das ist ein natürlicher Partner für faire Ausspielung.

### Startpartner (Vorschlag)

Institutionen betreiben die ersten Channels und bringen Creators und Publikum mit. Damit ist der Kaltstart lösbar, ohne Reichweite zu kaufen.

- Filmschulen: Abschlussfilme als jährliche Channel-Ausgabe
- Kurzfilmfestivals: Archiv-Channels vergangener Programme (Rechte vorausgesetzt)
- Vereine für Amateurfilm und Videogruppen
- Handwerksverbände und Berufsschulen für die Kategorie Handwerk

### Risiken dieser Nische

- **Kleines Publikum:** Dokumentar- und Kurzfilm sind Nischen. Die Plattform muss mit wenigen tausend zahlenden Mitgliedern tragfähig starten können oder bis dahin finanziert sein.
- **Rechte:** Festival- und Schulfilme haben oft Musik- und Verwertungsrechte, die Online-Veröffentlichung ausschliessen.
- **Eindruck einer Kunstplattform:** Ohne Handwerk und Alltagsthemen wirkt das Angebot elitär. Darum Handwerk von Anfang an dazunehmen.

### Nächste Schritte zur Prüfung

- [ ] 15 bis 20 Interviews mit Creators aus den drei Startgruppen: Wo schadet ihnen die heutige Plattformlogik konkret?
- [ ] Gespräche mit 3 bis 5 möglichen Startpartnern (Filmschule, Festival, Verband)
- [ ] Kleine Umfrage zur Zahlungsbereitschaft bei Festivalpublikum
- [ ] Rechtefrage für Festival- und Schulfilme klären

## 12. Eigene Plattform oder Zugangslayer

Empfehlung: Social TV startet als **Zugangslayer mit eigenem Teaser**. Discover, Teaser, Channels und Bibliothek gehören der Plattform. Die vollständigen Werke bleiben dort, wo die Creators sie schon haben. Eigenes Hosting kommt später als Option dazu. Entschieden: Im MVP sind nur Vimeo und PeerTube als Quellen zugelassen, YouTube nicht.

### Drei Modelle im Vergleich

| Kriterium | A Eigenes Hosting | B Reiner Zugangslayer | C Hybrid: Teaser bei uns, Werk an der Quelle |
| --- | --- | --- | --- |
| Vorbild | Nebula, Vimeo | Pinterest | Netflix-Prinzip: eigenes Schaufenster, fremde Werke |
| Kosten zum Start | Hoch: Speicher, Transkodierung, Auslieferung | Sehr gering | Gering: nur 8-Sekunden-Teaser |
| Kaltstart | Schwer: Creators müssen neu hochladen | Leicht: bestehende Werke sofort verfügbar | Leicht |
| Standardisierte Teaser | Ja | Nein, nur Vorschaubild der Quelle | Ja, wenn der Creator die Originaldatei einmal bereitstellt |
| Werbung und Folgevideos beim Ansehen | Ausgeschlossen | Abhängig von der Quelle | Abhängig von der Quelle |
| Statistik | Vollständig | Kaum | Starts und Abschlüsse, soweit der Player sie meldet |
| Abhängigkeit von Dritten | Gering | Hoch | Mittel |
| Einnahmen der Creators | Nur über Social TV | Über die Quelle | Über die Quelle und Social TV |

### Was die Quellen erlauben

- **YouTube passt schlecht zu den Prinzipien.** Die Entwicklerrichtlinien verbieten, Vorschläge nach dem Video auszublenden oder Werbung zu unterdrücken ([YouTube Developer Policies](https://developers.google.com/youtube/terms/developer-policies-guide)). Eingebettete Videos können also Werbung zeigen ([YouTube-Hilfe](https://support.google.com/youtube/answer/132596)). Ausserdem verlangt YouTube von Drittdiensten einen eigenen Mehrwert und kann die Bedingungen jederzeit ändern. Paradox: Jede Wiedergabe über Social TV stärkt die Kennzahlen genau der Plattform, gegen die sich das Konzept richtet.
- **Vimeo passt gut.** Der Player ist auf allen Tarifen werbefrei. Der Endbildschirm lässt sich auf «leer» stellen; standardmässig zeigt er aber weitere Videos des Creators ([Vimeo-Hilfe](https://help.vimeo.com/hc/en-us/articles/15796912749713-FAQ-End-screens)). Ein leerer Endbildschirm könnte Aufnahmebedingung werden.
- **PeerTube passt am besten zur Philosophie.** Die Software ist quelloffen und föderiert über ActivityPub ([PeerTube-Dokumentation](https://docs.joinpeertube.org/api/activitypub)). Social TV könnte selbst Teil dieses Netzes werden und später eigenes Hosting darauf aufbauen. Nachteil: kleines Publikum, technisch uneinheitliche Server.

### Der Teaser ist der Knackpunkt

Aus einem fremden Player lässt sich kein Teaser schneiden, ohne dessen Bedingungen zu verletzen. Lösung: Der Creator lädt die Originaldatei einmal hoch. Die Plattform erzeugt daraus Teaser und Fingerabdruck und löscht die Datei danach. Den Besitz am verlinkten Werk weist der Creator über eine Konto-Verknüpfung mit der Quelle nach.

### Zwei Ebenen: Discover für Mitglieder, Channels wie Pinterest

- **Discover und faire Ziehung:** nur Werke verifizierter Creators, die mitmachen, mit Standard-Teaser.
- **Channels:** Kuratoren dürfen zusätzlich jedes öffentlich einbettbare Werk aufnehmen, mit Quelle und Urheber. Diese Werke erscheinen ohne Teaser, auf einer neutralen Karte, und nie im Discover. Creators können die Aufnahme ablehnen. So ist der Katalog vom ersten Tag an gross. Die Rechtslage in der Schweiz ist zu prüfen.

### Folgen für das übrige Konzept

- **Kosten (Abschnitt 2):** sinken stark, weil die Auslieferung im MVP entfällt.
- **Watch (Abschnitt 9):** zeigt die Quelle sichtbar an, z. B. «Wiedergabe über Vimeo».
- **Architektur (Abschnitt 10):** Die Medien-Pipeline erzeugt nur noch Teaser. Neu kommt ein Baustein für Quellen-Anbindung und Konto-Verknüpfung dazu.
- **Geschäftsmodell (Abschnitt 8):** Die Mitgliedschaft muss ohne exklusive Werke überzeugen, also durch Kuratierung, Ruhe und Ausgaben. Bei Nebula gilt das knappe Exklusivangebot als Schwäche ([Wikipedia](<https://en.wikipedia.org/wiki/Nebula_(streaming_service)>)).
- **Vergütung:** Ohne volle Statistik ist die nutzerzentrierte Verteilung schwerer. Sie rückt in eine spätere Phase.

### Slow Social Media oder True Social Media?

Beide Begriffe beschreiben Verschiedenes. «Slow» beschreibt das Erlebnis: Tempo, Endlichkeit, Ruhe. Das ist leicht verständlich, klingt aber nach Verzicht. «True» behauptet, die anderen seien unecht. Das ist eine starke Haltung, aber angreifbar, und sie verpflichtet zu Echtheit bei Identität und Moderation. Als Zugangslayer ist Social TV streng genommen eher ein Programmführer als ein soziales Netzwerk. Die Positionierung ist offen (F16).

## 13. Der USP für Creators: garantierte Sendezeit

Das Versprechen an Creators lautet: **«Jeder Creator bekommt Sendezeit. Garantiert.»** Social TV verspricht nicht mehr Reichweite als andere Plattformen, sondern planbare, gleich verteilte und öffentlich prüfbare Reichweite. Genau das kann keine algorithmische Plattform bieten, ohne ihr Geschäftsmodell aufzugeben.

### Das Problem, das der USP löst

- **Unberechenbarkeit ist der grösste Schmerz.** Algorithmus-Änderungen und Schwankungen sind die meistgenannte Hürde für Creators ([CreatorIQ, 2025](https://www.emarketer.com/content/creators--biggest-threat-business-growth-isn-t-burnout)).
- **Posting-Zwang:** 75 % der Creators sagen, Plattformen bestraften, wer nicht ständig veröffentlicht ([Patreon State of Create 2025](https://www.netinfluencer.com/?p=33329)). Für Dokumentarfilmer, die ein Werk pro Jahr machen, ist das ein Ausschlusskriterium.
- **Die meisten Werke gehen unter.** Bei 38 Mio. YouTube-Videos aus dem Sommer 2026 hatten 37,7 % weniger als 100 Aufrufe in der ersten Woche. Die untere Hälfte erhielt zusammen 0,5 % aller Aufrufe, das oberste Prozent 54 % ([vidIQ, September 2026](https://vidiq.com/research/youtube-first-week-views/)).

### Die drei Säulen des Versprechens

1. **Garantierte Sendezeit.** Jeder aktive Creator erhält denselben Anteil an den Discover-Plätzen, egal wie bekannt er ist. Er sieht jeden Monat, wie viele Menschen seine Teaser gesehen haben, und kann die Ziehung im Protokoll nachprüfen. Das präzisiert die Mindestausspielung aus Abschnitt 3: Die Garantie gilt pro Creator, nicht pro Beitrag.
2. **Kein Posting-Zwang.** Weil pro Creator gezogen wird, hat ein Film pro Jahr dieselbe Chance wie tägliche Uploads. Wer weniger veröffentlicht, wird nicht bestraft. Er verteilt seine Sendezeit einfach auf weniger Werke.
3. **Das Werk zählt, nicht die Verpackung.** Kein Thumbnail, kein Hook, kein Titel-Optimieren. Die Plattform macht den Teaser, der Creator wählt nur die Stelle. Und das Werk verschwindet nicht nach einer Woche: Der Archiv-Pool zeigt es auch nach Jahren.

**Dazu kommt ein Wechselargument:** Du gibst nichts auf. Dein Film bleibt auf Vimeo oder PeerTube, Social TV ist eine zusätzliche Bühne ohne Lock-in.

### Wo Social TV stärker ist als Vimeo

Vimeo ist Quelle und Konkurrent zugleich. Die Positionierung: **«Vimeo hostet deinen Film. Social TV bringt ihm Publikum.»**

| Kriterium | Vimeo | Social TV |
| --- | --- | --- |
| Was es ist | Hosting-Werkzeug, vor allem für Unternehmen | Plattform für Publikum |
| Wer zahlt | Der Creator, für Speicher und Funktionen | Der Zuschauer; für Creators kostenlos |
| Entdeckt werden | Staff Picks: eine kleine Auswahl, von einem Team gewählt | Garantierte Sendezeit für alle, öffentlich prüfbar |
| Eigentümer | Bending Spoons, Kaufpreis 1,38 Mrd. USD | Genossenschaft der Creators und Zuschauer |
| Nähe | Global, anonym | Schweizer Szene, Festivals, Filmschulen |
| Stärker als Social TV | Hosting, Player, weltweite Reichweite, Prestige eines Staff Pick | – |

Die Übernahme verändert Vimeo stark. Im Januar 2026 verloren über 1000 Mitarbeitende ihre Stelle, vier Monate nach dem Kauf ([Ground News](https://ground.news/article/almost-all-of-vimeo-staff-laid-off-after-acquisition-by-bending-spoons)). Bending Spoons ist dafür bekannt, nach Käufen Preise und Funktionen umzubauen ([TechCrunch](https://techcrunch.com/2025/10/31/what-is-bending-spoons-everything-to-know-about-aols-acquirer/)). Das ist eine Chance, weil viele Filmschaffende eine neue Heimat suchen. Es ist aber auch ein Risiko für den Zugangslayer: Wenn Vimeo Preise oder Schnittstellen ändert, trifft das Social TV direkt.

**Absicherung:** Entschieden und in Abschnitt 10 umgesetzt: PeerTube als gleichwertige Quelle von Anfang an, Quellenwechsel mit einem Klick, eigene PeerTube-Instanz als vorbereitetes Hosting.

### Andere USP-Kandidaten im Vergleich

| Kandidat | Löst welches Problem | Einzigartig? | Schwäche |
| --- | --- | --- | --- |
| Garantierte Sendezeit | Unberechenbarkeit, Ungleichverteilung | Ja, strukturell | Absolute Zahlen anfangs klein |
| Kein Posting-Zwang | Burnout, Frequenzdruck | Ja, folgt aus der Ziehung pro Creator | Allein zu abstrakt |
| Werke leben weiter | Erste-Woche-Logik | Teilweise | Kaum spürbar beim Start |
| Kein Marketing-Aufwand | Thumbnail- und Clickbait-Druck | Teilweise | Manche Creators wollen gestalten |
| Bühne bei Kuratoren und Festivals | Entdeckt werden von Fachleuten | Teilweise, ähnlich Vimeo Staff Picks | Hängt von Partnern ab |
| Vergütung | Einkommen | Nein | Im MVP nicht finanzierbar |

Empfehlung: «Garantierte Sendezeit» als Kernbotschaft, die zweite und dritte Säule als Begründung. Die übrigen Kandidaten stützen das Versprechen, tragen es aber nicht allein.

### Ehrliche Grenze

Garantiert sind Teaser-Ansichten, nicht Wiedergaben. Und die absolute Zahl hängt von der Zahl der Mitglieder ab: Zum Start kann sie unter dem liegen, was ein Video auf YouTube mit Glück erreicht. Der USP verspricht deshalb Fairness und Planbarkeit, nicht Grösse. Ob Creators eine planbare kleine Zahl dem «Algorithmus-Lotto» vorziehen, ist die wichtigste Frage für die Creator-Interviews aus Abschnitt 11.

### Ergänzungen ohne Reichweiten-Effekt

- **Premieren:** Ein Channel setzt eine Erstausstrahlung zu fester Zeit an, wie im Fernsehen. Zuschauer schauen gemeinsam, danach optional ein Gespräch mit dem Creator.
- **Briefe statt Kommentare:** Zuschauer können dem Creator eine private Nachricht schreiben. Keine öffentlichen Kommentarspalten, keine Zähler.

### Vom Versprechen zur Bewegung: gemeinsam mehr Sendezeit

Die Ziehung pro Creator erzeugt eine echte Interessengemeinschaft: Jedes neue Mitglied vergrössert die Sendezeit **aller** Creators, nicht nur die dessen, der es mitgebracht hat. Wer für die Plattform wirbt, setzt sich damit tatsächlich für die ganze Community ein. Auf herkömmlichen Plattformen ist es umgekehrt: Dort ist jeder andere Creator ein Konkurrent um dieselbe Aufmerksamkeit.

Die Botschaft dafür: **«Sendezeit für alle. Und jede neue Zuschauerin vergrössert sie für alle.»**

#### Wie der Gemeinschaftsgedanke im Produkt sichtbar wird

- **Gemeinsamer Programmbericht:** Monatlich sehen alle, wie viel Sendezeit die Gemeinschaft insgesamt hatte und wie gross der Anteil jedes Creators war. Keine Ranglisten, keine Vergleiche zwischen Personen.
- **Mitbestimmung:** Creators und Zuschauer stimmen über Regeln ab, etwa die Pool-Anteile, neue Kategorien oder die Charta. Änderungen laufen über einen öffentlichen Antrag mit Frist. Vorbild ist die Fotogenossenschaft Stocksy, wo Mitglieder Anträge einreichen und darüber abstimmen ([Stocksy](https://support.stocksy.com/hc/en-us/articles/201824023)).
- **Creators kuratieren Creators:** Erfahrene Creators führen Channels und nehmen Werke von Neulingen auf. Das bringt keine Discover-Reichweite, aber menschliche Aufmerksamkeit und Kontakte.
- **Gemeinsame Charta:** Wer veröffentlicht, unterschreibt vor dem ersten Upload wenige klare Grundsätze, etwa keine Köder im Teaser, Quellen nennen, respektvoll mit Protagonisten umgehen. Die Charta stiftet Identität und gibt der Moderation eine Grundlage.
- **Einladungen ohne Wettbewerb:** Jeder Creator kann Zuschauer mit einem Link zu seinem Werk einladen. Wie viele Mitglieder dadurch dazukommen, sieht nur er selbst. Es gibt keine Bestenliste und keine Belohnung für die meisten Einladungen.
- **Rituale:** eine monatliche Gemeinschaftsausgabe und ein jährlicher Abend mit Partnern, z. B. an einem Festival.

#### Rechtsform passend zum Spirit

Eine Genossenschaft mit mehreren Mitgliederklassen passt dazu am besten. Das Musik-Streaming Resonate verteilt die Stimmrechte so: Musiker 45 %, Hörer 35 %, Mitarbeitende 20 % ([Resilience](https://www.resilience.org/?p=3472099)). Für Social TV wären Creators, Zuschauer und Team die drei Klassen. Das beantwortet F12 nicht abschliessend, ist aber die naheliegende Richtung.

#### Risiken

- **Trittbrettfahrer:** Ein bekannter Creator bringt viel Publikum mit, erhält aber nicht mehr Sendezeit als andere. Er gewinnt nur private Folgende in deren Bibliothek. Ob das reicht, gehört in die Creator-Interviews.
- **Geschlossene Kreise:** Gemeinschaftsgeist kann in Cliquen kippen, die Neue abweisen. Die Ziehung schützt Discover davor, Channels nicht.
- **Spirit ersetzt kein Geld:** Resonate wird seit Jahren genossenschaftlich aufgebaut und sammelte zuletzt öffentlich Spenden, um sein Team halten zu können ([Open Collective](https://opencollective.com/resonate)). Gemeinschaft hilft beim Wachstum, deckt aber keine Betriebskosten.
- **Ermattung:** Mitbestimmung kostet Zeit. Abstimmungen auf wenige, wichtige Fragen beschränken.

## 14. Der USP für Zuschauer und gemeinsames Wachstum

Das Versprechen an Zuschauer lautet: **Social TV ist gebaut, um gut zu sein, nicht um festzuhalten.** «Kuratiert» heisst hier nicht eng ausgewählt, sondern: Nichts an der Plattform ist darauf ausgelegt, endlos Aufmerksamkeit zu erzwingen. Social TV gibt dem natürlichen Sättigungsgefühl seinen Platz zurück. Die Ausgabe endet, und man hört auf, weil man satt ist, nicht weil man sich losreissen muss.

### Der Bedarf ist da

In einer US-Umfrage vom Mai 2025 planten 41 % der Befragten und 48 % der Gen Z, weniger Zeit in sozialen Netzwerken zu verbringen ([Chief Marketer](https://chiefmarketer.com/survey-gen-z-is-trading-traditional-social-media-for-community-first-channels)). Dass sie trotzdem scrollen, widerlegt den Bedarf nicht, es bestätigt ihn:

- **Endlos-Scrollen ist zu einem guten Teil Selbstkontrollproblem.** Eine Studie im American Economic Review schätzt, dass Selbstkontrollprobleme 31 % der Social-Media-Nutzung verursachen. Wer sich selbst ein Zeitlimit setzen konnte, nutzte deutlich weniger ([Allcott, Gentzkow, Song 2022](https://www.aeaweb.org/doi/10.1257/aer.20210867)).
- **Viele sässen lieber gemeinsam nicht in der Falle.** Studierende verlangten im Schnitt 59 USD, um TikTok allein vier Wochen aufzugeben, hätten aber 28 USD bezahlt, damit es für alle abgeschaltet wird. Hauptgrund fürs Bleiben ist die Angst, etwas zu verpassen ([Bursztyn et al. 2025, BFI-Zusammenfassung](https://bfi.uchicago.edu/insight/research-summary/when-product-markets-become-collective-traps-the-case-of-social-media/)).

Daraus folgen zwei Designprinzipien: Die endliche Ausgabe wirkt wie ein eingebautes Limit, das niemand selbst setzen muss. Und Social TV ist ein gemeinsamer Ausweg aus der Falle, nicht ein einsamer Verzicht. Das passt zum Gemeinschaftsgedanken aus Abschnitt 13.

### Die drei Säulen für Zuschauer

1. **Nicht auf Fesselung gebaut.** Kein Feed, der Aufmerksamkeit erzwingt, keine Empfehlungsmaschine. Dazu Channels von Festivals, Filmschulen und Creators, wie Pinterest-Boards.
2. **Endlich.** Eine Tagesausgabe, die aufhört. Kein Autoplay, kein nächstes Video. Man ist nach 20 Minuten fertig und hat etwas Gutes gesehen. Damit ist F8 entschieden: Discover als begrenzte Ausgabe.
3. **Respektvoll.** Keine Werbung beim Ansehen (Vimeo und PeerTube), kein Verhaltensprofil, keine Zahlen.

Mögliche Claims zum Testen: «Gutes sehen. Dann aufhören.» · «Ein Abend, kein Abgrund.» · «Weniger, aber besser.»

### Der Widerspruch: kuratiert oder fair gezogen?

Discover verteilt per Zufall und ist damit gerade **nicht** kuratiert. Wer «gute, kuratierte Inhalte» verspricht und als Erstes eine Zufallsauswahl zeigt, enttäuscht. Drei Wege:

| Option | Startbildschirm | Wirkung auf Creator-USP | Wirkung auf Zuschauer-USP |
| --- | --- | --- | --- |
| A | Nur Discover (faire Ziehung) | Voll erhalten | Schwach; Qualität nur über Nische, Charta und Mindeststandards |
| B | Plattform zeigt kuratierte Picks aus Channels plus Discover | Geschwächt: Kuratierte Werke erhalten zusätzliche Reichweite, verletzt die Channel-Regel | Stark |
| C | «Dein Programm» aus Channels, denen der Nutzer selbst folgt, plus Discover als klar benannte Entdeckungs-Ecke | Erhalten: Die Plattform bevorzugt niemanden, der Nutzer wählt selbst | Stark, sobald der Nutzer Channels gewählt hat |

**Entschieden (F17): Die faire Ziehung bleibt im Zentrum, als absolutes Muss.** Der Startbildschirm ist die Discover-Tagesausgabe. Channels, auch die selbst gewählten, haben einen eigenen Bereich. Der Widerspruch löst sich über das breite Verständnis von «kuratiert»: Qualität entsteht durch Nische, Charta, Erstprüfung und technische Mindeststandards, dazu kann jede Person Creators für sich ausblenden; Ruhe entsteht durch die endliche Ausgabe.

### Gemeinsamer Werbefonds der Creators

Die Idee: Creators, die können und wollen, zahlen kleine Beträge in einen gemeinsamen Topf, um die Plattform zu bewerben. Das passt zum Gemeinschaftsgedanken aus Abschnitt 13, weil jedes neue Mitglied die Sendezeit aller vergrössert.

**Unverhandelbare Regeln:**

- Ein Beitrag kauft nichts: keine Sendezeit, kein Abzeichen, keine Erwähnung. Sonst wäre es gekaufte Reichweite durch die Hintertür.
- Freiwillig und anonym: Niemand sieht, wer wie viel gegeben hat. So entsteht kein sozialer Druck.
- Werbung zeigt die Plattform, nicht einzelne Werke. Falls Werke gezeigt werden, per Los unter allen einverstandenen Creators.
- Offene Abrechnung im monatlichen Programmbericht; über den Einsatz entscheiden die Mitglieder.

**Realitätscheck bezahlte Werbung:** Ein Branchen-Benchmark für Abo-Apps rechnet mit 1,9 % Umwandlung von Download zu zahlendem Kunden und 5.78 USD pro Installation. 100 zahlende Abonnenten kosten so rund 30 400 USD ([Airbridge](https://www.airbridge.io/en/blog/subscription-app-ua-budget)). Mit 2000 Franken kämen über Online-Anzeigen also nur eine Handvoll zahlende Mitglieder zusammen. Zudem fliesst das Geld an Meta und Google, also in die Aufmerksamkeitsökonomie, gegen die Social TV antritt.

**Empfehlung: Den Fonds dort einsetzen, wo Geld plus Gemeinschaft mehr bewirkt als Anzeigen:**

- **Startkampagne als Crowdfunding:** Zuschauer kaufen Mitgliedschaften im Voraus. Das bringt Nutzer, Geld und einen Beweis der Zahlungsbereitschaft zugleich. Der Fonds bezahlt Kampagnenvideo und Material.
- **Präsenz an Festivals und in Programmkinos:** Plakate, Flyer, ein Stand, ein Kurzfilmabend. Dort sitzt genau die Zielgruppe.
- **Material für Creators:** Vorlagen, mit denen jeder Creator sein Publikum zu Social TV einlädt. Eigene Fans zu gewinnen ist günstiger als fremde.
- **Verdopplung:** Die Plattform legt pro gespendetem Franken einen Franken dazu, solange Mittel da sind.

Wichtig: Bei einer kleinen Startgemeinschaft ergibt ein Franken pro Creator wenig. Realistischer ist ein einmaliger Startbeitrag oder wenige Franken pro Monat von denen, die können.

### Einladungskit für Creators

Der wirksamste Wachstumsweg: Jeder Creator bringt sein eigenes Publikum mit. Das Kit macht das in fünf Minuten möglich.

- **Persönlicher Link zum eigenen Werk:** Öffnet den Film direkt, auch ohne Konto (hängt an F14). Danach sieht der Gast dieselbe faire Tagesausgabe wie alle.
- **Vorlagen im Teaser-Look:** Story- und Post-Formate für Instagram, Newsletter oder Website, automatisch aus dem Standard-Teaser erzeugt.
- **QR-Code für Vorführungen:** für Abspann, Festivalvorführung, Flyer.
- **Textbaustein «Warum ich auf Social TV bin»:** erklärt in drei Sätzen Sendezeit für alle und die endliche Ausgabe.
- **Geschenkter Probemonat:** Jeder Creator kann eine begrenzte Zahl Probemonate verschenken, finanziert aus dem Werbefonds.
- **Private Rückmeldung:** Der Creator sieht, wie viele über seinen Link dazugekommen sind. Niemand sonst sieht es, es gibt keine Rangliste und keine zusätzliche Sendezeit.

## 15. Offene Entscheidungen

F1 bis F4, F8, F15, F17 und F19 sind entschieden. Die übrigen Fragen sind Produktentscheidungen und bewusst nicht vorentschieden.

| # | Frage | Optionen | Empfehlung |
| --- | --- | --- | --- |
| F1 | Ist die Fairness-Einheit der Beitrag oder der Creator? | Pro Beitrag (wie im Brief) · pro Creator | Entschieden: pro Creator |
| F2 | Welche Formate? | Nur Video · Video und Audio · auch Bild und Text; Hoch- oder Querformat | Entschieden: Video quer und hochkant |
| F3 | Darf der Nutzer Discover selbst filtern? | Keine Filter · explizite Filter (Sprache, Kategorien, Region) | Entschieden: nur explizite Filter |
| F4 | Dürfen Nutzer Creators und Channels privat folgen? | Nein · ja, ohne sichtbare Zahlen | Entschieden: ja, privat, ohne Zahlen |
| F5 | Wie ist «etabliert» definiert? | Nur Alter · Pool streichen · Archiv-Pool | Nur Alter (älter als 30 Tage) |
| F6 | Gibt es Titel auf der Teaser-Karte? | Keine Titel · sachliche Titel mit Regeln | Sachliche Titel mit Regeln |
| F7 | Laufen Teaser im Raster automatisch? | Stumm automatisch · erst auf Tippen | Offen, im Nutzertest prüfen |
| F8 | Ist Discover endlich (Tagesausgabe)? | Endlos · endliche Ausgabe | Entschieden: endliche Ausgabe |
| F9 | Gibt es kostenpflichtige Creator-Funktionen? | Nein · nur Kapazität | Nein im MVP |
| F10 | Werden Creators ab Start vergütet? | Ja · erst ab genügend Mitgliedern | Erst nach der Beta |
| F11 | Mit welcher Nische und Region starten? | Siehe Abschnitt 11 | Offen |
| F12 | Welche Rechtsform schützt die Prinzipien? | Genossenschaft · Stiftung · Gesellschaft mit festgeschriebenem Zweck | Genossenschaft mit Klassen für Creators, Zuschauer und Team naheliegend (Abschnitt 13); juristisch prüfen |
| F13 | Müssen Creators der Aufnahme in fremde Channels zustimmen? | Opt-in · Opt-out · frei | Opt-out |
| F14 | Ist die Plattform ohne Konto nutzbar? | Ja, eingeschränkt · nein | Ja, eingeschränkt |
| F18 | Gilt eine Wochengrenze pro Creator und Person? | Aus · ein, mit festem Wert (z. B. 2 Teaser pro Woche) | Offen, nach den Interviews (Simulation in Abschnitt 3) |
| F19 | Prüfen zufällig gezogene Freiwillige die ersten Werke mit? | Nur Moderation · zweistufig mit Freiwilligen | Entschieden: zweistufig. 3 zufällig gezogene Mitglieder mit unterschriebener Charta und kurzer Einführung prüfen unabhängig; Einigkeit gilt, bei Uneinigkeit oder Nein entscheidet die Moderation mit Begründung (Abschnitt 5) |
| F20 | Gibt es einen Rekurs gegen einen Entscheid der Erstprüfung? | Kein Rekurs, nur Überarbeitung · Rekurs an ein Gremium der Genossenschaft · Zweitprüfung durch andere Personen | Offen |
| F21 | Wer erarbeitet die Checkliste der Erstprüfung? | Plattform legt sie fest · gemeinsam mit den ersten Creators · Abstimmung der Mitglieder | Offen |

Ausserdem zu klären: welche Form freiwilliges Feedback hat (private Nachricht an den Creator, öffentliche Kommentare oder beides). F15 ist entschieden: Zugangslayer, im MVP nur Vimeo und PeerTube als Quellen (Abschnitt 12). F16: Positionierung als «Slow» oder «True» Social Media oder als Programmführer. F17 ist entschieden: Die faire Ziehung bleibt im Zentrum des Startbildschirms (Abschnitt 14).
