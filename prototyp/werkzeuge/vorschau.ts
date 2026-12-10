#!/usr/bin/env node
/**
 * Lokale Vorschau: baut den Prototyp und startet einen kleinen Webserver.
 *
 *   node prototyp/werkzeuge/vorschau.ts [port]      Standard-Port 8080
 *
 * Das Handy im selben WLAN öffnet die angezeigte Adresse (http://192.168.…:8080).
 * Der Server beherrscht Range-Anfragen, die Safari auf dem iPhone für Videos braucht.
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { networkInterfaces } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { bauen } from "./bauen.ts";

const TYPEN: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

const port = Number(process.argv[2] ?? 8080);
const wurzel = resolve(import.meta.dirname, "../_site");
bauen(wurzel);

createServer((anfrage, antwort) => {
  const pfad = normalize(decodeURIComponent(new URL(anfrage.url ?? "/", "http://x").pathname));
  let datei = join(wurzel, pfad);
  if (!datei.startsWith(wurzel)) return antwort.writeHead(403).end();
  if (existsSync(datei) && statSync(datei).isDirectory()) datei = join(datei, "index.html");
  if (!existsSync(datei)) return antwort.writeHead(404).end("Nicht gefunden");

  const groesse = statSync(datei).size;
  const kopf = { "Content-Type": TYPEN[extname(datei)] ?? "application/octet-stream", "Accept-Ranges": "bytes", "Cache-Control": "no-cache" };
  const bereich = /bytes=(\d*)-(\d*)/.exec(anfrage.headers.range ?? "");
  if (bereich) {
    const start = bereich[1] ? Number(bereich[1]) : groesse - Number(bereich[2]);
    const ende = bereich[1] && bereich[2] ? Number(bereich[2]) : groesse - 1;
    antwort.writeHead(206, { ...kopf, "Content-Range": `bytes ${start}-${ende}/${groesse}`, "Content-Length": ende - start + 1 });
    createReadStream(datei, { start, end: ende }).pipe(antwort);
  } else {
    antwort.writeHead(200, { ...kopf, "Content-Length": groesse });
    createReadStream(datei).pipe(antwort);
  }
}).listen(port, "0.0.0.0", () => {
  console.log(`Prototyp läuft:\n  auf diesem Gerät:  http://localhost:${port}/`);
  for (const liste of Object.values(networkInterfaces())) {
    for (const a of liste ?? []) {
      if (a.family === "IPv4" && !a.internal) console.log(`  im WLAN (Handy):   http://${a.address}:${port}/`);
    }
  }
  console.log("Beenden mit Ctrl+C.");
});
