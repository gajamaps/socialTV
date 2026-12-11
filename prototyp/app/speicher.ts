/**
 * Speicher auf dem Gerät (localStorage). Nichts verlässt das Gerät.
 * Gespeichert werden nur: gewählte Person, Verlauf der Ausgaben, gemerkte und angesehene Werke,
 * gefolgte und ausgeblendete Creators (privat) und Interview-Einstellungen. Die Ziehung liest davon nur
 * den Verlauf und die ausgeblendeten Creators der Person.
 */
import type { Ausgeblendet } from "./bibliothek.ts";
import type { Verlauf } from "./ziehung.ts";

const SCHLUESSEL = "social-tv-prototyp-v2";
/** Frühere Fassung: Verlauf und Gemerktes werden übernommen, die Teaser-Einstellung nicht (neuer Standard). */
const SCHLUESSEL_V1 = "social-tv-prototyp-v1";

/**
 * F7: Wann ein Teaser im Raster läuft.
 * - zeigen: am Computer, solange die Maus auf der Kachel liegt; auf dem Handy beim ersten Tippen (Standard)
 * - automatisch: einmal und stumm, sobald die Kachel sichtbar ist
 * - tippen: überall erst auf Tippen bzw. Klicken
 */
export type TeaserModus = "zeigen" | "automatisch" | "tippen";

/** Vergleichsschalter: einheitliche Kachel 16:9 ohne Zuschnitt (Standard) oder 4:5 mit Zuschnitt */
export type Kachelformat = "16:9" | "4:5";

export interface Zustand {
  personId: string;
  /** Interview-Werkzeug: so viele Tage ab heute vorgespult */
  tagVersatz: number;
  /** F18: aus oder Grenze pro Creator und Woche */
  wochengrenze?: number;
  /** F7: wann Teaser laufen */
  teaserModus: TeaserModus;
  /** Interview-Werkzeug: Kachelformat zum Vergleich */
  kachelformat: Kachelformat;
  verlauf: Record<string, Verlauf>;
  gemerkt: Record<string, string[]>;
  /** Pro Person: Werke, deren Seite geöffnet wurde (nur für die dezente Markierung «Angesehen») */
  angesehen: Record<string, string[]>;
  /** F4: Pro Person privat gefolgte Creators (creatorId). Niemand sieht eine Zahl, auch der Creator nicht. */
  gefolgt: Record<string, string[]>;
  /** Pro Person: ausgeblendete Creators mit dem Tag der Ausblendung. Wirkt nur auf die eigene Ausgabe. */
  ausgeblendet: Record<string, Ausgeblendet>;
}

function leer(): Zustand {
  return { personId: "lena", tagVersatz: 0, teaserModus: "zeigen", kachelformat: "16:9", verlauf: {}, gemerkt: {}, angesehen: {}, gefolgt: {}, ausgeblendet: {} };
}

export function laden(): Zustand {
  try {
    const roh = localStorage.getItem(SCHLUESSEL);
    if (roh) return { ...leer(), ...(JSON.parse(roh) as Partial<Zustand>) };
    const alt = localStorage.getItem(SCHLUESSEL_V1);
    if (!alt) return leer();
    const { teaserModus: _weg, ...rest } = JSON.parse(alt) as Partial<Zustand>;
    return { ...leer(), ...rest };
  } catch {
    return leer();
  }
}

export function speichern(z: Zustand): void {
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(z));
  } catch {
    // Privater Modus o. ä.: Der Prototyp funktioniert, vergisst aber beim Neuladen.
  }
}

export function zuruecksetzen(z: Zustand): Zustand {
  return { ...leer(), personId: z.personId, teaserModus: z.teaserModus, kachelformat: z.kachelformat, wochengrenze: z.wochengrenze, gemerkt: z.gemerkt, gefolgt: z.gefolgt, ausgeblendet: z.ausgeblendet };
}
