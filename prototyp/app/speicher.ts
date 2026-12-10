/**
 * Speicher auf dem Gerät (localStorage). Nichts verlässt das Gerät.
 * Gespeichert werden nur: gewählte Person, Verlauf der Ausgaben, gemerkte Werke, Interview-Einstellungen.
 */
import type { Verlauf } from "./ziehung.ts";

const SCHLUESSEL = "social-tv-prototyp-v1";

export type TeaserModus = "automatisch" | "tippen";

export interface Zustand {
  personId: string;
  /** Interview-Werkzeug: so viele Tage ab heute vorgespult */
  tagVersatz: number;
  /** F18: aus oder Grenze pro Creator und Woche */
  wochengrenze?: number;
  /** F7: Teaser automatisch (einmal, stumm) oder erst auf Tippen */
  teaserModus: TeaserModus;
  verlauf: Record<string, Verlauf>;
  gemerkt: Record<string, string[]>;
}

function leer(): Zustand {
  return { personId: "lena", tagVersatz: 0, teaserModus: "automatisch", verlauf: {}, gemerkt: {} };
}

export function laden(): Zustand {
  try {
    const roh = localStorage.getItem(SCHLUESSEL);
    return roh ? { ...leer(), ...(JSON.parse(roh) as Partial<Zustand>) } : leer();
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
  return { ...leer(), personId: z.personId, teaserModus: z.teaserModus, wochengrenze: z.wochengrenze, gemerkt: z.gemerkt };
}
