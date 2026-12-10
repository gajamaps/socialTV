import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { describe, it } from "node:test";
import { ausgabeErstellen, hex, hmacSha256, sha256, sha256Hex, utf8, Zufallsstrom } from "../src/index.ts";
import type { Beitrag } from "../src/index.ts";

const bytes = (hexText: string) => Uint8Array.from(hexText.match(/../g)!.map((h) => parseInt(h, 16)));

describe("SHA-256 in reinem TypeScript (für den Browser)", () => {
  it("erfüllt die offiziellen Prüfwerte (NIST FIPS 180-2)", () => {
    assert.equal(hex(sha256(utf8(""))), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    assert.equal(hex(sha256(utf8("abc"))), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    assert.equal(
      hex(sha256(utf8("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq"))),
      "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1",
    );
  });

  it("erfüllt die Prüfwerte für HMAC-SHA256 (RFC 4231, Fälle 1, 2 und 6)", () => {
    assert.equal(
      hex(hmacSha256(bytes("0b".repeat(20)), utf8("Hi There"))),
      "b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7",
    );
    assert.equal(
      hex(hmacSha256(utf8("Jefe"), utf8("what do ya want for nothing?"))),
      "5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843",
    );
    // Schlüssel länger als ein Block (131 Bytes)
    assert.equal(
      hex(hmacSha256(bytes("aa".repeat(131)), utf8("Test Using Larger Than Block-Size Key - Hash Key First"))),
      "60e431591ee0b67f0d8a26aacbf5b77f8e0bc6213728c5140546040f0ee37f54",
    );
  });

  it("stimmt bei vielen Längen und Umlauten mit node:crypto überein", () => {
    for (let laenge = 0; laenge < 300; laenge++) {
      const text = "Grüezi Zürich ✓ ".repeat(20).slice(0, laenge);
      assert.equal(sha256Hex(text), createHash("sha256").update(text).digest("hex"), `Länge ${laenge}`);
      const schluessel = `seed-${laenge}-ä`.repeat(laenge % 9);
      assert.equal(
        hex(hmacSha256(utf8(schluessel), utf8(text))),
        createHmac("sha256", schluessel).update(text).digest("hex"),
        `HMAC Länge ${laenge}`,
      );
    }
  });
});

describe("Zufallsstrom nach dem Wechsel weg von node:crypto", () => {
  // Referenzwerte, berechnet mit der früheren Version (node:crypto, Buffer) vor dem Umbau.
  // Sie beweisen, dass alle bisherigen Ziehungen bitgenau gleich bleiben.
  it("liefert dieselbe Zahlenfolge wie die frühere Version", () => {
    const z = new Zufallsstrom("referenz-seed", "referenz|label");
    const zahlen = Array.from({ length: 200 }, () => z.zahl());
    assert.deepEqual(zahlen.slice(0, 3), [0.10787934208179673, 0.27958197175209576, 0.4789270526166899]);
    assert.equal(
      createHash("sha256").update(JSON.stringify(zahlen)).digest("hex"),
      "6fed15d6addb11f409d11526e6f1314b58503c5402c93db22a845c705f4b5c39",
    );
  });

  it("liefert dieselben Tagesausgaben wie die frühere Version", () => {
    const beitraege: Beitrag[] = Array.from({ length: 120 }, (_, i) => ({
      id: `w${String(i).padStart(3, "0")}`,
      creatorId: `c${i % 40}`,
      veroeffentlichtAm: new Date(Date.parse("2026-12-10T00:00:00Z") - (i % 70) * 86400000).toISOString(),
      kategorien: [["doku", "kurzfilm", "handwerk"][i % 3]],
      sprache: i % 4 ? "de" : "en",
      ausspielungen: (i * 7) % 13,
      status: "aktiv",
    }));
    const ausgaben = ["a", "b", "c"].map((n) =>
      ausgabeErstellen(
        { nutzerId: n, datum: "2026-12-10", tagesSeed: "referenz-seed", filter: n === "b" ? { sprachen: ["de"] } : {}, gesehen: {} },
        beitraege,
      ),
    );
    assert.equal(
      createHash("sha256").update(JSON.stringify(ausgaben)).digest("hex"),
      "79f0007688383a0c7ea38aa34a321b8b5e3651967db31bc3a090dd634bab250b",
    );
  });
});
