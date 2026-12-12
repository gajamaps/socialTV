/**
 * «Meine Sendezeit»: was die garantierte Sendezeit für einen Creator bedeutet.
 *
 * Diese Datei enthält keine Regeln der Verteilung. Sie lässt die echte Engine über tagesausgabe()
 * für ein simuliertes Publikum mehrere Tage laufen und zählt, wie oft die Werke jedes Creators
 * in den Ausgaben stehen und aus welchem Pool sie kamen.
 *
 * Nutzungszahlen (Wiedergaben, Sendezeit, Gemerkt, Folgende) liegen getrennt in statistik.ts.
 * Diese Datei importiert statistik.ts nie: Nutzung fliesst nicht in die Verteilung zurück.
 *
 * Grenze der Simulation: Die Ausspielungszähler im Katalog bleiben während der simulierten Tage fest.
 * Im echten Betrieb zählen sie mit und gleichen über den Pool «wenig gezeigt» zusätzlich aus.
 */
import { POOL_NAMEN, poolsBilden } from "../../engine/src/index.ts";
import type { Konfiguration, PoolName } from "../../engine/src/index.ts";
import { alsBeitrag } from "./katalog.ts";
import type { Werk } from "./katalog.ts";
import { PERSONEN } from "./personen.ts";
import type { Person } from "./personen.ts";
import { tagesausgabe, tagVerschieben } from "./ziehung.ts";
import type { Einstellungen, Verlauf } from "./ziehung.ts";

const TAG_MS = 86_400_000;

/**
 * Simuliertes Publikum: je 40 Mitglieder mit den Filtern jeder Beispielperson (200 insgesamt).
 * Kein Zufall nötig. Ausblendungen der Beispielpersonen fliessen nicht ein.
 */
export function publikumBilden(proProfil = 40): Person[] {
  const publikum: Person[] = [];
  for (const p of PERSONEN) {
    for (let n = 1; n <= proProfil; n++) {
      publikum.push({
        id: `publikum-${p.id}-${n}`,
        name: `${p.name} ${n}`,
        beschreibung: p.beschreibung,
        filter: { ...p.filter },
      });
    }
  }
  return publikum;
}

function leerProPool(): Record<PoolName, number> {
  return { neu: 0, wenigGezeigt: 0, archiv: 0, zufall: 0 };
}

export interface WerkSendezeit {
  werkId: string;
  /** Ausspielungen in der Simulation (Teaser stand in so vielen Ausgaben) */
  ausspielungen: number;
  /** Aus welchem Pool die Teaser tatsächlich kamen (verwendeterPool aus dem Protokoll) */
  proPool: Record<PoolName, number>;
  /** Mitglied → wie oft der Teaser in seinen Ausgaben stand (Grundlage der simulierten Nutzung) */
  proMitglied: Record<string, number>;
}

export interface CreatorSendezeit {
  creatorId: string;
  tage: number;
  publikum: number;
  /** In wie vielen Ausgaben der Creator vorkam */
  ausgabenMitCreator: number;
  /** Alle Ausgaben der Simulation */
  ausgabenGesamt: number;
  /** Wie viele verschiedene Mitglieder mindestens einen Teaser des Creators sahen */
  mitgliederErreicht: number;
  /** Werke in Katalogreihenfolge */
  werke: WerkSendezeit[];
}

/**
 * Spielt für jedes Mitglied des Publikums `tage` Tage durch, ab `startDatum`.
 * Jedes Mitglied hat einen eigenen Verlauf; gesehene Teaser zählen wie in der App ab dem Folgetag.
 * Der echte Verlauf der Beispielpersonen wird weder gelesen noch verändert.
 * Rechnet für alle Creators; die Oberfläche zeigt nur einen.
 */
export function sendezeitSimulieren(
  werke: readonly Werk[],
  startDatum: string,
  einstellungen: Einstellungen,
  tage = 7,
  publikum: readonly Person[] = publikumBilden(),
): Map<string, CreatorSendezeit> {
  const ergebnis = new Map<string, CreatorSendezeit>();
  const werkStand = new Map<string, WerkSendezeit>();
  for (const w of werke) {
    let c = ergebnis.get(w.creatorId);
    if (!c) {
      c = {
        creatorId: w.creatorId,
        tage,
        publikum: publikum.length,
        ausgabenMitCreator: 0,
        ausgabenGesamt: publikum.length * tage,
        mitgliederErreicht: 0,
        werke: [],
      };
      ergebnis.set(w.creatorId, c);
    }
    const s: WerkSendezeit = { werkId: w.id, ausspielungen: 0, proPool: leerProPool(), proMitglied: {} };
    c.werke.push(s);
    werkStand.set(w.id, s);
  }
  const creatorVon = new Map(werke.map((w) => [w.id, w.creatorId]));

  for (const mitglied of publikum) {
    const verlauf: Verlauf = {};
    const erreicht = new Set<string>();
    for (let i = 0; i < tage; i++) {
      const datum = tagVerschieben(startDatum, i);
      const { ausgabe } = tagesausgabe(mitglied, datum, werke, verlauf, einstellungen);
      verlauf[datum] = ausgabe.beitragIds;
      const inDieserAusgabe = new Set<string>();
      for (const z of ausgabe.protokoll) {
        const s = werkStand.get(z.beitragId)!;
        s.ausspielungen++;
        s.proPool[z.verwendeterPool]++;
        s.proMitglied[mitglied.id] = (s.proMitglied[mitglied.id] ?? 0) + 1;
        inDieserAusgabe.add(creatorVon.get(z.beitragId)!);
      }
      for (const c of inDieserAusgabe) {
        ergebnis.get(c)!.ausgabenMitCreator++;
        erreicht.add(c);
      }
    }
    for (const c of erreicht) ergebnis.get(c)!.mitgliederErreicht++;
  }
  return ergebnis;
}

/** Alle Plätze, die in der Simulation tatsächlich gefüllt wurden. */
export function plaetzeGesamt(ergebnis: Map<string, CreatorSendezeit>): number {
  let summe = 0;
  for (const c of ergebnis.values()) for (const w of c.werke) summe += w.ausspielungen;
  return summe;
}

/** Creators mit mindestens einem aktiven, am Datum schon veröffentlichten Werk. */
export function aktiveCreators(werke: readonly Werk[], datum: string): string[] {
  return [...new Set(werke.filter((w) => w.datum <= datum).map((w) => w.creatorId))];
}

/**
 * Gleiches Los: Plätze aller Ausgaben ÷ Zahl der Creators mit mindestens einem aktiven Werk.
 * Ein Satz über die Regel, kein Vergleich mit anderen Creators.
 */
export function regelwert(ergebnis: Map<string, CreatorSendezeit>, werke: readonly Werk[], datum?: string): number {
  const stichtag = datum ?? werke.reduce((max, w) => (w.datum > max ? w.datum : max), "");
  const anzahl = aktiveCreators(werke, stichtag).length;
  return anzahl ? plaetzeGesamt(ergebnis) / anzahl : 0;
}

export interface GarantieStand {
  werkId: string;
  /** Pools, in denen das Werk am Datum liegt (über poolsBilden) */
  pools: PoolName[];
  /** Ganze Tage, die das Werk noch im Neu-Pool ist; 0, wenn nicht mehr neu */
  nochNeuTage: number;
}

export function garantieStand(werk: Werk, werke: readonly Werk[], datum: string, konfig: Konfiguration): GarantieStand {
  const jetzt = new Date(`${datum}T00:00:00Z`);
  const pools = poolsBilden(werke.map(alsBeitrag), jetzt, konfig);
  const alter = (jetzt.getTime() - Date.parse(`${werk.datum}T00:00:00Z`)) / TAG_MS;
  return {
    werkId: werk.id,
    pools: POOL_NAMEN.filter((p) => pools[p].some((b) => b.id === werk.id)),
    nochNeuTage: alter < konfig.neuTage ? Math.ceil(konfig.neuTage - alter) : 0,
  };
}
