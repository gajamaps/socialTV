/**
 * Bibliothek (Konzept Abschnitt 6, F4): Gemerktes und Werke von Creators, denen eine Person privat folgt.
 * Folgen wirkt nur hier, nie auf die Ziehung der Tagesausgabe. Reihenfolge: neueste zuerst (W7),
 * nie nach Beliebtheit.
 */
import type { Werk } from "./katalog.ts";

/** Fügt eine Kennung hinzu oder entfernt sie (Merken, Folgen). Die Reihenfolge des Hinzufügens bleibt. */
export function umschalten(liste: readonly string[], id: string): string[] {
  return liste.includes(id) ? liste.filter((x) => x !== id) : [...liste, id];
}

/** So viele Tage gelten Werke gefolgter Creators als «neu» in der Bibliothek. */
export const NEU_IN_BIBLIOTHEK_TAGE = 30;

/**
 * Werke der gefolgten Creators aus den letzten Tagen, neueste zuerst.
 * Werke mit Datum nach dem Bezugstag (Interview-Werkzeug «Tag vorspulen» zurückgedreht) fehlen.
 */
export function neuVonGefolgten(
  werke: readonly Werk[],
  gefolgt: readonly string[],
  bezugstag: string,
  tage = NEU_IN_BIBLIOTHEK_TAGE,
): Werk[] {
  const grenze = new Date(`${bezugstag}T00:00:00Z`).getTime() - tage * 86_400_000;
  const heute = new Date(`${bezugstag}T00:00:00Z`).getTime();
  return werke
    .filter((w) => gefolgt.includes(w.creatorId))
    .filter((w) => {
      const t = new Date(`${w.datum}T00:00:00Z`).getTime();
      return t <= heute && t >= grenze;
    })
    .sort((a, b) => (a.datum === b.datum ? a.titel.localeCompare(b.titel, "de") : a.datum < b.datum ? 1 : -1));
}
