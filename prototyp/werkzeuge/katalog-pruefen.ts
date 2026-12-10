#!/usr/bin/env node
/**
 * Prüft prototyp/katalog.json.
 *
 *   node prototyp/werkzeuge/katalog-pruefen.ts              Form prüfen (ohne Internet)
 *   node prototyp/werkzeuge/katalog-pruefen.ts --online     zusätzlich jeden Link bei Vimeo bzw. PeerTube abfragen
 *   node prototyp/werkzeuge/katalog-pruefen.ts --ergaenzen  wie --online, fehlende Dauer und Format eintragen
 *
 * Geprüft wird: Pflichtfelder, erlaubte Quellen (nur Vimeo und PeerTube, F15), bekannte Kategorien
 * und Sprachen, lesbares Datum und Startzeit, vorhandene Teaser-Datei und die Titelregeln aus dem
 * Konzept (sachlich, höchstens 60 Zeichen, keine Wörter in Grossbuchstaben, keine Emojis).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { datumAufloesen, kennungAusLink, standbildVon, werkeAufbereiten, zeitInSekunden } from "../app/katalog.ts";
import type { Katalog, KatalogWerk } from "../app/katalog.ts";

const PROTOTYP = resolve(import.meta.dirname, "..");

export interface Befund {
  werk: string;
  art: "Fehler" | "Hinweis";
  text: string;
}

export function titelPruefen(titel: string): string[] {
  const probleme: string[] = [];
  if (titel.length > 60) probleme.push(`Titel hat ${titel.length} Zeichen, erlaubt sind 60`);
  const laut = titel.match(/\b[A-ZÄÖÜ]{3,}\b/g);
  if (laut) probleme.push(`Titel enthält Wörter in Grossbuchstaben: ${laut.join(", ")}`);
  if (/\p{Extended_Pictographic}/u.test(titel)) probleme.push("Titel enthält Emojis");
  if (/!{2,}|\?{2,}/.test(titel)) probleme.push("Titel enthält mehrfache Satzzeichen");
  return probleme;
}

/** Prüfungen ohne Internet. */
export function formPruefen(katalog: Katalog, prototypOrdner = PROTOTYP): Befund[] {
  const befunde: Befund[] = [];
  if (!katalog || !Array.isArray(katalog.werke)) {
    return [{ werk: "Katalog", art: "Fehler", text: "Es fehlt die Liste «werke»" }];
  }
  const heute = new Date().toISOString().slice(0, 10);
  katalog.werke.forEach((w: KatalogWerk, i) => {
    const name = w?.titel ? `«${w.titel}»` : `Werk Nr. ${i + 1}`;
    const fehler = (text: string) => befunde.push({ werk: name, art: "Fehler", text });
    const hinweis = (text: string) => befunde.push({ werk: name, art: "Hinweis", text });

    for (const feld of ["titel", "creator", "quelle", "link", "kategorie", "sprache", "datum", "teaserStart"] as const) {
      if (w[feld] === undefined || w[feld] === "") fehler(`Feld «${feld}» fehlt`);
    }
    if (w.titel) for (const p of titelPruefen(w.titel)) fehler(p);

    if (w.quelle !== "vimeo" && w.quelle !== "peertube") {
      fehler(`Quelle «${w.quelle}» ist nicht erlaubt. Im MVP nur «vimeo» oder «peertube» (F15).`);
    }
    if (w.link) {
      try {
        const url = new URL(w.link);
        if (/(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(url.hostname)) fehler("YouTube ist im MVP nicht zugelassen (F15)");
        else if (w.quelle === "vimeo" && !/(^|\.)vimeo\.com$/.test(url.hostname)) fehler("Link führt nicht zu vimeo.com");
        else if (w.quelle === "vimeo" && !/\/\d+/.test(url.pathname)) fehler("Im Vimeo-Link fehlt die Videonummer");
        else if (w.quelle === "peertube" && !/\/(w|videos\/watch|videos\/embed)\/[\w-]+/.test(url.pathname)) {
          fehler("PeerTube-Link hat nicht die Form https://server/w/… oder https://server/videos/watch/…");
        }
        if (w.quelle === "vimeo" || w.quelle === "peertube") kennungAusLink(w.quelle, w.link);
      } catch {
        fehler(`Link ist keine gültige Adresse: ${w.link}`);
      }
    }

    const kategorien = Array.isArray(w.kategorie) ? w.kategorie : w.kategorie ? [w.kategorie] : [];
    if (kategorien.length > 3) fehler("Höchstens 3 Kategorien");
    for (const k of kategorien) {
      if (!katalog.kategorien?.[k]) fehler(`Kategorie «${k}» ist oben unter «kategorien» nicht aufgeführt`);
    }
    if (w.sprache && !katalog.sprachen?.[w.sprache]) {
      fehler(`Sprache «${w.sprache}» ist oben unter «sprachen» nicht aufgeführt`);
    }

    if (w.datum) {
      try {
        if (datumAufloesen(w.datum, heute) > heute) hinweis("Datum liegt in der Zukunft; das Werk erscheint erst dann");
      } catch (e) {
        fehler((e as Error).message);
      }
    }
    if (w.teaserStart !== undefined) {
      const s = zeitInSekunden(w.teaserStart);
      if (!Number.isFinite(s) || s < 0) fehler(`Teaser-Startzeit nicht lesbar: «${w.teaserStart}»`);
      else if (w.dauer && s >= w.dauer) fehler(`Teaser-Start ${w.teaserStart} liegt hinter dem Ende des Werks`);
    }
    if (w.teaser && !existsSync(join(prototypOrdner, w.teaser))) fehler(`Teaser-Datei fehlt: ${w.teaser}`);
    else if (w.teaser && !existsSync(join(prototypOrdner, standbildVon(w.teaser)))) {
      fehler(`Standbild fehlt: ${standbildVon(w.teaser)} (entsteht mit dem Teaser-Skript)`);
    }
    if (!w.teaser) hinweis("Kein Teaser: Die Kachel zeigt nur den Titel");
    if (!w.dauer) hinweis("Dauer fehlt (mit --ergaenzen automatisch eintragen)");
    if (w.platzhalter && (!w.lizenz || !w.quellenangabe)) fehler("Platzhalter brauchen Lizenz und Quellenangabe");
  });

  try {
    werkeAufbereiten(katalog, heute);
  } catch (e) {
    befunde.push({ werk: "Katalog", art: "Fehler", text: (e as Error).message });
  }
  return befunde;
}

interface Abfrage {
  titel?: string;
  urheber?: string;
  dauer?: number;
  format?: "quer" | "hoch";
  lizenz?: string;
}

async function abfragen(w: KatalogWerk): Promise<Abfrage> {
  if (w.quelle === "vimeo") {
    const r = await fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(w.link)}`);
    if (r.status === 404) throw new Error("bei Vimeo nicht gefunden");
    if (r.status === 403) throw new Error("Vimeo erlaubt das Einbetten nicht (Datenschutz-Einstellung des Videos)");
    if (!r.ok) throw new Error(`Vimeo antwortet mit ${r.status}`);
    const d = (await r.json()) as { title: string; author_name: string; duration: number; width: number; height: number };
    return { titel: d.title, urheber: d.author_name, dauer: d.duration, format: d.height > d.width ? "hoch" : "quer" };
  }
  const url = new URL(w.link);
  const kennung = url.pathname.split("/").filter(Boolean).at(-1);
  const r = await fetch(`${url.origin}/api/v1/videos/${kennung}`);
  if (!r.ok) throw new Error(`PeerTube-Server antwortet mit ${r.status}`);
  const d = (await r.json()) as {
    name: string; duration: number; aspectRatio?: number; account: { displayName: string };
    licence?: { label: string }; privacy?: { id: number; label: string };
  };
  if (d.privacy && d.privacy.id !== 1 && d.privacy.id !== 2) throw new Error(`Video ist nicht öffentlich (${d.privacy.label})`);
  return {
    titel: d.name,
    urheber: d.account.displayName,
    dauer: d.duration,
    format: d.aspectRatio && d.aspectRatio < 1 ? "hoch" : d.aspectRatio ? "quer" : undefined,
    lizenz: d.licence?.label,
  };
}

async function hauptprogramm() {
  const online = process.argv.includes("--online") || process.argv.includes("--ergaenzen");
  const ergaenzen = process.argv.includes("--ergaenzen");
  const pfad = join(PROTOTYP, "katalog.json");
  let katalog: Katalog;
  try {
    katalog = JSON.parse(readFileSync(pfad, "utf8")) as Katalog;
  } catch (e) {
    console.error(`katalog.json ist kein gültiges JSON: ${(e as Error).message}`);
    process.exit(1);
  }

  const befunde = formPruefen(katalog);
  let geaendert = 0;

  if (online) {
    console.log(`Frage ${katalog.werke.length} Links ab …`);
    for (const w of katalog.werke) {
      if (w.quelle !== "vimeo" && w.quelle !== "peertube") continue;
      try {
        const a = await abfragen(w);
        console.log(`  ok  ${w.titel}  (${a.urheber ?? "?"}, ${a.dauer ?? "?"} s${a.lizenz ? `, ${a.lizenz}` : ""})`);
        if (w.dauer && a.dauer && Math.abs(w.dauer - a.dauer) > 2) {
          befunde.push({ werk: `«${w.titel}»`, art: "Hinweis", text: `Dauer im Katalog ${w.dauer} s, bei der Quelle ${a.dauer} s` });
        }
        if (ergaenzen) {
          if (!w.dauer && a.dauer) { w.dauer = a.dauer; geaendert++; }
          if (!w.format && a.format) { w.format = a.format; geaendert++; }
        }
      } catch (e) {
        befunde.push({ werk: `«${w.titel}»`, art: "Fehler", text: `Link: ${(e as Error).message}` });
      }
    }
  }

  if (ergaenzen && geaendert) {
    writeFileSync(pfad, `${JSON.stringify(katalog, null, 2)}\n`);
    console.log(`${geaendert} Angaben ergänzt und in katalog.json gespeichert.`);
  }

  const fehler = befunde.filter((b) => b.art === "Fehler");
  const hinweise = befunde.filter((b) => b.art === "Hinweis");
  for (const b of [...fehler, ...hinweise]) console.log(`${b.art === "Fehler" ? "FEHLER " : "Hinweis"}  ${b.werk}: ${b.text}`);
  console.log(`\n${katalog.werke.length} Werke · ${fehler.length} Fehler · ${hinweise.length} Hinweise`);
  process.exit(fehler.length ? 1 : 0);
}

if (import.meta.main) hauptprogramm();
