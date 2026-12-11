import { poolsBilden } from "./pools.ts";
import type {
  Ausgabe,
  AusgabeAnfrage,
  Beitrag,
  Konfiguration,
  Nutzerfilter,
  PoolName,
  Ziehung,
} from "./typen.ts";
import { POOL_NAMEN, STANDARD_KONFIGURATION } from "./typen.ts";
import { Zufallsstrom } from "./zufall.ts";

function nachId<T extends { id: string }>(a: T, b: T): number {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

function passtZuFilter(b: Beitrag, filter: Nutzerfilter, pool: PoolName): boolean {
  if (filter.sprachen?.length && !filter.sprachen.includes(b.sprache)) return false;
  // Ausgeblendete Creators fehlen in allen Pools, auch im Zufalls-Pool.
  if (filter.ausgeblendeteCreators?.includes(b.creatorId)) return false;
  // Der Zufalls-Pool ignoriert bewusst die Kategoriefilter (Entdecken ausserhalb der eigenen Blase).
  if (pool !== "zufall" && filter.kategorien?.length) {
    if (!b.kategorien.some((k) => filter.kategorien!.includes(k))) return false;
  }
  return true;
}

/**
 * Erstellt die Tagesausgabe für eine Person.
 *
 * Ablauf pro Platz:
 *  1. Pool nach Quote ziehen (ist er für diese Person leer, wird auf andere Pools ausgewichen).
 *  2. Nutzerfilter anwenden (auch ausgeblendete Creators), bereits oft gesehene und schon gezogene Teaser ausschliessen.
 *  3. Creator gleichverteilt ziehen (jeder Creator zählt gleich, egal wie viel er hochlädt).
 *     Pro Ausgabe erscheint jeder Creator höchstens einmal. Hat der gezogene Pool keinen neuen
 *     Creator mehr, wird auf andere Pools ausgewichen; erst wenn nirgends mehr ein neuer Creator
 *     verfügbar ist, darf sich ein Creator wiederholen.
 *  4. Beitrag dieses Creators ziehen, gewichtet: weniger Ausspielungen = höhere Chance.
 * Danach werden alle Teaser zufällig auf die Rasterplätze verteilt.
 *
 * Gleiche Eingaben ergeben immer dieselbe Ausgabe (nachrechenbar).
 */
export function ausgabeErstellen(
  anfrage: AusgabeAnfrage,
  beitraege: readonly Beitrag[],
  konfig: Konfiguration = STANDARD_KONFIGURATION,
): Ausgabe {
  const jetzt = new Date(`${anfrage.datum}T00:00:00Z`);
  const pools = poolsBilden(beitraege, jetzt, konfig);
  for (const name of POOL_NAMEN) pools[name].sort(nachId);

  const zufall = new Zufallsstrom(anfrage.tagesSeed, `ausgabe|${anfrage.nutzerId}|${anfrage.datum}`);
  const quotenGewichte = POOL_NAMEN.map((p) => konfig.quoten[p]);
  // Ausweichreihenfolge: nach Quote absteigend, Zufall zuletzt als Auffangnetz
  const ausweichReihenfolge = [...POOL_NAMEN].sort((a, b) => konfig.quoten[b] - konfig.quoten[a]);

  const gezogeneBeitraege = new Set<string>();
  const gezogeneCreators = new Set<string>();
  const roh: Omit<Ziehung, "platz">[] = [];

  const inDieserAusgabe = new Map<string, number>();
  const unterCreatorGrenze = (creatorId: string) =>
    konfig.maxCreatorProPersonUndWoche === undefined ||
    (anfrage.creatorLetzte7Tage?.[creatorId] ?? 0) + (inDieserAusgabe.get(creatorId) ?? 0) <
      konfig.maxCreatorProPersonUndWoche;

  const verfuegbar = (b: Beitrag, pool: PoolName) =>
    !gezogeneBeitraege.has(b.id) &&
    (anfrage.gesehen[b.id] ?? 0) < konfig.maxAnsichtenProTeaser &&
    unterCreatorGrenze(b.creatorId) &&
    passtZuFilter(b, anfrage.filter, pool);

  for (let nr = 0; nr < konfig.ausgabeGroesse; nr++) {
    const gezogenerPool = POOL_NAMEN[zufall.gewichtet(quotenGewichte)];
    const kandidatenPools = [gezogenerPool, ...ausweichReihenfolge.filter((p) => p !== gezogenerPool)];

    let ergebnis: Omit<Ziehung, "platz"> | undefined;
    // Durchgang 1: nur Creators, die in dieser Ausgabe noch nicht vorkommen.
    // Durchgang 2 (nur wenn nirgends mehr ein neuer Creator verfügbar ist): Wiederholung erlaubt.
    const durchgaenge = konfig.fairnessEinheit === "creator" ? [false, true] : [true];
    suche: for (const wiederholungErlaubt of durchgaenge) for (const pool of kandidatenPools) {
      const kandidaten = pools[pool].filter(
        (b) =>
          verfuegbar(b, pool) &&
          (wiederholungErlaubt || !gezogeneCreators.has(b.creatorId)),
      );
      if (kandidaten.length === 0) continue;

      let beitrag: Beitrag;
      let kandidatenCreators: number;
      let kandidatenBeitraege: number;

      if (konfig.fairnessEinheit === "creator") {
        const creators = [...new Set(kandidaten.map((b) => b.creatorId))].sort();
        const creatorId = creators[zufall.ganzzahl(creators.length)];
        const seineBeitraege = kandidaten.filter((b) => b.creatorId === creatorId);
        beitrag = seineBeitraege[zufall.gewichtet(seineBeitraege.map((b) => 1 / (1 + b.ausspielungen)))];
        kandidatenCreators = creators.length;
        kandidatenBeitraege = seineBeitraege.length;
      } else {
        // Nur für Vergleichssimulationen: jeder Beitrag ein Los
        beitrag = kandidaten[zufall.gewichtet(kandidaten.map((b) => 1 / (1 + b.ausspielungen)))];
        kandidatenCreators = new Set(kandidaten.map((b) => b.creatorId)).size;
        kandidatenBeitraege = kandidaten.length;
      }

      ergebnis = {
        ziehungNr: nr,
        gezogenerPool,
        verwendeterPool: pool,
        kandidatenCreators,
        creatorId: beitrag.creatorId,
        kandidatenBeitraege,
        beitragId: beitrag.id,
      };
      break suche;
    }

    if (!ergebnis) break; // Nichts mehr verfügbar: Ausgabe endet früher
    roh.push(ergebnis);
    gezogeneBeitraege.add(ergebnis.beitragId);
    gezogeneCreators.add(ergebnis.creatorId);
    inDieserAusgabe.set(ergebnis.creatorId, (inDieserAusgabe.get(ergebnis.creatorId) ?? 0) + 1);
  }

  const plaetze = zufall.mischen(roh.map((_, i) => i));
  const protokoll: Ziehung[] = roh.map((z, i) => ({ ...z, platz: plaetze[i] }));
  const beitragIds = new Array<string>(roh.length);
  for (const z of protokoll) beitragIds[z.platz] = z.beitragId;

  return { nutzerId: anfrage.nutzerId, datum: anfrage.datum, beitragIds, protokoll };
}
