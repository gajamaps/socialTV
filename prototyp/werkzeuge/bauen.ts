#!/usr/bin/env node
/**
 * Baut den Prototyp zu einer statischen Website (für GitHub Pages oder jeden anderen Webspace).
 *
 *   node prototyp/werkzeuge/bauen.ts [zielordner]     Standard: prototyp/_site
 *
 * Was passiert: Ab app/main.ts (und dem Service Worker sw.ts) werden alle importierten
 * TypeScript-Dateien gesammelt, auch die der Verteil-Engine. Node entfernt die Typangaben (eingebaut,
 * ohne zusätzliche Pakete); die Importe zeigen danach auf .js-Dateien. Dazu kommen index.html, Stil,
 * Manifest, Icons, Schriften, Katalog und Teaser.
 * Es wird nichts gebündelt oder verkleinert: Der ausgelieferte Code ist lesbar und prüfbar.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { standbildVon } from "../app/katalog.ts";

const PROTOTYP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ENGINE = resolve(PROTOTYP, "../engine/src");

/** Wohin eine Quelldatei im Ziel kommt. */
function zielPfad(quelle: string, ziel: string): string {
  const js = quelle.replace(/\.ts$/, ".js");
  if (js.startsWith(ENGINE + sep)) return join(ziel, "engine", relative(ENGINE, js));
  if (js.startsWith(PROTOTYP + sep)) return join(ziel, relative(PROTOTYP, js));
  throw new Error(`Datei ausserhalb von prototyp/ und engine/src: ${quelle}`);
}

const IMPORT = /(\bfrom\s*|\bimport\s*\(?\s*)(["'])(\.{1,2}\/[^"']+)\2/g;

// Die eingebaute Typentfernung gilt in Node 22 noch als «experimentell» und meldet das bei jedem Aufruf.
// Für dieses Skript ist sie stabil genug; die Meldung wird deshalb unterdrückt.
const warnen = process.emitWarning.bind(process);
process.emitWarning = ((warnung: string | Error, ...rest: unknown[]) => {
  if (String(warnung).includes("stripTypeScriptTypes")) return;
  (warnen as (...a: unknown[]) => void)(warnung, ...rest);
}) as typeof process.emitWarning;

export function bauen(ziel = join(PROTOTYP, "_site")): { dateien: string[] } {
  rmSync(ziel, { recursive: true, force: true });
  mkdirSync(ziel, { recursive: true });
  const dateien: string[] = [];

  // 1. TypeScript: alle relativen Importe ab main.ts verfolgen
  const offen = [join(PROTOTYP, "app/main.ts"), join(PROTOTYP, "sw.ts")];
  const erledigt = new Set<string>();
  while (offen.length) {
    const datei = offen.pop()!;
    if (erledigt.has(datei)) continue;
    erledigt.add(datei);
    const ts = readFileSync(datei, "utf8");
    let js = stripTypeScriptTypes(ts, { mode: "strip" });
    const zielDatei = zielPfad(datei, ziel);
    js = js.replace(IMPORT, (_, vor: string, q: string, pfad: string) => {
      const quelle = resolve(dirname(datei), pfad);
      if (!quelle.endsWith(".ts")) throw new Error(`Import ohne .ts-Endung in ${datei}: ${pfad}`);
      if (!existsSync(quelle)) throw new Error(`Import nicht gefunden in ${datei}: ${pfad}`);
      offen.push(quelle);
      let neu = relative(dirname(zielDatei), zielPfad(quelle, ziel)).split(sep).join("/");
      if (!neu.startsWith(".")) neu = `./${neu}`;
      return `${vor}${q}${neu}${q}`;
    });
    if (/from\s*["']node:/.test(js)) throw new Error(`${datei} braucht ein Node-Modul und läuft so nicht im Browser`);
    mkdirSync(dirname(zielDatei), { recursive: true });
    writeFileSync(zielDatei, js);
    dateien.push(relative(ziel, zielDatei));
  }

  // 2. Statische Dateien
  const kopieren = (rel: string) => {
    mkdirSync(dirname(join(ziel, rel)), { recursive: true });
    copyFileSync(join(PROTOTYP, rel), join(ziel, rel));
    dateien.push(rel);
  };
  kopieren("index.html");
  kopieren("app/stil.css");
  kopieren("katalog.json");
  kopieren("manifest.webmanifest");
  for (const f of readdirSync(join(PROTOTYP, "icons"))) if (/\.png$/i.test(f)) kopieren(`icons/${f}`);
  for (const f of readdirSync(join(PROTOTYP, "schrift"))) if (/\.(woff2|txt)$/i.test(f)) kopieren(`schrift/${f}`);
  const teaserOrdner = join(PROTOTYP, "teaser");
  for (const f of readdirSync(teaserOrdner)) if (/\.(mp4|webm|jpg)$/i.test(f)) kopieren(`teaser/${f}`);

  // 3. Fehlende Teaser früh melden
  const katalog = JSON.parse(readFileSync(join(PROTOTYP, "katalog.json"), "utf8")) as { werke: { teaser?: string }[] };
  for (const w of katalog.werke) {
    if (w.teaser && !existsSync(join(PROTOTYP, w.teaser))) throw new Error(`Teaser-Datei fehlt: ${w.teaser}`);
    if (w.teaser && !existsSync(join(PROTOTYP, standbildVon(w.teaser)))) {
      throw new Error(`Standbild fehlt: ${standbildVon(w.teaser)}`);
    }
  }

  writeFileSync(join(ziel, ".nojekyll"), "");
  return { dateien };
}

if (import.meta.main) {
  const ziel = process.argv[2] ? resolve(process.argv[2]) : undefined;
  const { dateien } = bauen(ziel);
  console.log(`Gebaut: ${dateien.length} Dateien in ${relative(process.cwd(), ziel ?? join(PROTOTYP, "_site")) || "."}`);
}
