import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ausgabeErstellen,
  ausgabePruefen,
  poolsBilden,
  STANDARD_KONFIGURATION,
  verpflichtung,
} from "../src/index.ts";
import type { AusgabeAnfrage, Beitrag } from "../src/index.ts";
import { beitrag, HEUTE, tageZurueck } from "./hilfen.ts";

const SEED = "test-seed-2026-12-10";

function anfrage(teil: Partial<AusgabeAnfrage> = {}): AusgabeAnfrage {
  return { nutzerId: "u1", datum: HEUTE, tagesSeed: SEED, filter: {}, gesehen: {}, ...teil };
}

function vieleBeitraege(anzahl: number): Beitrag[] {
  return Array.from({ length: anzahl }, (_, i) =>
    beitrag({ creatorId: `c${i}`, veroeffentlichtAm: tageZurueck(i % 60) }),
  );
}

describe("Ausgabe", () => {
  it("ist deterministisch: gleiche Eingaben, gleiche Ausgabe", () => {
    const b = vieleBeitraege(100);
    assert.deepEqual(ausgabeErstellen(anfrage(), b), ausgabeErstellen(anfrage(), b));
  });

  it("unterscheidet sich zwischen Personen", () => {
    const b = vieleBeitraege(100);
    const a1 = ausgabeErstellen(anfrage({ nutzerId: "u1" }), b);
    const a2 = ausgabeErstellen(anfrage({ nutzerId: "u2" }), b);
    assert.notDeepEqual(a1.beitragIds, a2.beitragIds);
  });

  it("ist endlich: höchstens 24 Teaser, keine Doppelten", () => {
    const a = ausgabeErstellen(anfrage(), vieleBeitraege(200));
    assert.equal(a.beitragIds.length, STANDARD_KONFIGURATION.ausgabeGroesse);
    assert.equal(new Set(a.beitragIds).size, a.beitragIds.length);
  });

  it("endet früher, wenn nicht genug Beiträge da sind", () => {
    const a = ausgabeErstellen(anfrage(), vieleBeitraege(5));
    assert.equal(a.beitragIds.length, 5);
  });

  it("zeigt jeden Creator nur einmal, solange genug Creators da sind", () => {
    const b = vieleBeitraege(100);
    // Ein Vielproduzent mit 50 zusätzlichen Beiträgen
    for (let i = 0; i < 50; i++) b.push(beitrag({ creatorId: "viel", veroeffentlichtAm: tageZurueck(1) }));
    const a = ausgabeErstellen(anfrage(), b);
    const creators = a.protokoll.map((z) => z.creatorId);
    assert.equal(new Set(creators).size, creators.length);
  });

  it("zeigt nie gesperrte oder zurückgezogene Beiträge", () => {
    const b = vieleBeitraege(30);
    b.push(beitrag({ id: "gesperrt", status: "gesperrt" }), beitrag({ id: "weg", status: "zurueckgezogen" }));
    for (let n = 0; n < 50; n++) {
      const a = ausgabeErstellen(anfrage({ nutzerId: `u${n}` }), b);
      assert.ok(!a.beitragIds.includes("gesperrt") && !a.beitragIds.includes("weg"));
    }
  });

  it("zeigt keinen Teaser, den die Person schon zweimal gesehen hat", () => {
    const b = vieleBeitraege(30);
    const gesehen = Object.fromEntries(b.slice(0, 20).map((x) => [x.id, 2]));
    const a = ausgabeErstellen(anfrage({ gesehen }), b);
    for (const id of a.beitragIds) assert.ok((gesehen[id] ?? 0) < 2);
    assert.equal(a.beitragIds.length, 10);
  });

  it("respektiert den Sprachfilter in allen Pools", () => {
    const b = [
      ...vieleBeitraege(40),
      ...Array.from({ length: 40 }, (_, i) => beitrag({ creatorId: `f${i}`, sprache: "fr" })),
    ];
    for (let n = 0; n < 30; n++) {
      const a = ausgabeErstellen(anfrage({ nutzerId: `u${n}`, filter: { sprachen: ["fr"] } }), b);
      for (const id of a.beitragIds) assert.equal(b.find((x) => x.id === id)!.sprache, "fr");
    }
  });

  it("Kategoriefilter gilt, ausser im Zufalls-Pool", () => {
    const b = [
      ...Array.from({ length: 60 }, (_, i) => beitrag({ creatorId: `k${i}`, kategorien: ["kurzfilm"] })),
      ...Array.from({ length: 60 }, (_, i) => beitrag({ creatorId: `h${i}`, kategorien: ["handwerk"] })),
    ];
    let fremdeNurAusZufall = true;
    let fremdeGesehen = 0;
    for (let n = 0; n < 50; n++) {
      const a = ausgabeErstellen(anfrage({ nutzerId: `u${n}`, filter: { kategorien: ["kurzfilm"] } }), b);
      for (const z of a.protokoll) {
        const kat = b.find((x) => x.id === z.beitragId)!.kategorien;
        if (!kat.includes("kurzfilm")) {
          fremdeGesehen++;
          if (z.verwendeterPool !== "zufall") fremdeNurAusZufall = false;
        }
      }
    }
    assert.ok(fremdeNurAusZufall, "fremde Kategorien dürfen nur aus dem Zufalls-Pool kommen");
    assert.ok(fremdeGesehen > 0, "der Zufalls-Pool soll auch ausserhalb der Blase zeigen");
  });

  it("ignoriert Erfolgsdaten: zusätzliche Felder wie Likes ändern nichts", () => {
    const b = vieleBeitraege(80);
    const mitLikes = b.map((x, i) => ({ ...x, likes: i * 1000, wiedergabezeit: 99999 * i }));
    assert.deepEqual(ausgabeErstellen(anfrage(), b), ausgabeErstellen(anfrage(), mitLikes));
  });
});

describe("Pools", () => {
  it("ordnet nach Alter und Ausspielungen zu", () => {
    const neu = beitrag({ veroeffentlichtAm: tageZurueck(2) });
    const alt = beitrag({ veroeffentlichtAm: tageZurueck(45), ausspielungen: 500 });
    const altWenig = beitrag({ veroeffentlichtAm: tageZurueck(45), ausspielungen: 10 });
    const mittel = beitrag({ veroeffentlichtAm: tageZurueck(45), ausspielungen: 300 });
    const p = poolsBilden([neu, alt, altWenig, mittel], new Date(`${HEUTE}T00:00:00Z`), STANDARD_KONFIGURATION);
    assert.deepEqual(p.neu.map((x) => x.id), [neu.id]);
    assert.ok(p.archiv.some((x) => x.id === alt.id));
    assert.ok(p.wenigGezeigt.some((x) => x.id === altWenig.id));
    assert.ok(!p.wenigGezeigt.some((x) => x.id === alt.id));
    assert.equal(p.zufall.length, 4);
  });

  it("nimmt keine Beiträge aus der Zukunft auf", () => {
    const zukunft = beitrag({ veroeffentlichtAm: "2027-01-01T00:00:00Z" });
    const p = poolsBilden([zukunft], new Date(`${HEUTE}T00:00:00Z`), STANDARD_KONFIGURATION);
    assert.equal(p.zufall.length, 0);
  });
});

describe("Fairness", () => {
  it("ein Creator mit 50 Beiträgen wird nicht öfter gezogen als einer mit 1 Beitrag", () => {
    const b: Beitrag[] = [];
    for (let i = 0; i < 50; i++) b.push(beitrag({ creatorId: "viel", veroeffentlichtAm: tageZurueck(1) }));
    b.push(beitrag({ creatorId: "wenig", veroeffentlichtAm: tageZurueck(1) }));
    const konfig = { ...STANDARD_KONFIGURATION, ausgabeGroesse: 1 };
    let viel = 0;
    let wenig = 0;
    for (let n = 0; n < 4000; n++) {
      const a = ausgabeErstellen(anfrage({ nutzerId: `u${n}` }), b, konfig);
      if (a.protokoll[0].creatorId === "viel") viel++;
      else wenig++;
    }
    const anteil = wenig / (viel + wenig);
    assert.ok(anteil > 0.46 && anteil < 0.54, `Anteil des kleinen Creators: ${anteil}`);
  });

  it("innerhalb eines Creators haben wenig gezeigte Beiträge höhere Chancen", () => {
    const oft = beitrag({ id: "oft", creatorId: "c", ausspielungen: 99 });
    const selten = beitrag({ id: "selten", creatorId: "c", ausspielungen: 0 });
    const konfig = { ...STANDARD_KONFIGURATION, ausgabeGroesse: 1 };
    let s = 0;
    for (let n = 0; n < 2000; n++) {
      if (ausgabeErstellen(anfrage({ nutzerId: `u${n}` }), [oft, selten], konfig).beitragIds[0] === "selten") s++;
    }
    // Gewichte 1 : 1/100, also rund 99 % für "selten"
    assert.ok(s / 2000 > 0.97, `Anteil selten: ${s / 2000}`);
  });
});

describe("Obergrenze pro Creator und Woche (optional)", () => {
  it("zeigt einen Creator nicht mehr, wenn die Person ihn diese Woche schon oft genug sah", () => {
    const b = [
      ...Array.from({ length: 10 }, () => beitrag({ creatorId: "viel" })),
      beitrag({ creatorId: "klein" }),
    ];
    const konfig = { ...STANDARD_KONFIGURATION, maxCreatorProPersonUndWoche: 2 };
    const a = ausgabeErstellen(anfrage({ creatorLetzte7Tage: { viel: 2 } }), b, konfig);
    assert.deepEqual(a.protokoll.map((z) => z.creatorId), ["klein"]);
  });

  it("begrenzt Wiederholungen innerhalb einer Ausgabe auf die Grenze", () => {
    const b = Array.from({ length: 10 }, () => beitrag({ creatorId: "viel" }));
    const konfig = { ...STANDARD_KONFIGURATION, maxCreatorProPersonUndWoche: 2 };
    const a = ausgabeErstellen(anfrage(), b, konfig);
    assert.equal(a.beitragIds.length, 2);
  });
});

describe("Prüfbarkeit", () => {
  it("eine ausgelieferte Ausgabe lässt sich mit offengelegtem Seed nachrechnen", () => {
    const b = vieleBeitraege(100);
    const hash = verpflichtung(SEED);
    const ausgeliefert = ausgabeErstellen(anfrage(), b);
    assert.deepEqual(ausgabePruefen(anfrage(), b, ausgeliefert, hash), { seedPasst: true, ausgabePasst: true });
  });

  it("erkennt eine manipulierte Ausgabe", () => {
    const b = vieleBeitraege(100);
    const ausgeliefert = ausgabeErstellen(anfrage(), b);
    const manipuliert = { ...ausgeliefert, beitragIds: [...ausgeliefert.beitragIds].reverse() };
    assert.equal(ausgabePruefen(anfrage(), b, manipuliert, verpflichtung(SEED)).ausgabePasst, false);
  });

  it("erkennt einen nachträglich ausgetauschten Seed", () => {
    const b = vieleBeitraege(10);
    const ausgeliefert = ausgabeErstellen(anfrage(), b);
    assert.equal(ausgabePruefen(anfrage(), b, ausgeliefert, verpflichtung("anderer-seed")).seedPasst, false);
  });
});

describe("Ausgeblendete Creators (persönlicher Filter)", () => {
  const beitraege = Array.from({ length: 120 }, (_, i) =>
    beitrag({
      creatorId: `c${i % 12}`,
      veroeffentlichtAm: tageZurueck(i % 60),
      kategorien: [i % 2 === 0 ? "kurzfilm" : "handwerk"],
    }),
  );
  const ausgeblendeteCreators = ["c0", "c1", "c2"];

  it("zieht ausgeblendete Creators in keinem Pool, auch nicht im Zufalls-Pool", () => {
    let zufallGenutzt = false;
    for (let p = 0; p < 40; p++) {
      const a = ausgabeErstellen(
        anfrage({ nutzerId: `p${p}`, filter: { kategorien: ["kurzfilm"], ausgeblendeteCreators } }),
        beitraege,
      );
      for (const z of a.protokoll) {
        assert.ok(!ausgeblendeteCreators.includes(z.creatorId), `p${p}: ${z.creatorId} wurde gezogen`);
        if (z.verwendeterPool === "zufall") zufallGenutzt = true;
      }
    }
    assert.ok(zufallGenutzt, "der Test muss den Zufalls-Pool abdecken");
  });

  it("wirkt nur für die Person: ohne Liste erscheinen diese Creators bei anderen", () => {
    let summe = 0;
    for (let p = 0; p < 20; p++) {
      const a = ausgabeErstellen(anfrage({ nutzerId: `p${p}`, filter: { kategorien: ["kurzfilm"] } }), beitraege);
      summe += a.protokoll.filter((z) => ausgeblendeteCreators.includes(z.creatorId)).length;
    }
    assert.ok(summe > 0);
  });

  it("eine leere Liste ergibt dieselbe Ausgabe wie ohne Feld", () => {
    const ohne = ausgabeErstellen(anfrage({ filter: { kategorien: ["kurzfilm"] } }), beitraege);
    const leer = ausgabeErstellen(anfrage({ filter: { kategorien: ["kurzfilm"], ausgeblendeteCreators: [] } }), beitraege);
    assert.deepEqual(leer, ohne);
  });

  it("sind alle Creators ausgeblendet, bleibt die Ausgabe leer statt aufzufüllen", () => {
    const alle = Array.from({ length: 12 }, (_, i) => `c${i}`);
    const a = ausgabeErstellen(anfrage({ filter: { ausgeblendeteCreators: alle } }), beitraege);
    assert.deepEqual(a.beitragIds, []);
  });

  it("bleibt mit Liste nachrechenbar", () => {
    const anf = anfrage({ filter: { ausgeblendeteCreators } });
    const ausgeliefert = ausgabeErstellen(anf, beitraege);
    assert.deepEqual(ausgabePruefen(anf, beitraege, ausgeliefert, verpflichtung(SEED)), { seedPasst: true, ausgabePasst: true });
  });
});
