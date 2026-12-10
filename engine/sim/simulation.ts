/**
 * Simulation: Wie verteilt sich die Sendezeit über einen Monat?
 *
 * Szenario (Annahmen, frei änderbar):
 *  - 200 Creators: 10 Vielproduzenten mit je 30 Werken, 190 mit 1 bis 3 Werken
 *  - Werke über die letzten 60 Tage verteilt veröffentlicht
 *  - 500 Mitglieder holen täglich ihre Tagesausgabe (24 Teaser), 30 Tage lang
 *
 * Verglichen werden: Ziehung pro Creator, dieselbe mit Wochen-Obergrenze pro Creator, und Ziehung pro Beitrag.
 *
 * Aufruf: node sim/simulation.ts
 */
import { ausgabeErstellen, STANDARD_KONFIGURATION } from "../src/index.ts";
import type { Beitrag, Konfiguration } from "../src/index.ts";
import { Zufallsstrom } from "../src/zufall.ts";

const START = Date.parse("2026-11-01T00:00:00Z");
const TAGE = 30;
const MITGLIEDER = 500;

function katalogErstellen(): Beitrag[] {
  const z = new Zufallsstrom("sim-katalog", "katalog");
  const beitraege: Beitrag[] = [];
  let nr = 0;
  for (let c = 0; c < 200; c++) {
    const viel = c < 10;
    const anzahl = viel ? 30 : 1 + z.ganzzahl(3);
    for (let i = 0; i < anzahl; i++) {
      const tageVorStart = z.ganzzahl(60);
      beitraege.push({
        id: `w${String(nr++).padStart(5, "0")}`,
        creatorId: `${viel ? "viel" : "c"}${String(c).padStart(3, "0")}`,
        veroeffentlichtAm: new Date(START - tageVorStart * 86400000).toISOString(),
        kategorien: [["dokumentation", "kurzfilm", "handwerk"][z.ganzzahl(3)]],
        sprache: "de",
        ausspielungen: 0,
        status: "aktiv",
      });
    }
  }
  return beitraege;
}

function gini(werte: number[]): number {
  const s = [...werte].sort((a, b) => a - b);
  const n = s.length;
  const summe = s.reduce((a, b) => a + b, 0);
  if (summe === 0) return 0;
  let gewichtet = 0;
  s.forEach((w, i) => (gewichtet += (i + 1) * w));
  return (2 * gewichtet) / (n * summe) - (n + 1) / n;
}

function simulieren(name: string, konfig: Konfiguration) {
  const beitraege = katalogErstellen();
  const gesehen: Record<string, number>[] = Array.from({ length: MITGLIEDER }, () => ({}));
  // Pro Person: Teaser pro Creator an den letzten 7 Tagen (Ringpuffer)
  const verlauf: Map<string, number>[][] = Array.from({ length: MITGLIEDER }, () =>
    Array.from({ length: 7 }, () => new Map<string, number>()),
  );

  const creatorVon = new Map(beitraege.map((b) => [b.id, b.creatorId]));
  const erreicht = new Map<string, Set<number>>();
  let ausgabenGesamt = 0;
  let teaserGesamt = 0;

  for (let tag = 0; tag < TAGE; tag++) {
    const datum = new Date(START + tag * 86400000).toISOString().slice(0, 10);
    const ausspielungenHeute = new Map<string, number>();
    for (let u = 0; u < MITGLIEDER; u++) {
      const heute = verlauf[u][tag % 7];
      heute.clear();
      const creatorLetzte7Tage: Record<string, number> = {};
      for (const tagMap of verlauf[u]) for (const [c, n] of tagMap) creatorLetzte7Tage[c] = (creatorLetzte7Tage[c] ?? 0) + n;
      const a = ausgabeErstellen(
        { nutzerId: `u${u}`, datum, tagesSeed: `seed-${datum}`, filter: {}, gesehen: gesehen[u], creatorLetzte7Tage },
        beitraege,
        konfig,
      );
      ausgabenGesamt++;
      teaserGesamt += a.beitragIds.length;
      for (const id of a.beitragIds) {
        gesehen[u][id] = (gesehen[u][id] ?? 0) + 1;
        ausspielungenHeute.set(id, (ausspielungenHeute.get(id) ?? 0) + 1);
        const c = creatorVon.get(id)!;
        heute.set(c, (heute.get(c) ?? 0) + 1);
        if (!erreicht.has(c)) erreicht.set(c, new Set());
        erreicht.get(c)!.add(u);
      }
    }
    // Zähler werden am Tagesende fortgeschrieben (wie im Betrieb)
    for (const b of beitraege) b.ausspielungen += ausspielungenHeute.get(b.id) ?? 0;
  }

  const proCreator = new Map<string, number>();
  for (const b of beitraege) proCreator.set(b.creatorId, (proCreator.get(b.creatorId) ?? 0) + b.ausspielungen);
  const viel = [...proCreator].filter(([c]) => c.startsWith("viel")).map(([, v]) => v);
  const andere = [...proCreator].filter(([c]) => !c.startsWith("viel")).map(([, v]) => v);
  const schnitt = (x: number[]) => Math.round(x.reduce((a, b) => a + b, 0) / x.length);
  const ohneSendezeit = [...proCreator.values()].filter((v) => v === 0).length;
  const reichweite = (praefix: (c: string) => boolean) => {
    const werte = [...proCreator.keys()].filter(praefix).map((c) => (erreicht.get(c)?.size ?? 0) / MITGLIEDER);
    return Math.round((100 * werte.reduce((a, b) => a + b, 0)) / werte.length);
  };
  const werkeViel = beitraege.filter((b) => b.creatorId.startsWith("viel"));
  const werkeAndere = beitraege.filter((b) => !b.creatorId.startsWith("viel"));

  return {
    name,
    vielproduzentSchnitt: schnitt(viel),
    andereSchnitt: schnitt(andere),
    andereMin: Math.min(...andere),
    andereMax: Math.max(...andere),
    proWerkViel: schnitt(werkeViel.map((b) => b.ausspielungen)),
    proWerkAndere: schnitt(werkeAndere.map((b) => b.ausspielungen)),
    reichweiteViel: reichweite((c) => c.startsWith("viel")),
    reichweiteAndere: reichweite((c) => !c.startsWith("viel")),
    gini: gini([...proCreator.values()]).toFixed(3),
    creatorsOhneSendezeit: ohneSendezeit,
    teaserProAusgabe: (teaserGesamt / ausgabenGesamt).toFixed(1),
  };
}

console.log(`Simulation: 200 Creators, ${MITGLIEDER} Mitglieder, ${TAGE} Tage, 24 Teaser pro Ausgabe\n`);
const varianten: [string, Konfiguration][] = [
  ["Ziehung pro Creator (entschieden, F1)", STANDARD_KONFIGURATION],
  ["Ziehung pro Creator + höchstens 2 Teaser pro Creator, Person und Woche", { ...STANDARD_KONFIGURATION, maxCreatorProPersonUndWoche: 2 }],
  ["Zum Vergleich: Ziehung pro Beitrag", { ...STANDARD_KONFIGURATION, fairnessEinheit: "beitrag" }],
];
for (const [name, konfig] of varianten) {
  const r = simulieren(name, konfig);
  console.log(r.name);
  console.log(`  Teaser-Ausspielungen pro Vielproduzent (30 Werke): ${r.vielproduzentSchnitt}`);
  console.log(`  Teaser-Ausspielungen pro anderem Creator (1-3 Werke): ${r.andereSchnitt} (min ${r.andereMin}, max ${r.andereMax})`);
  console.log(`  Ausspielungen pro Werk: Vielproduzent ${r.proWerkViel}, andere ${r.proWerkAndere}`);
  console.log(`  Reichweite (Anteil Mitglieder, die den Creator mindestens einmal sahen): Vielproduzent ${r.reichweiteViel} %, andere ${r.reichweiteAndere} %`);
  console.log(`  Gini-Koeffizient über alle Creators: ${r.gini} (0 = völlig gleich)`);
  console.log(`  Creators ohne jede Sendezeit: ${r.creatorsOhneSendezeit}`);
  console.log(`  Teaser pro Ausgabe im Schnitt: ${r.teaserProAusgabe}\n`);
}
