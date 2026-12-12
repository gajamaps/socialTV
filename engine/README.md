# Verteil-Engine

Die Verteil-Engine entscheidet, welche Teaser eine Person in ihrer Tagesausgabe sieht. Sie ist das Herzstück von Social TV.

## Was die Engine kennt und was nicht

Ein Beitrag hat genau diese Felder: Kennung, Creator, Veröffentlichungszeitpunkt, Kategorien, Sprache, bisherige Teaser-Ausspielungen und Status.

Die Engine kennt **keine** Klicks, Wiedergabezeiten, Speicherungen, Likes oder Rückmeldungen. Sie kann sie deshalb gar nicht verwenden. Ein Test prüft, dass zusätzliche Felder wie `likes` das Ergebnis nicht verändern.

Die Ausspielungszähler wirken nur **ausgleichend**: Weniger gezeigte Beiträge haben eine höhere Chance, nie umgekehrt.

## Ablauf einer Tagesausgabe

1. **Pools bilden** (für alle gleich):
   - `neu`: jünger als 7 Tage
   - `wenigGezeigt`: älter als 7 Tage und weniger Ausspielungen als der Median seines Jahrgangs (Veröffentlichungswoche)
   - `archiv`: älter als 30 Tage
   - `zufall`: alle aktiven Beiträge
2. **Für jeden der 24 Plätze:**
   1. Pool nach Quote ziehen: 40 % neu, 30 % wenig gezeigt, 20 % Archiv, 10 % Zufall.
   2. Nutzerfilter anwenden (Sprache, Kategorien; der Zufalls-Pool ignoriert die Kategorien). Creators, die die Person für sich ausgeblendet hat, fallen in allen Pools weg, auch im Zufalls-Pool. Teaser, die die Person schon zweimal sah, fallen weg.
   3. **Creator gleichverteilt ziehen.** Jeder Creator ist ein Los, egal wie viele Werke er hat. Pro Ausgabe erscheint jeder Creator nur einmal. Ist der gezogene Pool leer, wird auf andere Pools ausgewichen.
   4. **Werk dieses Creators ziehen**, gewichtet mit `1 / (1 + Ausspielungen)`.
3. **Plätze mischen:** Die gezogenen Teaser werden zufällig auf das Raster verteilt.
4. **Protokoll:** Jede Ziehung wird mit Pool, Kandidatenzahl, Creator und Werk festgehalten.

Gibt es nicht genug passende Teaser, endet die Ausgabe früher. Sie wird nie mit Wiederholungen aufgefüllt, die die Regeln verletzen.

## Nachprüfbarkeit (Commit-Reveal)

Der Zufall stammt aus einem geheimen Tagesseed:

1. Vor Tagesbeginn veröffentlicht Social TV nur `sha256(tagesSeed)`.
2. Nach Tagesende wird der Seed selbst veröffentlicht.
3. Jede Person kann mit `ausgabePruefen()` nachrechnen, dass ihre Ausgabe genau aus diesem Seed und den Regeln folgt.

Weil der Hash vorher feststeht, kann die Plattform Ziehungen nicht nachträglich verändern.

## Im Browser

Die Engine verwendet keine Node-Module. SHA-256 und HMAC stecken in `src/sha256.ts` (reines TypeScript, synchron), weil der Browser diese Funktionen nur asynchron anbietet. Tests vergleichen sie mit den offiziellen Prüfwerten und mit `node:crypto` und belegen, dass alle Ziehungen bitgenau gleich bleiben wie in der ersten Version. So kann jede Person ihre Ausgabe im Browser selbst nachrechnen; der Prototyp in `prototyp/` nutzt das.

## Simulation

`npm run simulation` spielt einen Monat durch: 200 Creators (10 Vielproduzenten mit je 30 Werken, 190 mit 1 bis 3 Werken), 500 Mitglieder, täglich 24 Teaser.

Ergebnis der ersten Version:

| Variante | Ausspielungen pro Werk (viel / andere) | Reichweite kleine Creators | Gini |
| --- | --- | --- | --- |
| Ziehung pro Creator (entschieden) | 272 / 733 | 94 % | 0,38 |
| dazu höchstens 2 Teaser pro Creator, Person und Woche | 138 / 838 | 98 % | 0,27 |
| Vergleich: Ziehung pro Beitrag | 532 / 527 | 86 % | 0,52 |

**Lesart:** Kleine Creators erreichen fast alle Mitglieder, und jedes ihrer Werke wird deutlich öfter gezeigt. Vielproduzenten erhalten insgesamt trotzdem mehr, weil kleine Kataloge sich erschöpfen: Hat jemand alle Werke der Kleinen gesehen, bleiben nur noch Werke der Vielproduzenten übrig. Die optionale Wochengrenze (`maxCreatorProPersonUndWoche`) verringert diesen Effekt. Ob sie eingeschaltet wird, ist eine offene Produktentscheidung.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `src/typen.ts` | Datentypen und Standardkonfiguration |
| `src/pools.ts` | Zuordnung zu den Pools |
| `src/ausgabe.ts` | Erstellen einer Tagesausgabe |
| `src/zufall.ts` | Deterministischer Zufall (HMAC-SHA256) |
| `src/sha256.ts` | SHA-256 und HMAC in reinem TypeScript, damit die Engine auch im Browser läuft |
| `src/pruefung.ts` | Commit-Reveal und Nachrechnen |
| `test/` | Tests (`node --test`) |
| `sim/simulation.ts` | Monats-Simulation |
