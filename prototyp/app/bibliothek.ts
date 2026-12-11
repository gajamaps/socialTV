/**
 * Bibliothek (Konzept Abschnitt 6, F4): Gemerktes und Werke von Creators, denen eine Person privat folgt.
 * Folgen wirkt nur hier, nie auf die Ziehung der Tagesausgabe. Reihenfolge: neueste zuerst (W7),
 * nie nach Beliebtheit.
 *
 * Ausblenden (Konzept Abschnitt 7): «Diesen Creator mir nicht mehr zeigen» wirkt nur auf die eigene
 * Tagesausgabe, ist privat und wird nicht gezählt. Folgen und Ausblenden schliessen sich aus.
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

// ---------- Ausblenden ----------

/** Pro Person: creatorId → Tag der Ausblendung (YYYY-MM-DD) */
export type Ausgeblendet = Record<string, string>;

/** Die drei privaten Listen einer Person, als Ganzes, damit «Rückgängig» den vorherigen Stand herstellen kann. */
export interface PersoenlicheListen {
  gemerkt: string[];
  gefolgt: string[];
  ausgeblendet: Ausgeblendet;
}

/** Gemerkte Werke dieses Creators (in Merk-Reihenfolge) und ob die Person ihm folgt. */
export function rueckfrageZumAusblenden(
  listen: PersoenlicheListen,
  creatorId: string,
  werke: readonly Werk[],
): { gemerkteWerke: Werk[]; folgt: boolean } {
  const nachId = new Map(werke.map((w) => [w.id, w]));
  const gemerkteWerke = listen.gemerkt
    .map((id) => nachId.get(id))
    .filter((w): w is Werk => w !== undefined && w.creatorId === creatorId);
  return { gemerkteWerke, folgt: listen.gefolgt.includes(creatorId) };
}

/**
 * Blendet einen Creator aus. Folgen wird immer aufgehoben; gemerkte Werke nur bei gemerkteEntfernen = true.
 * Ein bestehender Tag der Ausblendung bleibt erhalten.
 */
export function ausblenden(
  listen: PersoenlicheListen,
  creatorId: string,
  tag: string,
  werke: readonly Werk[],
  gemerkteEntfernen: boolean,
): PersoenlicheListen {
  const vonCreator = new Set(werke.filter((w) => w.creatorId === creatorId).map((w) => w.id));
  return {
    gemerkt: gemerkteEntfernen ? listen.gemerkt.filter((id) => !vonCreator.has(id)) : [...listen.gemerkt],
    gefolgt: listen.gefolgt.filter((c) => c !== creatorId),
    ausgeblendet: { ...listen.ausgeblendet, [creatorId]: listen.ausgeblendet[creatorId] ?? tag },
  };
}

/** Hebt die Ausblendung auf. Gemerktes und Folgen kommen nicht von selbst zurück. */
export function wiederZeigen(ausgeblendet: Ausgeblendet, creatorId: string): Ausgeblendet {
  const { [creatorId]: _weg, ...rest } = ausgeblendet;
  return rest;
}

/** Schaltet Folgen um; wird dabei gefolgt, wird eine Ausblendung aufgehoben. */
export function folgenUmschalten(listen: PersoenlicheListen, creatorId: string): PersoenlicheListen {
  const gefolgt = umschalten(listen.gefolgt, creatorId);
  const folgtJetzt = gefolgt.includes(creatorId);
  return {
    gemerkt: [...listen.gemerkt],
    gefolgt,
    ausgeblendet: folgtJetzt ? wiederZeigen(listen.ausgeblendet, creatorId) : { ...listen.ausgeblendet },
  };
}

/**
 * Für die Engine: alle Creators, deren Ausblendung VOR diesem Tag gesetzt wurde, sortiert.
 * Eine heute gesetzte Ausblendung wirkt erst ab der nächsten Ausgabe, damit die heutige Ausgabe
 * den ganzen Tag gleich und nachrechenbar bleibt. Heute blendet die Oberfläche die Kacheln aus.
 */
export function ausgeblendetFuerZiehung(ausgeblendet: Ausgeblendet, datum: string): string[] {
  return Object.entries(ausgeblendet)
    .filter(([, tag]) => tag < datum)
    .map(([c]) => c)
    .sort();
}
