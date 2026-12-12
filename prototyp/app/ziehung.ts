/**
 * Tagesausgabe im Prototyp: verbindet Katalog, Beispielperson und Verlauf mit der echten Verteil-Engine.
 * Diese Datei enthält keine Regeln der Verteilung, nur die Vorbereitung der Eingaben.
 */
import {
  ausgabeErstellen,
  ausgabePruefen,
  poolsBilden,
  STANDARD_KONFIGURATION,
  verpflichtung,
} from "../../engine/src/index.ts";
import type { Ausgabe, AusgabeAnfrage, Konfiguration, PoolName } from "../../engine/src/index.ts";
import { ausgeblendetFuerZiehung } from "./bibliothek.ts";
import type { Ausgeblendet } from "./bibliothek.ts";
import { alsBeitrag } from "./katalog.ts";
import type { Werk } from "./katalog.ts";
import type { Person } from "./personen.ts";

const TAG_MS = 86_400_000;

/** Pro Person: Datum (YYYY-MM-DD) → Beitrags-IDs der an diesem Tag gezeigten Ausgabe. */
export type Verlauf = Record<string, string[]>;

export interface Einstellungen {
  /** F18: Wochengrenze pro Creator und Person; undefined = aus (Standard) */
  wochengrenze?: number;
}

/**
 * Im echten Betrieb ist der Tagesseed bis Tagesende geheim, vorab wird nur sein Hash veröffentlicht.
 * Der Prototyp hat keinen Server, der ein Geheimnis hüten könnte. Deshalb ist der Seed hier offen.
 */
export function tagesSeed(datum: string): string {
  return `social-tv-prototyp|${datum}`;
}

export function tagVerschieben(datum: string, tage: number): string {
  return new Date(Date.parse(`${datum}T00:00:00Z`) + tage * TAG_MS).toISOString().slice(0, 10);
}

export function konfiguration(e: Einstellungen): Konfiguration {
  return e.wochengrenze === undefined
    ? STANDARD_KONFIGURATION
    : { ...STANDARD_KONFIGURATION, maxCreatorProPersonUndWoche: e.wochengrenze };
}

/**
 * Baut die Anfrage an die Engine. Als «gesehen» zählen die Ausgaben früherer Tage;
 * die Ausgabe des Tages selbst zählt erst ab dem nächsten Tag, damit sie den ganzen Tag gleich bleibt.
 * Ausgeblendete Creators erhält die Engine ebenfalls erst ab der nächsten Ausgabe.
 */
export function anfrageBauen(
  person: Person,
  datum: string,
  werke: readonly Werk[],
  verlauf: Verlauf,
  ausgeblendet: Ausgeblendet = {},
): AusgabeAnfrage {
  const creatorVon = new Map(werke.map((w) => [w.id, w.creatorId]));
  const wochenbeginn = tagVerschieben(datum, -7);
  const gesehen: Record<string, number> = {};
  const creatorLetzte7Tage: Record<string, number> = {};
  for (const [tag, ids] of Object.entries(verlauf)) {
    if (tag >= datum) continue;
    for (const id of ids) {
      gesehen[id] = (gesehen[id] ?? 0) + 1;
      const creator = creatorVon.get(id);
      if (creator && tag >= wochenbeginn) creatorLetzte7Tage[creator] = (creatorLetzte7Tage[creator] ?? 0) + 1;
    }
  }
  const ausgeblendeteCreators = ausgeblendetFuerZiehung(ausgeblendet, datum);
  // Leere Liste: Feld nicht setzen, damit bestehende Ausgaben bitgleich bleiben.
  const filter = ausgeblendeteCreators.length ? { ...person.filter, ausgeblendeteCreators } : person.filter;
  return { nutzerId: person.id, datum, tagesSeed: tagesSeed(datum), filter, gesehen, creatorLetzte7Tage };
}

export interface Tagesausgabe {
  anfrage: AusgabeAnfrage;
  konfig: Konfiguration;
  ausgabe: Ausgabe;
  /** Hash des Tagesseeds, wie er vorab veröffentlicht würde */
  seedHash: string;
  /** Grösse der vier Pools (für alle gleich, vor den persönlichen Filtern) */
  poolGroessen: Record<PoolName, number>;
}

export function tagesausgabe(
  person: Person,
  datum: string,
  werke: readonly Werk[],
  verlauf: Verlauf,
  einstellungen: Einstellungen,
  ausgeblendet: Ausgeblendet = {},
): Tagesausgabe {
  const beitraege = werke.map(alsBeitrag);
  const konfig = konfiguration(einstellungen);
  const anfrage = anfrageBauen(person, datum, werke, verlauf, ausgeblendet);
  const pools = poolsBilden(beitraege, new Date(`${datum}T00:00:00Z`), konfig);
  return {
    anfrage,
    konfig,
    ausgabe: ausgabeErstellen(anfrage, beitraege, konfig),
    seedHash: verpflichtung(anfrage.tagesSeed),
    poolGroessen: {
      neu: pools.neu.length,
      wenigGezeigt: pools.wenigGezeigt.length,
      archiv: pools.archiv.length,
      zufall: pools.zufall.length,
    },
  };
}

/** «Selbst nachrechnen»: rechnet die Ausgabe mit dem offengelegten Seed nach. */
export function nachrechnen(t: Tagesausgabe, werke: readonly Werk[]) {
  return ausgabePruefen(t.anfrage, werke.map(alsBeitrag), t.ausgabe, t.seedHash, t.konfig);
}

/**
 * Für Interviews zu F18: spielt ab einem Tag eine Woche durch (ohne den echten Verlauf zu verändern)
 * und zählt, wie oft jeder Creator in der Woche erscheint.
 */
export function wocheSimulieren(
  person: Person,
  startDatum: string,
  werke: readonly Werk[],
  einstellungen: Einstellungen,
  tage = 7,
  ausgeblendet: Ausgeblendet = {},
): { proCreator: Map<string, number>; teaserProTag: number[] } {
  const verlauf: Verlauf = {};
  const proCreator = new Map<string, number>();
  const teaserProTag: number[] = [];
  const creatorVon = new Map(werke.map((w) => [w.id, w.creatorId]));
  for (let i = 0; i < tage; i++) {
    const datum = tagVerschieben(startDatum, i);
    const { ausgabe } = tagesausgabe(person, datum, werke, verlauf, einstellungen, ausgeblendet);
    verlauf[datum] = ausgabe.beitragIds;
    teaserProTag.push(ausgabe.beitragIds.length);
    for (const id of ausgabe.beitragIds) {
      const c = creatorVon.get(id)!;
      proCreator.set(c, (proCreator.get(c) ?? 0) + 1);
    }
  }
  return { proCreator, teaserProTag };
}
