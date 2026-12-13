/**
 * Simulierte Nutzung für «Meine Sendezeit»: Wiedergaben, Sendezeit, geschauter Anteil, Gemerkt, Folgende.
 *
 * Der Prototyp misst nichts. Alle Zahlen hier sind erfunden, nach einem einfachen, offenen Modell,
 * und die Ansicht kennzeichnet sie als «simuliert, nicht gemessen».
 *
 * Einbahnstrasse (Konzept, Abschnitt 10): Diese Datei darf ziehung.ts und sendezeit.ts lesen.
 * Umgekehrt importieren weder ziehung.ts noch sendezeit.ts noch die Engine diese Datei. Ein Test prüft das.
 *
 * Die Raten sind für alle Werke gleich. Unterschiede entstehen nur aus Ausspielungen und Dauer,
 * damit die Simulation keine Qualitätsunterschiede vortäuscht.
 */
import { Zufallsstrom } from "../../engine/src/index.ts";
import type { Werk } from "./katalog.ts";
import type { CreatorSendezeit } from "./sendezeit.ts";

/** Anteil der Ausspielungen, die geöffnet werden */
export const RATE_OEFFNEN = 0.15;
/** Geschauter Anteil eines Werks: gleichmässig zwischen diesen Werten, im Mittel 60 % */
export const ANTEIL_MIN = 0.3;
export const ANTEIL_MAX = 0.9;
/** Anteil der Wiedergaben, nach denen das Werk gemerkt wird (pro Mitglied und Werk höchstens einmal) */
export const RATE_MERKEN = 0.08;
/** Anteil der Mitglieder, die mindestens ein Werk geöffnet haben und dem Creator danach privat folgen */
export const RATE_FOLGEN = 0.05;

export interface WerkNutzung {
  werkId: string;
  /** Wie oft das Werk aus einem Teaser geöffnet wurde (simuliert) */
  wiedergaben: number;
  /** Summe der geschauten Sekunden (simuliert) */
  sendezeitSekunden: number;
  /** Durchschnittlich geschauter Anteil, 0 bis 1 (simuliert); 0 ohne Wiedergaben */
  geschauterAnteil: number;
  gemerkt: number;
}

export interface CreatorNutzung {
  creatorId: string;
  werke: WerkNutzung[];
  /** Simuliertes Publikum, das dem Creator privat folgt */
  folgende: number;
}

/** Was das Modell im Mittel erwartet. Hängt nur von Ausspielungen und Dauer ab, nie vom Werk selbst. */
export function erwartung(ausspielungen: number, dauer = 0) {
  const anteil = (ANTEIL_MIN + ANTEIL_MAX) / 2;
  const wiedergaben = ausspielungen * RATE_OEFFNEN;
  return { wiedergaben, geschauterAnteil: anteil, sendezeitSekunden: wiedergaben * anteil * dauer };
}

/**
 * Würfelt aus den simulierten Ausspielungen die Nutzung aus. Deterministisch: Zufall nur über
 * Zufallsstrom mit eigenem Kontext pro Werk und Datum, nie Math.random().
 */
export function nutzungSimulieren(
  sendezeit: Map<string, CreatorSendezeit>,
  werke: readonly Werk[],
  startDatum: string,
): Map<string, CreatorNutzung> {
  const dauerVon = new Map(werke.map((w) => [w.id, w.dauer ?? 0]));
  const ergebnis = new Map<string, CreatorNutzung>();
  for (const [creatorId, c] of sendezeit) {
    const geoeffnetVon = new Set<string>();
    const werkNutzung: WerkNutzung[] = c.werke.map((s) => {
      const zufall = new Zufallsstrom(`statistik|${s.werkId}|${startDatum}`, "nutzung");
      const dauer = dauerVon.get(s.werkId) ?? 0;
      let wiedergaben = 0;
      let anteile = 0;
      let gemerkt = 0;
      for (const mitglied of Object.keys(s.proMitglied).sort()) {
        let gemerktVonIhm = false;
        for (let k = 0; k < s.proMitglied[mitglied]; k++) {
          if (zufall.zahl() >= RATE_OEFFNEN) continue;
          wiedergaben++;
          geoeffnetVon.add(mitglied);
          anteile += ANTEIL_MIN + zufall.zahl() * (ANTEIL_MAX - ANTEIL_MIN);
          if (!gemerktVonIhm && zufall.zahl() < RATE_MERKEN) {
            gemerktVonIhm = true;
            gemerkt++;
          }
        }
      }
      return {
        werkId: s.werkId,
        wiedergaben,
        sendezeitSekunden: Math.round(anteile * dauer),
        geschauterAnteil: wiedergaben ? anteile / wiedergaben : 0,
        gemerkt,
      };
    });
    const zufall = new Zufallsstrom(`statistik|folgen|${creatorId}|${startDatum}`, "folgen");
    let folgende = 0;
    for (let i = 0; i < geoeffnetVon.size; i++) if (zufall.zahl() < RATE_FOLGEN) folgende++;
    ergebnis.set(creatorId, { creatorId, werke: werkNutzung, folgende });
  }
  return ergebnis;
}

/** «4 Std. 20 Min.», «35 Min.», «unter 1 Min.» oder «0 Min.» */
export function sendezeitText(sekunden: number): string {
  if (sekunden <= 0) return "0 Min.";
  if (sekunden < 60) return "unter 1 Min.";
  const min = Math.round(sekunden / 60);
  if (min < 60) return `${min} Min.`;
  return `${Math.floor(min / 60)} Std. ${min % 60} Min.`;
}
