import type { Beitrag, Konfiguration, PoolName } from "./typen.ts";

const TAG_MS = 24 * 60 * 60 * 1000;

export function alterInTagen(beitrag: Beitrag, jetzt: Date): number {
  return (jetzt.getTime() - Date.parse(beitrag.veroeffentlichtAm)) / TAG_MS;
}

/** Jahrgang = Veröffentlichungswoche (Wochen seit 1970). Vergleichsgruppe für "wenig gezeigt". */
export function jahrgang(beitrag: Beitrag): number {
  return Math.floor(Date.parse(beitrag.veroeffentlichtAm) / (7 * TAG_MS));
}

function median(werte: number[]): number {
  const s = [...werte].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * Ordnet alle aktiven Beiträge den Pools zu. Ein Beitrag kann in mehreren Pools sein.
 * Die Zuordnung ist global, also für alle Nutzer gleich; Nutzerfilter wirken erst danach.
 *
 * - neu:          jünger als `neuTage`
 * - wenigGezeigt: älter als `neuTage` und Ausspielungen unter dem Median seines Jahrgangs
 * - archiv:       älter als `archivTage`
 * - zufall:       alle aktiven Beiträge
 *
 * Verwendet werden nur Alter und eigene Ausspielungszähler, nie Erfolgsdaten.
 */
export function poolsBilden(
  beitraege: readonly Beitrag[],
  jetzt: Date,
  konfig: Konfiguration,
): Record<PoolName, Beitrag[]> {
  const aktiv = beitraege.filter(
    (b) => b.status === "aktiv" && Date.parse(b.veroeffentlichtAm) <= jetzt.getTime(),
  );

  const nachJahrgang = new Map<number, number[]>();
  for (const b of aktiv) {
    const j = jahrgang(b);
    const liste = nachJahrgang.get(j) ?? [];
    liste.push(b.ausspielungen);
    nachJahrgang.set(j, liste);
  }
  const medianProJahrgang = new Map<number, number>();
  for (const [j, werte] of nachJahrgang) medianProJahrgang.set(j, median(werte));

  const pools: Record<PoolName, Beitrag[]> = { neu: [], wenigGezeigt: [], archiv: [], zufall: [] };
  for (const b of aktiv) {
    const alter = alterInTagen(b, jetzt);
    if (alter < konfig.neuTage) pools.neu.push(b);
    if (alter >= konfig.neuTage && b.ausspielungen < (medianProJahrgang.get(jahrgang(b)) ?? 0)) {
      pools.wenigGezeigt.push(b);
    }
    if (alter >= konfig.archivTage) pools.archiv.push(b);
    pools.zufall.push(b);
  }
  return pools;
}
