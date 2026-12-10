import type { Beitrag } from "../src/typen.ts";

export const HEUTE = "2026-12-10";

export function tageZurueck(tage: number): string {
  return new Date(Date.parse(`${HEUTE}T00:00:00Z`) - tage * 86400000).toISOString();
}

let zaehler = 0;
export function beitrag(teil: Partial<Beitrag> = {}): Beitrag {
  zaehler++;
  return {
    id: teil.id ?? `b${String(zaehler).padStart(5, "0")}`,
    creatorId: teil.creatorId ?? `c${zaehler}`,
    veroeffentlichtAm: teil.veroeffentlichtAm ?? tageZurueck(2),
    kategorien: teil.kategorien ?? ["dokumentation"],
    sprache: teil.sprache ?? "de",
    ausspielungen: teil.ausspielungen ?? 0,
    status: teil.status ?? "aktiv",
  };
}
