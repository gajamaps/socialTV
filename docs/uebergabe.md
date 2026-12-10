# Social TV – Übergabe aus dem Gründungs-Chat

Stand: 10. Dezember 2026. Diese Datei fasst den ersten Chat zusammen, damit neue Chats im Projekt nahtlos weitermachen können.

## Wo alles liegt

- **Produktkonzept (lebendes Dokument):** https://claude.ai/artifact/RmkFiZa5y2dXE33a75Kmmv – die Datei «Social TV Produktkonzept.md» ist eine Kopie vom 10.12.2026 (Wireframes und Architekturskizze nur im Original).
- **Code:** https://github.com/gajamaps/socialTV – Projektgedächtnis in `CLAUDE.md`.
- **Erster Pull Request:** https://github.com/gajamaps/socialTV/pull/1 (Verteil-Engine, übernommen).

## Rollen

- Initiant und Maintainer: besitzt Repository und Zugänge, gibt Pull Requests frei.
- Claude: Entwicklung und Produktstrategie, arbeitet in Sitzungen.

## Kernidee in drei Sätzen

Social TV ist eine Videoplattform ohne Aufmerksamkeitsökonomie: eine endliche Tagesausgabe statt Endlos-Feed, verteilt durch eine öffentliche, inhaltsblinde und nachprüfbare Ziehung. Für Creators gilt: jeder hat bei jeder Ziehung dieselbe Chance. Für Zuschauer gilt: gebaut, um gut zu sein, nicht um festzuhalten.

## Getroffene Entscheidungen

| Thema | Entscheidung |
| --- | --- |
| F1 Fairness-Einheit | pro Creator, nicht pro Beitrag |
| F2 Formate | Video quer und hochkant; Teaser in einheitlicher Kachel ohne Zuschnitt |
| F3 Filter | nur explizite Nutzerfilter, nie verhaltensbasierte Profile |
| F4 Folgen | privat folgen erlaubt, ohne sichtbare Zahlen |
| F8 Discover | endliche Tagesausgabe (24 Teaser) |
| F15 Hosting | Zugangslayer; Werke bleiben bei Vimeo oder PeerTube; kein YouTube im MVP |
| F17 Startbildschirm | die faire Ziehung bleibt im Zentrum, als absolutes Muss |
| Quellen | Vimeo und PeerTube gleichwertig, Quellenwechsel mit einem Klick, eigene PeerTube-Instanz in der Schweiz vorbereitet |
| Start | Garage-Modus: ohne Kapital; Deutschschweiz; dokumentarisches Erzählen, Kurzfilm, Handwerk |
| Rechtsform | Start als Verein, später Genossenschaft (mind. 7 Gründungsmitglieder) |

## Positionierung

- **Creator-USP:** «Jeder Creator bekommt Sendezeit. Garantiert.» Präzise: gleiche Chance bei jeder Ziehung, solange die Person das Werk noch nicht kennt. Kein Posting-Zwang. Das Werk zählt, nicht die Verpackung.
- **Gemeinschaft:** Jedes neue Mitglied vergrössert die Sendezeit aller Creators. Daraus entsteht ein «gemeinsam für unsere Community»-Spirit.
- **Zuschauer-USP:** «Gebaut, um gut zu sein, nicht um festzuhalten.» Kuratiert heisst: nichts ist darauf ausgelegt, endlos Aufmerksamkeit zu erzwingen. Belege: Selbstkontrollprobleme verursachen 31 % der Social-Media-Nutzung (Allcott et al. 2022); viele würden gemeinsam aus TikTok aussteigen (Bursztyn et al. 2025).
- **Gegenüber Vimeo:** «Vimeo hostet deinen Film. Social TV bringt ihm Publikum.» Vimeo gehört seit 2025 Bending Spoons, Massenentlassungen im Januar 2026.

## Wachstum und Geld

- Gemeinsamer Werbefonds der Creators: freiwillig, anonym, kauft keine Reichweite. Einsatz für Crowdfunding, Festivals, Programmkinos und das Einladungskit, nicht für Online-Anzeigen.
- Einladungskit: persönlicher Link zum eigenen Werk, Vorlagen im Teaser-Look, QR-Code, geschenkte Probemonate.
- Kosten im Garage-Modus: rund CHF 11 400 pro Jahr; Kostendeckung ab rund 150 zahlenden Mitgliedern zu CHF 7 pro Monat.
- Später mit Team: Kostendeckung ab rund 7000 Mitgliedern (4 Stellen). Creator-Vergütung in Phase 3, nutzerzentriert.

## Stand der Entwicklung

- **Verteil-Engine fertig** (TypeScript, Node 22.18+, 19 Tests, Simulation). Ergebnis: Kleine Creators erreichen 94 % der Mitglieder; ihre Werke werden 2,7-mal öfter gezeigt als die der Vielproduzenten.

## Offene Entscheidungen

- **F18:** Wochengrenze pro Creator und Person einschalten? (Simulation mit 2: Reichweite kleiner Creators 98 %, Gini 0,27 statt 0,38)
- F5 Definition «etabliert»/Archiv, F6 Titel auf Teaser-Karte, F7 Teaser automatisch oder auf Tippen
- F9 Creator-Premium, F10 Vergütung ab Start, F13 Opt-in/Opt-out für Channels, F14 Nutzung ohne Konto, F16 Positionierung («Slow», «True» oder Programmführer)
- Lizenz des Codes (Vorschlag AGPL-3.0)

## Nächste Schritte

1. F18 entscheiden.
2. Teaser-Pipeline bauen: 8-Sekunden-Ausschnitt, Tonnormalisierung, Untertitel, Fingerabdruck.
3. Quellen-Adapter Vimeo und PeerTube.
4. Datenmodell und Web-App (Discover, Watch, Studio).
5. Parallel: 15 bis 20 Creator-Interviews, Gespräche mit 3 bis 5 Startpartnern.
