/**
 * Datentypen der Verteil-Engine.
 *
 * Wichtig: Ein Beitrag kennt bewusst KEINE Felder für Klicks, Wiedergabezeit,
 * Speicherungen, Likes oder Feedback. Die Engine kann solche Daten deshalb
 * gar nicht verwenden (Grundprinzip 9: Statistiken beeinflussen die Verteilung nicht).
 */

export type PoolName = "neu" | "wenigGezeigt" | "archiv" | "zufall";

export const POOL_NAMEN: readonly PoolName[] = ["neu", "wenigGezeigt", "archiv", "zufall"];

export type BeitragStatus = "aktiv" | "gesperrt" | "zurueckgezogen";

export interface Beitrag {
  /** Von der Quelle unabhängige Kennung bei Social TV */
  id: string;
  /** Haupt-Creator; nur er zählt für die Ziehung */
  creatorId: string;
  /** Veröffentlichungszeitpunkt als ISO-8601-Text */
  veroeffentlichtAm: string;
  /** 1 bis 3 Kategorien */
  kategorien: string[];
  /** Sprachcode, z. B. "de" */
  sprache: string;
  /** Bisherige Teaser-Ausspielungen, gezählt von der Engine selbst */
  ausspielungen: number;
  status: BeitragStatus;
}

/** Filter, die der Nutzer selbst setzt (F3: nur explizite Filter). */
export interface Nutzerfilter {
  sprachen?: string[];
  kategorien?: string[];
  /**
   * Creators, die diese Person mit «Diesen Creator mir nicht mehr zeigen» für sich ausgeblendet hat.
   * Gilt in allen Pools, auch im Zufalls-Pool. Die Engine erhält nur die Liste dieser einen Person,
   * nie eine Summe über alle Personen; die Ziehung für andere bleibt unberührt.
   */
  ausgeblendeteCreators?: string[];
}

export type FairnessEinheit = "creator" | "beitrag";

export interface Konfiguration {
  /** Anzahl Teaser pro Tagesausgabe (F8: endliche Ausgabe) */
  ausgabeGroesse: number;
  /** Anteile der Pools, Summe 1 */
  quoten: Record<PoolName, number>;
  /** Beiträge jünger als so viele Tage gelten als neu */
  neuTage: number;
  /** Beiträge älter als so viele Tage gehören zum Archiv */
  archivTage: number;
  /** Wie oft eine Person denselben Teaser höchstens sieht */
  maxAnsichtenProTeaser: number;
  /** F1 ist entschieden: "creator". "beitrag" existiert nur für Vergleichssimulationen. */
  fairnessEinheit: FairnessEinheit;
  /**
   * Optional: Wie viele Teaser eines Creators eine Person in 7 Tagen höchstens sieht.
   * Ist die Grenze überall erreicht, endet die Ausgabe früher, statt mit Vielproduzenten aufzufüllen.
   * Offene Produktentscheidung; nicht gesetzt = keine Grenze.
   */
  maxCreatorProPersonUndWoche?: number;
}

export const STANDARD_KONFIGURATION: Konfiguration = {
  ausgabeGroesse: 24,
  quoten: { neu: 0.4, wenigGezeigt: 0.3, archiv: 0.2, zufall: 0.1 },
  neuTage: 7,
  archivTage: 30,
  maxAnsichtenProTeaser: 2,
  fairnessEinheit: "creator",
};

export interface AusgabeAnfrage {
  nutzerId: string;
  /** Datum der Ausgabe, "YYYY-MM-DD" */
  datum: string;
  /** Geheimer Tageszufallswert; sein Hash wird vorab veröffentlicht */
  tagesSeed: string;
  filter: Nutzerfilter;
  /** Wie oft der Nutzer welchen Teaser schon gesehen hat (Beitrags-ID -> Anzahl) */
  gesehen: Record<string, number>;
  /** Teaser pro Creator, die der Nutzer in den letzten 7 Tagen gesehen hat (nur nötig mit Obergrenze) */
  creatorLetzte7Tage?: Record<string, number>;
}

/** Ein Eintrag im Ziehungsprotokoll: nachvollziehbar, warum dieser Teaser hier steht. */
export interface Ziehung {
  ziehungNr: number;
  /** Pool, der nach Quote gezogen wurde */
  gezogenerPool: PoolName;
  /** Pool, aus dem tatsächlich gezogen wurde (weicht ab, wenn der gezogene leer war) */
  verwendeterPool: PoolName;
  kandidatenCreators: number;
  creatorId: string;
  kandidatenBeitraege: number;
  beitragId: string;
  /** Endgültiger Platz im Raster (0-basiert), nach dem Mischen */
  platz: number;
}

export interface Ausgabe {
  nutzerId: string;
  datum: string;
  /** Beitrags-IDs in Rasterreihenfolge */
  beitragIds: string[];
  protokoll: Ziehung[];
}
