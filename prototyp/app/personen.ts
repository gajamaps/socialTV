/**
 * Beispielpersonen für Interviews. Jede hat eigene, ausdrücklich gesetzte Filter (F3).
 * Es gibt kein Verhaltensprofil: Die Filter sind alles, was die Ziehung über eine Person weiss.
 */
import type { Nutzerfilter } from "../../engine/src/index.ts";

export interface Person {
  id: string;
  name: string;
  /** Kurze Beschreibung der Filter in Alltagssprache */
  beschreibung: string;
  filter: Nutzerfilter;
}

export const PERSONEN: readonly Person[] = [
  {
    id: "lena",
    name: "Lena",
    beschreibung: "Deutsch und ohne Sprache · Dokumentation und Handwerk",
    filter: { sprachen: ["de", "zxx"], kategorien: ["dokumentation", "handwerk"] },
  },
  {
    id: "marco",
    name: "Marco",
    beschreibung: "alle Sprachen · Kurzfilm und Animation",
    filter: { kategorien: ["kurzfilm", "animation"] },
  },
  {
    id: "aline",
    name: "Aline",
    beschreibung: "Deutsch, Französisch und ohne Sprache · alle Kategorien",
    filter: { sprachen: ["de", "fr", "zxx"] },
  },
  {
    id: "sam",
    name: "Sam",
    beschreibung: "Englisch und ohne Sprache · Handwerk, Kunst und Animation",
    filter: { sprachen: ["en", "zxx"], kategorien: ["handwerk", "kunst", "animation"] },
  },
  {
    id: "ruth",
    name: "Ruth",
    beschreibung: "keine Filter",
    filter: {},
  },
];

export function personFinden(id: string | null | undefined): Person {
  return PERSONEN.find((p) => p.id === id) ?? PERSONEN[0];
}
