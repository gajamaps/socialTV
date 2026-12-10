import { ausgabeErstellen } from "./ausgabe.ts";
import type { Ausgabe, AusgabeAnfrage, Beitrag, Konfiguration } from "./typen.ts";
import { STANDARD_KONFIGURATION } from "./typen.ts";
import { sha256Hex } from "./zufall.ts";

/**
 * Commit-Reveal für den Tageszufall:
 * 1. Vor Tagesbeginn wird nur der Hash des Seeds veröffentlicht (Verpflichtung).
 * 2. Nach Tagesende wird der Seed selbst veröffentlicht.
 * 3. Jede Person kann prüfen, dass der Seed zum Hash passt und ihre Ausgabe daraus folgt.
 * So kann die Plattform Ziehungen nicht nachträglich verändern.
 */
export function verpflichtung(tagesSeed: string): string {
  return sha256Hex(tagesSeed);
}

export function seedPruefen(tagesSeed: string, veroeffentlichteVerpflichtung: string): boolean {
  return verpflichtung(tagesSeed) === veroeffentlichteVerpflichtung;
}

export interface Pruefergebnis {
  seedPasst: boolean;
  ausgabePasst: boolean;
}

/** Rechnet eine Ausgabe nach und vergleicht sie mit der ausgelieferten. */
export function ausgabePruefen(
  anfrage: AusgabeAnfrage,
  beitraegeZumZeitpunkt: readonly Beitrag[],
  ausgelieferteAusgabe: Ausgabe,
  veroeffentlichteVerpflichtung: string,
  konfig: Konfiguration = STANDARD_KONFIGURATION,
): Pruefergebnis {
  const neu = ausgabeErstellen(anfrage, beitraegeZumZeitpunkt, konfig);
  return {
    seedPasst: seedPruefen(anfrage.tagesSeed, veroeffentlichteVerpflichtung),
    ausgabePasst: JSON.stringify(neu) === JSON.stringify(ausgelieferteAusgabe),
  };
}
