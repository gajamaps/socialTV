/**
 * Katalog: liest prototyp/katalog.json und übersetzt die Werke in Beiträge für die Verteil-Engine.
 *
 * Die Engine erhält nur die Felder, die sie kennen darf (Kennung, Creator, Datum, Kategorien,
 * Sprache, Ausspielungen, Status). Titel, Link, Teaser und Lizenz bleiben in der App.
 */
import type { Beitrag } from "../../engine/src/index.ts";

export type Quelle = "vimeo" | "peertube";

/** Ein Werk, wie es in katalog.json steht. */
export interface KatalogWerk {
  id?: string;
  titel: string;
  creator: string;
  quelle: Quelle;
  link: string;
  /** Eine Kategorie oder bis zu drei */
  kategorie: string | string[];
  /** Sprachcode, z. B. "de"; "zxx" = ohne Sprache */
  sprache: string;
  /** Aufnahme bei Social TV: "2026-12-01" oder (für Platzhalter) "vor 12 Tagen" */
  datum: string;
  /** Beginn des Teasers: Sekunden oder "1:23" */
  teaserStart: string | number;
  /** Laufzeit in Sekunden (füllt `katalog-pruefen.ts --ergaenzen` automatisch) */
  dauer?: number;
  /** "quer" oder "hoch", für die Grösse des Players */
  format?: "quer" | "hoch";
  /** Pfad zur Teaser-Datei, relativ zu prototyp/ */
  teaser?: string;
  /** Nur im Prototyp: simulierte bisherige Teaser-Ausspielungen (für den Pool «wenig gezeigt») */
  ausspielungen?: number;
  platzhalter?: boolean;
  lizenz?: string;
  quellenangabe?: string;
}

export interface Katalog {
  hinweis?: string;
  kategorien: Record<string, string>;
  sprachen: Record<string, string>;
  werke: KatalogWerk[];
}

/** Ein Werk, fertig aufbereitet für die App. */
export interface Werk {
  id: string;
  creatorId: string;
  titel: string;
  creator: string;
  quelle: Quelle;
  link: string;
  kategorien: string[];
  sprache: string;
  /** ISO-Datum der Aufnahme */
  datum: string;
  teaserStart: number;
  dauer?: number;
  format: "quer" | "hoch";
  teaser?: string;
  /** Ruhebild der Kachel: erstes volles Bild des Teasers, gleicher Name mit Endung .jpg */
  standbild?: string;
  ausspielungen: number;
  platzhalter: boolean;
  lizenz?: string;
  quellenangabe?: string;
}

const TAG_MS = 86_400_000;

/** Kleinbuchstaben, nur a-z, 0-9 und Bindestrich. */
export function kennung(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function zeitInSekunden(wert: string | number): number {
  if (typeof wert === "number") return wert;
  return wert.split(":").reduce((summe, teil) => summe * 60 + Number(teil), 0);
}

/** "2026-12-01" bleibt; "vor 12 Tagen" wird relativ zum Bezugstag (YYYY-MM-DD) aufgelöst. */
export function datumAufloesen(datum: string, bezugstag: string): string {
  const relativ = /^vor (\d+) Tag(?:en)?$/.exec(datum.trim());
  if (relativ) {
    const ms = Date.parse(`${bezugstag}T00:00:00Z`) - Number(relativ[1]) * TAG_MS;
    return new Date(ms).toISOString().slice(0, 10);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum.trim())) {
    throw new Error(`Datum nicht lesbar: «${datum}». Erlaubt: 2026-12-01 oder «vor 12 Tagen».`);
  }
  return datum.trim();
}

/** Kennung aus der Quelle: vimeo-12345 oder peertube-<server>-<videokennung>. */
export function kennungAusLink(quelle: Quelle, link: string): string {
  const url = new URL(link);
  const teile = url.pathname.split("/").filter(Boolean);
  if (quelle === "vimeo") {
    const nummer = teile.find((t) => /^\d+$/.test(t));
    return `vimeo-${nummer ?? kennung(url.pathname)}`;
  }
  return `peertube-${kennung(url.hostname)}-${kennung(teile.at(-1) ?? "").slice(0, 12)}`;
}

/** Bereitet den Katalog auf. `bezugstag` ist der echte heutige Tag (für «vor N Tagen»). */
/** Pfad des Standbilds zu einem Teaser: gleicher Name, Endung .jpg (so legt es das Teaser-Skript an). */
export function standbildVon(teaser: string): string {
  return teaser.replace(/\.[^./]+$/, "") + ".jpg";
}

export function werkeAufbereiten(katalog: Katalog, bezugstag: string): Werk[] {
  const gesehen = new Set<string>();
  return katalog.werke.map((w) => {
    const id = w.id ?? kennungAusLink(w.quelle, w.link);
    if (gesehen.has(id)) throw new Error(`Kennung doppelt im Katalog: ${id}`);
    gesehen.add(id);
    return {
      id,
      creatorId: kennung(w.creator),
      titel: w.titel,
      creator: w.creator,
      quelle: w.quelle,
      link: w.link,
      kategorien: Array.isArray(w.kategorie) ? w.kategorie : [w.kategorie],
      sprache: w.sprache,
      datum: datumAufloesen(w.datum, bezugstag),
      teaserStart: zeitInSekunden(w.teaserStart),
      dauer: w.dauer,
      format: w.format ?? "quer",
      teaser: w.teaser,
      standbild: w.teaser ? standbildVon(w.teaser) : undefined,
      ausspielungen: w.ausspielungen ?? 0,
      platzhalter: w.platzhalter ?? false,
      lizenz: w.lizenz,
      quellenangabe: w.quellenangabe,
    };
  });
}

/** Nur diese Felder sieht die Verteil-Engine. */
export function alsBeitrag(w: Werk): Beitrag {
  return {
    id: w.id,
    creatorId: w.creatorId,
    veroeffentlichtAm: `${w.datum}T00:00:00.000Z`,
    kategorien: w.kategorien,
    sprache: w.sprache,
    ausspielungen: w.ausspielungen,
    status: "aktiv",
  };
}
