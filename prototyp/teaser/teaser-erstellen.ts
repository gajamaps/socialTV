#!/usr/bin/env node
/**
 * Teaser-Skript für Social TV: erzeugt aus einem Video den standardisierten 8-Sekunden-Teaser.
 *
 * Aufruf:
 *   node prototyp/teaser/teaser-erstellen.ts <eingabe> <startzeit> [ausgabe.mp4] [Optionen]
 *
 *   <eingabe>    Lokale Videodatei (oder alles, was ffmpeg lesen kann)
 *   <startzeit>  Beginn des Ausschnitts: Sekunden (83 oder 83.5) oder mm:ss oder hh:mm:ss
 *   [ausgabe]    Zieldatei, Standard: <eingabe>-teaser.mp4
 *                Daneben entsteht das Standbild mit gleichem Namen und Endung .jpg (Ruhebild der Kachel).
 *
 * Optionen:
 *   --breite 960     Breite der Kachel in Pixel; die Höhe folgt aus dem Format (Standard 960 × 540)
 *   --format 16:9    Kachelformat: 16:9 (Standard) oder 4:5
 *   --stumm          Ohne Tonspur ausgeben (der Teaser läuft im Raster ohnehin stumm)
 *
 * Regeln (Produktkonzept, Abschnitt 6):
 *   - Länge 8 Sekunden. Kürzere Werke werden ganz gezeigt. Reicht das Werk ab der Startzeit
 *     nicht für 8 Sekunden, rückt der Ausschnitt so weit nach vorne, dass er 8 Sekunden hat.
 *   - Einheitliche Kachel 16:9. Quer- und Hochformat werden ohne Zuschnitt eingepasst und auf
 *     neutralem Hintergrund zentriert (F2). Querformat füllt die Kachel, Hochformat steht schmal
 *     in der Mitte.
 *   - Standbild: das erste volle Bild nach dem Einblenden, als Ruhebild der Kachel.
 *   - Lautheit normalisiert auf -16 LUFS (EBU R128, gemessen in zwei Durchgängen), Spitzen
 *     höchstens -1,5 dBTP.
 *   - Einheitliches Ein- und Ausblenden von Bild und Ton (je 0,5 Sekunden), sonst keine Effekte.
 *   - Keine Änderung von Farbe, Tempo oder Bildausschnitt.
 *
 * Voraussetzung: ffmpeg und ffprobe im Suchpfad.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";

export const FORMATE = {
  "16:9": { breite: 16, hoehe: 9 },
  "4:5": { breite: 4, hoehe: 5 },
} as const;

export type Kachelformat = keyof typeof FORMATE;

export const TEASER = {
  laenge: 8,
  standardFormat: "16:9" as Kachelformat,
  standardBreite: 960,
  hintergrund: "0xEDEBE6", // ruhiges, warmes Hellgrau wie die Kacheln im Prototyp
  blende: 0.5,
  /** Zeitpunkt des Standbilds: direkt nach dem Einblenden */
  standbildNach: 0.6,
  lautheitLufs: -16,
  spitzeDbtp: -1.5,
  lautheitsumfang: 11,
} as const;

export interface TeaserOptionen {
  eingabe: string;
  start: number;
  ausgabe: string;
  breite: number;
  format: Kachelformat;
  stumm: boolean;
}

export interface TeaserErgebnis {
  ausgabe: string;
  standbild: string;
  start: number;
  laenge: number;
  breite: number;
  hoehe: number;
  mitTon: boolean;
}

/** "83", "83.5", "1:23", "01:01:23" → Sekunden */
export function zeitLesen(text: string): number {
  const teile = text.trim().split(":");
  if (teile.length > 3 || teile.some((t) => !/^\d+(\.\d+)?$/.test(t))) {
    throw new Error(`Startzeit nicht lesbar: «${text}». Erlaubt: 83, 83.5, 1:23 oder 0:01:23`);
  }
  return teile.reduce((summe, t) => summe * 60 + Number(t), 0);
}

/** Welcher Ausschnitt wird verwendet? Kürzere Werke ganz, sonst 8 Sekunden ab Start (höchstens bis zum Ende). */
export function ausschnittBerechnen(werkDauer: number, start: number): { start: number; laenge: number } {
  if (werkDauer <= TEASER.laenge) return { start: 0, laenge: werkDauer };
  const begrenzterStart = Math.min(Math.max(0, start), werkDauer - TEASER.laenge);
  return { start: begrenzterStart, laenge: TEASER.laenge };
}

/** Pfad des Standbilds: gleicher Name wie der Teaser, Endung .jpg */
export function standbildPfad(teaser: string): string {
  return teaser.replace(/\.[^./\\]+$/, "") + ".jpg";
}

/** Kachelgrösse im gewählten Format, beide Seiten gerade (für H.264 nötig). */
export function kachelGroesse(breite: number, format: Kachelformat = TEASER.standardFormat): { breite: number; hoehe: number } {
  const verhaeltnis = FORMATE[format];
  const b = Math.round(breite / 2) * 2;
  const h = Math.round((b * verhaeltnis.hoehe) / verhaeltnis.breite / 2) * 2;
  return { breite: b, hoehe: h };
}

function ausfuehren(befehl: string, argumente: string[]): { stdout: string; stderr: string } {
  const r = spawnSync(befehl, argumente, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw new Error(`${befehl} lässt sich nicht starten. Ist ffmpeg installiert? (${r.error.message})`);
  if (r.status !== 0) throw new Error(`${befehl} ist fehlgeschlagen:\n${r.stderr.split("\n").slice(-15).join("\n")}`);
  return { stdout: r.stdout, stderr: r.stderr };
}

interface Videoinfo {
  dauer: number;
  mitTon: boolean;
}

function videoUntersuchen(eingabe: string): Videoinfo {
  const { stdout } = ausfuehren("ffprobe", [
    "-v", "error", "-print_format", "json", "-show_format", "-show_streams", eingabe,
  ]);
  const info = JSON.parse(stdout) as {
    format: { duration?: string };
    streams: { codec_type: string; duration?: string }[];
  };
  const video = info.streams.find((s) => s.codec_type === "video");
  if (!video) throw new Error(`Keine Videospur in ${eingabe}`);
  const dauer = Number(info.format.duration ?? video.duration);
  if (!(dauer > 0)) throw new Error(`Dauer von ${eingabe} unbekannt`);
  return { dauer, mitTon: info.streams.some((s) => s.codec_type === "audio") };
}

interface Lautheitsmessung {
  input_i: string;
  input_tp: string;
  input_lra: string;
  input_thresh: string;
  target_offset: string;
}

function lautheitsFilter(messung?: Lautheitsmessung): string {
  const ziel = `I=${TEASER.lautheitLufs}:TP=${TEASER.spitzeDbtp}:LRA=${TEASER.lautheitsumfang}`;
  if (!messung) return `loudnorm=${ziel}:print_format=json`;
  return (
    `loudnorm=${ziel}:measured_I=${messung.input_i}:measured_TP=${messung.input_tp}` +
    `:measured_LRA=${messung.input_lra}:measured_thresh=${messung.input_thresh}` +
    `:offset=${messung.target_offset}:linear=true:print_format=summary`
  );
}

/** Durchgang 1: Lautheit des Ausschnitts messen. */
function lautheitMessen(eingabe: string, start: number, laenge: number): Lautheitsmessung | undefined {
  const { stderr } = ausfuehren("ffmpeg", [
    "-hide_banner", "-nostdin", "-ss", String(start), "-t", String(laenge), "-i", eingabe,
    "-vn", "-af", lautheitsFilter(), "-f", "null", "-",
  ]);
  const json = stderr.slice(stderr.lastIndexOf("{"), stderr.lastIndexOf("}") + 1);
  const messung = JSON.parse(json) as Lautheitsmessung;
  // Stille lässt sich nicht normalisieren
  if (!Number.isFinite(Number(messung.input_i))) return undefined;
  return messung;
}

export function teaserErstellen(optionen: TeaserOptionen): TeaserErgebnis {
  const info = videoUntersuchen(optionen.eingabe);
  const { start, laenge } = ausschnittBerechnen(info.dauer, optionen.start);
  const { breite, hoehe } = kachelGroesse(optionen.breite, optionen.format);
  const blende = Math.min(TEASER.blende, laenge / 4);
  const ausblendenAb = Math.max(0, laenge - blende).toFixed(3);
  const mitTon = info.mitTon && !optionen.stumm;

  const bild = [
    `scale=${breite}:${hoehe}:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos`,
    "setsar=1",
    `pad=${breite}:${hoehe}:(ow-iw)/2:(oh-ih)/2:color=${TEASER.hintergrund}`,
    `fade=t=in:st=0:d=${blende}`,
    `fade=t=out:st=${ausblendenAb}:d=${blende}`,
    "format=yuv420p",
  ].join(",");

  const argumente = [
    "-hide_banner", "-nostdin", "-y", "-ss", String(start), "-t", String(laenge), "-i", optionen.eingabe,
    "-map", "0:v:0", "-vf", bild,
    "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-profile:v", "high",
  ];

  if (mitTon) {
    const messung = lautheitMessen(optionen.eingabe, start, laenge);
    const ton = [
      ...(messung ? [lautheitsFilter(messung)] : []),
      `afade=t=in:st=0:d=${blende}`,
      `afade=t=out:st=${ausblendenAb}:d=${blende}`,
      "aresample=48000",
    ].join(",");
    argumente.push("-map", "0:a:0", "-af", ton, "-c:a", "aac", "-b:a", "96k", "-ac", "2");
  } else {
    argumente.push("-an");
  }
  argumente.push("-movflags", "+faststart", "-map_metadata", "-1", optionen.ausgabe);

  ausfuehren("ffmpeg", argumente);

  // Standbild aus dem fertigen Teaser: erstes volles Bild nach dem Einblenden
  const standbild = standbildPfad(optionen.ausgabe);
  const zeitpunkt = Math.min(TEASER.standbildNach, laenge / 2);
  ausfuehren("ffmpeg", [
    "-hide_banner", "-nostdin", "-y", "-ss", String(zeitpunkt), "-i", optionen.ausgabe,
    "-frames:v", "1", "-q:v", "4", standbild,
  ]);
  return { ausgabe: optionen.ausgabe, standbild, start, laenge, breite, hoehe, mitTon };
}

function hilfe(): never {
  console.log(
    "Aufruf: node teaser-erstellen.ts <eingabe> <startzeit> [ausgabe.mp4] [--breite 960] [--format 16:9|4:5] [--stumm]\n" +
      "Beispiel: node teaser-erstellen.ts film.mov 1:23 teaser/mein-film.mp4",
  );
  process.exit(1);
}

export function argumenteLesen(argv: string[]): TeaserOptionen {
  const frei: string[] = [];
  let breite: number = TEASER.standardBreite;
  let stumm = false;
  let format: Kachelformat = TEASER.standardFormat;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--stumm") stumm = true;
    else if (argv[i] === "--format") {
      const wert = argv[++i];
      if (!(wert in FORMATE)) hilfe();
      format = wert as Kachelformat;
    }
    else if (argv[i] === "--breite") breite = Number(argv[++i]);
    else if (argv[i] === "--hilfe" || argv[i] === "-h") hilfe();
    else frei.push(argv[i]);
  }
  if (frei.length < 2 || !(breite >= 64)) hilfe();
  const [eingabe, startText, ausgabeText] = frei;
  const ausgabe =
    ausgabeText ?? join(dirname(eingabe), `${basename(eingabe, extname(eingabe))}-teaser.mp4`);
  return { eingabe, start: zeitLesen(startText), ausgabe, breite, format, stumm };
}

if (import.meta.main) {
  try {
    const optionen = argumenteLesen(process.argv.slice(2));
    if (!/^[a-z]+:\/\//.test(optionen.eingabe) && !existsSync(optionen.eingabe)) {
      throw new Error(`Datei nicht gefunden: ${optionen.eingabe}`);
    }
    const e = teaserErstellen(optionen);
    console.log(
      `Teaser erstellt: ${e.ausgabe}\nStandbild:       ${e.standbild}\n` +
        `  Ausschnitt ab ${e.start.toFixed(1)} s, ${e.laenge.toFixed(1)} s lang, Kachel ${e.breite} × ${e.hoehe}, ` +
        (e.mitTon ? `Ton normalisiert auf ${TEASER.lautheitLufs} LUFS` : "ohne Ton"),
    );
  } catch (fehler) {
    console.error(`Fehler: ${(fehler as Error).message}`);
    process.exit(1);
  }
}
