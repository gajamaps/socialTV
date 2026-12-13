import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { STANDARD_KONFIGURATION } from "../../engine/src/index.ts";
import { alsBeitrag, datumAufloesen, kennung, kennungAusLink, standbildVon, werkeAufbereiten } from "../app/katalog.ts";
import type { Katalog, KatalogWerk } from "../app/katalog.ts";
import { PERSONEN, personFinden } from "../app/personen.ts";
import { laden, zuruecksetzen } from "../app/speicher.ts";
import {
  ausblenden,
  ausgeblendetFuerZiehung,
  folgenUmschalten,
  neuVonGefolgten,
  rueckfrageZumAusblenden,
  umschalten,
  wiederZeigen,
} from "../app/bibliothek.ts";
import type { PersoenlicheListen } from "../app/bibliothek.ts";
import { einbettungsAdresse, endeBeobachten } from "../app/player.ts";
import { anfrageBauen, nachrechnen, tagesausgabe, tagesSeed, tagVerschieben, wocheSimulieren } from "../app/ziehung.ts";
import type { Verlauf } from "../app/ziehung.ts";
import {
  aktiveCreators,
  garantieStand,
  plaetzeGesamt,
  publikumBilden,
  regelwert,
  sendezeitSimulieren,
} from "../app/sendezeit.ts";
import { ANTEIL_MAX, ANTEIL_MIN, erwartung, nutzungSimulieren, sendezeitText } from "../app/statistik.ts";
import { bauen } from "../werkzeuge/bauen.ts";
import { formPruefen, titelPruefen } from "../werkzeuge/katalog-pruefen.ts";

const HEUTE = "2026-12-10";
const echterKatalog = JSON.parse(readFileSync(new URL("../katalog.json", import.meta.url), "utf8")) as Katalog;

function werk(teil: Partial<KatalogWerk> & { titel: string; creator: string }): KatalogWerk {
  return {
    quelle: "vimeo",
    link: `https://vimeo.com/${Math.abs(hash(teil.titel))}`,
    kategorie: "dokumentation",
    sprache: "de",
    datum: "vor 3 Tagen",
    teaserStart: 10,
    ...teil,
  };
}
function hash(t: string): number {
  let h = 7;
  for (const z of t) h = (h * 31 + z.charCodeAt(0)) | 0;
  return h;
}
function testkatalog(werke: KatalogWerk[]): Katalog {
  return { kategorien: { dokumentation: "Dokumentation", handwerk: "Handwerk" }, sprachen: { de: "Deutsch", zxx: "ohne Sprache" }, werke };
}

describe("Katalog", () => {
  it("löst «vor N Tagen» relativ zum Bezugstag auf", () => {
    assert.equal(datumAufloesen("vor 3 Tagen", HEUTE), "2026-12-07");
    assert.equal(datumAufloesen("vor 1 Tag", HEUTE), "2026-12-09");
    assert.equal(datumAufloesen("2026-11-01", HEUTE), "2026-11-01");
    assert.throws(() => datumAufloesen("letzte Woche", HEUTE));
  });

  it("bildet Kennungen aus den Links", () => {
    assert.equal(kennungAusLink("vimeo", "https://vimeo.com/26107229"), "vimeo-26107229");
    assert.equal(kennungAusLink("peertube", "https://video.blender.org/w/8B5QmoLSS3mWJ4fmZZu3Ye"), "peertube-video-blender-org-8b5qmolss3mw");
    assert.equal(kennung("Ländliche Entwicklung & Straße"), "landliche-entwicklung-strasse");
  });

  it("gibt der Engine nur die erlaubten Felder weiter, keine Titel, Links oder Lizenzen", () => {
    const [w] = werkeAufbereiten(testkatalog([werk({ titel: "A", creator: "Anna", lizenz: "CC BY", teaser: "x.mp4" })]), HEUTE);
    assert.deepEqual(Object.keys(alsBeitrag(w)).sort(), ["ausspielungen", "creatorId", "id", "kategorien", "sprache", "status", "veroeffentlichtAm"]);
  });

  it("findet zum Teaser das Standbild mit gleichem Namen", () => {
    assert.equal(standbildVon("teaser/pt-3d95fb3d.mp4"), "teaser/pt-3d95fb3d.jpg");
    assert.equal(standbildVon("teaser/v.1/x.webm"), "teaser/v.1/x.jpg");
    const [mit, ohne] = werkeAufbereiten(
      testkatalog([werk({ titel: "A", creator: "X", teaser: "teaser/a.mp4" }), werk({ titel: "B", creator: "Y" })]),
      HEUTE,
    );
    assert.equal(mit.standbild, "teaser/a.jpg");
    assert.equal(ohne.standbild, undefined);
  });

  it("erkennt doppelte Kennungen", () => {
    const k = testkatalog([werk({ titel: "A", creator: "X", id: "a" }), werk({ titel: "B", creator: "Y", id: "a" })]);
    assert.throws(() => werkeAufbereiten(k, HEUTE), /doppelt/);
  });

  it("zählt Werke mit gleichem Creator-Namen als einen Creator", () => {
    const k = testkatalog([werk({ titel: "A", creator: "Blender Studio" }), werk({ titel: "B", creator: "Blender Studio" })]);
    const [a, b] = werkeAufbereiten(k, HEUTE);
    assert.equal(a.creatorId, b.creatorId);
  });
});

describe("Katalog prüfen", () => {
  it("setzt die Titelregeln um", () => {
    assert.deepEqual(titelPruefen("Spring"), []);
    assert.equal(titelPruefen("x".repeat(61)).length, 1);
    assert.equal(titelPruefen("DAS beste Video").length, 1);
    assert.equal(titelPruefen("Schön 🎬").length, 1);
  });

  it("lässt YouTube nicht zu (F15)", () => {
    const k = testkatalog([werk({ titel: "A", creator: "X", link: "https://www.youtube.com/watch?v=abc" })]);
    assert.ok(formPruefen(k).some((b) => b.art === "Fehler" && /YouTube/.test(b.text)));
  });

  it("verlangt bekannte Kategorien und Sprachen", () => {
    const k = testkatalog([werk({ titel: "A", creator: "X", kategorie: "krimi", sprache: "xx" })]);
    const texte = formPruefen(k).map((b) => b.text).join("\n");
    assert.match(texte, /Kategorie «krimi»/);
    assert.match(texte, /Sprache «xx»/);
  });

  it("der mitgelieferte Katalog hat keine Fehler und 20 bis 30 gekennzeichnete Platzhalter", () => {
    const fehler = formPruefen(echterKatalog).filter((b) => b.art === "Fehler");
    assert.deepEqual(fehler, []);
    const platzhalter = echterKatalog.werke.filter((w) => w.platzhalter);
    assert.ok(platzhalter.length >= 20 && platzhalter.length <= 30);
    for (const w of platzhalter) assert.ok(w.lizenz && w.quellenangabe, w.titel);
    assert.ok(echterKatalog.werke.every((w) => w.quelle === "vimeo" || w.quelle === "peertube"));
    assert.ok(echterKatalog.werke.some((w) => w.quelle === "vimeo") && echterKatalog.werke.some((w) => w.quelle === "peertube"));
  });

  it("jedes Werk im mitgelieferten Katalog hat Teaser und Standbild", () => {
    for (const w of echterKatalog.werke) {
      assert.ok(w.teaser, `${w.titel}: kein Teaser`);
      assert.ok(existsSync(new URL(`../${w.teaser}`, import.meta.url)), w.teaser);
      assert.ok(existsSync(new URL(`../${standbildVon(w.teaser)}`, import.meta.url)), standbildVon(w.teaser));
    }
  });
});

describe("Speicher", () => {
  function mitSpeicher(eintraege: Record<string, string>, f: () => void) {
    const vorher = (globalThis as { localStorage?: unknown }).localStorage;
    (globalThis as { localStorage?: unknown }).localStorage = {
      getItem: (k: string) => eintraege[k] ?? null,
      setItem: (k: string, v: string) => { eintraege[k] = v; },
    };
    try {
      f();
    } finally {
      (globalThis as { localStorage?: unknown }).localStorage = vorher;
    }
  }

  it("startet mit Teasern beim Zeigen und der Kachel 16:9", () => {
    mitSpeicher({}, () => {
      const z = laden();
      assert.equal(z.teaserModus, "zeigen");
      assert.equal(z.kachelformat, "16:9");
      assert.deepEqual(z.gefolgt, {});
      assert.deepEqual(z.angesehen, {});
      assert.deepEqual(z.ausgeblendet, {});
    });
  });

  it("«Verlauf löschen» behält Gemerktes und Gefolgtes, vergisst aber Verlauf und «Angesehen»", () => {
    mitSpeicher({}, () => {
      const z = { ...laden(), gemerkt: { lena: ["a"] }, gefolgt: { lena: ["x"] }, angesehen: { lena: ["a"] }, ausgeblendet: { lena: { y: "2026-12-09" } }, verlauf: { lena: { "2026-12-09": ["a"] } } };
      const neu = zuruecksetzen(z);
      assert.deepEqual(neu.ausgeblendet, { lena: { y: "2026-12-09" } });
      assert.deepEqual(neu.gemerkt, { lena: ["a"] });
      assert.deepEqual(neu.gefolgt, { lena: ["x"] });
      assert.deepEqual(neu.angesehen, {});
      assert.deepEqual(neu.verlauf, {});
    });
  });

  it("übernimmt aus der früheren Fassung Verlauf und Gemerktes, aber nicht die alte Teaser-Einstellung", () => {
    const alt = { personId: "marco", tagVersatz: 2, teaserModus: "automatisch", verlauf: {}, gemerkt: { marco: ["a"] } };
    mitSpeicher({ "social-tv-prototyp-v1": JSON.stringify(alt) }, () => {
      const z = laden();
      assert.equal(z.personId, "marco");
      assert.deepEqual(z.gemerkt, { marco: ["a"] });
      assert.equal(z.teaserModus, "zeigen");
    });
  });
});

describe("Bibliothek (F4)", () => {
  const k = testkatalog([
    werk({ titel: "Alt", creator: "Anna", datum: "vor 40 Tagen" }),
    werk({ titel: "Mitte", creator: "Anna", datum: "vor 10 Tagen" }),
    werk({ titel: "Neu", creator: "Anna", datum: "vor 1 Tag" }),
    werk({ titel: "Fremd", creator: "Bruno", datum: "vor 2 Tagen" }),
  ]);
  const werke = werkeAufbereiten(k, HEUTE);
  const anna = werke[0].creatorId;

  it("zeigt nur Werke gefolgter Creators der letzten 30 Tage, neueste zuerst", () => {
    assert.deepEqual(neuVonGefolgten(werke, [anna], HEUTE).map((w) => w.titel), ["Neu", "Mitte"]);
    assert.deepEqual(neuVonGefolgten(werke, [], HEUTE), []);
  });

  it("zeigt keine Werke, die nach dem Bezugstag erscheinen", () => {
    assert.deepEqual(neuVonGefolgten(werke, [anna], "2026-12-05").map((w) => w.titel), ["Mitte"]);
  });

  it("schaltet Merken und Folgen um, ohne die Reihenfolge zu ändern", () => {
    assert.deepEqual(umschalten(["a", "b"], "c"), ["a", "b", "c"]);
    assert.deepEqual(umschalten(["a", "b", "c"], "b"), ["a", "c"]);
  });

  it("Folgen beeinflusst die Ziehung nicht: die Engine erhält kein Feld dazu", () => {
    for (const w of werke) assert.ok(!Object.keys(alsBeitrag(w)).some((f) => /folg|merk|angesehen/i.test(f)));
  });
});

describe("Ausblenden", () => {
  const k = testkatalog([
    werk({ titel: "A1", creator: "Anna" }),
    werk({ titel: "A2", creator: "Anna" }),
    werk({ titel: "B1", creator: "Bruno" }),
  ]);
  const werke = werkeAufbereiten(k, HEUTE);
  const [a1, a2, b1] = werke;
  const anna = a1.creatorId;
  const listen = (teil: Partial<PersoenlicheListen> = {}): PersoenlicheListen => ({ gemerkt: [], gefolgt: [], ausgeblendet: {}, ...teil });

  it("Rückfrage: findet nur gemerkte Werke dieses Creators und erkennt das Folgen", () => {
    const r = rueckfrageZumAusblenden(listen({ gemerkt: [b1.id, a2.id, a1.id], gefolgt: [anna] }), anna, werke);
    assert.deepEqual(r.gemerkteWerke.map((w) => w.titel), ["A2", "A1"]);
    assert.equal(r.folgt, true);
    assert.deepEqual(rueckfrageZumAusblenden(listen(), anna, werke), { gemerkteWerke: [], folgt: false });
  });

  it("hebt das Folgen immer auf und entfernt gemerkte Werke nur auf Wunsch", () => {
    const vorher = listen({ gemerkt: [a1.id, b1.id], gefolgt: [anna, b1.creatorId] });
    const behalten = ausblenden(vorher, anna, HEUTE, werke, false);
    assert.deepEqual(behalten.gefolgt, [b1.creatorId]);
    assert.deepEqual(behalten.gemerkt, [a1.id, b1.id]);
    assert.deepEqual(behalten.ausgeblendet, { [anna]: HEUTE });
    const entfernt = ausblenden(vorher, anna, HEUTE, werke, true);
    assert.deepEqual(entfernt.gemerkt, [b1.id], "gemerkte Werke anderer Creators bleiben");
    assert.deepEqual(vorher.gefolgt, [anna, b1.creatorId], "der vorherige Stand bleibt unverändert (Rückgängig)");
  });

  it("überschreibt einen bestehenden Tag der Ausblendung nicht", () => {
    const l = ausblenden(listen({ ausgeblendet: { [anna]: "2026-12-01" } }), anna, HEUTE, werke, false);
    assert.equal(l.ausgeblendet[anna], "2026-12-01");
  });

  it("wieder zeigen hebt nur die Ausblendung auf", () => {
    assert.deepEqual(wiederZeigen({ [anna]: HEUTE, x: HEUTE }, anna), { x: HEUTE });
  });

  it("Folgen hebt die Ausblendung auf, Entfolgen blendet nicht aus", () => {
    const gefolgt = folgenUmschalten(listen({ ausgeblendet: { [anna]: HEUTE } }), anna);
    assert.deepEqual(gefolgt.gefolgt, [anna]);
    assert.deepEqual(gefolgt.ausgeblendet, {});
    const entfolgt = folgenUmschalten(gefolgt, anna);
    assert.deepEqual(entfolgt.gefolgt, []);
    assert.deepEqual(entfolgt.ausgeblendet, {});
  });

  it("die Engine erhält eine Ausblendung erst ab der nächsten Ausgabe", () => {
    const a = { [anna]: HEUTE, b: "2026-12-01" };
    assert.deepEqual(ausgeblendetFuerZiehung(a, HEUTE), ["b"]);
    assert.deepEqual(ausgeblendetFuerZiehung(a, tagVerschieben(HEUTE, 1)), [anna, "b"].sort());
  });
});

describe("Player", () => {
  it("bettet Vimeo ohne Tracking, Titel und Byline ein", () => {
    const a = new URL(einbettungsAdresse({ quelle: "vimeo", link: "https://vimeo.com/26107229" }));
    assert.equal(a.origin + a.pathname, "https://player.vimeo.com/video/26107229");
    assert.equal(a.searchParams.get("dnt"), "1");
    assert.equal(a.searchParams.get("autoplay"), null);
  });

  it("übernimmt den Zugangscode nicht gelisteter Vimeo-Videos", () => {
    const a = new URL(einbettungsAdresse({ quelle: "vimeo", link: "https://vimeo.com/123456/abcdef1234" }));
    assert.equal(a.searchParams.get("h"), "abcdef1234");
  });

  it("bettet PeerTube mit Embed-API, ohne P2P und ohne Link zur Plattform ein", () => {
    for (const link of [
      "https://video.blender.org/w/8B5QmoLSS3mWJ4fmZZu3Ye",
      "https://video.blender.org/videos/watch/8B5QmoLSS3mWJ4fmZZu3Ye",
    ]) {
      const a = new URL(einbettungsAdresse({ quelle: "peertube", link }));
      assert.equal(a.origin + a.pathname, "https://video.blender.org/videos/embed/8B5QmoLSS3mWJ4fmZZu3Ye");
      assert.equal(a.searchParams.get("api"), "1");
      assert.equal(a.searchParams.get("p2p"), "0");
      assert.equal(a.searchParams.get("peertubeLink"), "0");
      assert.equal(a.searchParams.get("autoplay"), null);
    }
  });

  it("PeerTube: antwortet nur auf die Kanal-Anfrage des Players, im richtigen Format, und erkennt das Ende", () => {
    // Neuere PeerTube-Player stürzen ab, wenn sie eine Nachricht im falschen Format erhalten (Fehler auf Chrome Android),
    // und schicken ihre Statusmeldungen erst, wenn der Kanal mit «publish-reply» bestätigt ist.
    const gesendet: unknown[] = [];
    const lauscher: ((e: unknown) => void)[] = [];
    const fenster = { postMessage: (m: string) => gesendet.push(JSON.parse(m)) };
    const iframe = { src: "https://video.blender.org/videos/embed/abc?api=1", contentWindow: fenster, addEventListener() {} };
    const altesWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = {
      addEventListener: (_: string, f: (e: unknown) => void) => lauscher.push(f),
      removeEventListener() {},
    };
    try {
      let ende = 0;
      endeBeobachten(iframe as unknown as HTMLIFrameElement, "peertube", () => ende++);
      assert.deepEqual(gesendet, [], "von sich aus schickt die App nichts");
      const melden = (daten: unknown, origin = "https://video.blender.org") =>
        lauscher.forEach((f) => f({ origin, source: fenster, data: JSON.stringify(daten) }));
      melden({ method: "peertube::__ready", params: { type: "publish-request", publish: [] } });
      melden({ method: "peertube::__ready", params: { type: "publish-request", publish: [] } });
      assert.deepEqual(gesendet, [{ method: "peertube::__ready", params: { type: "publish-reply", publish: [] } }]);
      melden({ method: "peertube::playbackStatusUpdate", params: { playbackState: "playing" } });
      assert.equal(ende, 0);
      melden({ method: "peertube::playbackStatusUpdate", params: { playbackState: "ended" } }, "https://boese.example");
      assert.equal(ende, 0, "fremde Herkunft wird ignoriert");
      melden({ method: "peertube::playbackStatusUpdate", params: { playbackState: "ended" } });
      melden({ method: "peertube::playbackStatusChange", params: "ended" });
      assert.equal(ende, 1, "Ende genau einmal gemeldet");
    } finally {
      (globalThis as { window?: unknown }).window = altesWindow;
    }
  });
});

describe("Tagesausgabe im Prototyp", () => {
  const werke = werkeAufbereiten(echterKatalog, HEUTE);
  const ruth = personFinden("ruth");

  it("nutzt die echte Engine: höchstens 24 Teaser, jeder Creator höchstens einmal", () => {
    const t = tagesausgabe(ruth, HEUTE, werke, {}, {});
    assert.ok(t.ausgabe.beitragIds.length <= STANDARD_KONFIGURATION.ausgabeGroesse);
    assert.ok(t.ausgabe.beitragIds.length >= 20, "der Platzhalter-Katalog füllt die Ausgabe fast");
    const creators = t.ausgabe.beitragIds.map((id) => werke.find((w) => w.id === id)!.creatorId);
    assert.equal(new Set(creators).size, creators.length);
  });

  it("gibt jeder Beispielperson eine andere Ausgabe", () => {
    const ausgaben = PERSONEN.map((p) => tagesausgabe(p, HEUTE, werke, {}, {}).ausgabe.beitragIds.join());
    assert.equal(new Set(ausgaben).size, PERSONEN.length);
  });

  it("hält sich an die Filter der Person (ausser Kategorien im Zufalls-Pool)", () => {
    const lena = personFinden("lena");
    const t = tagesausgabe(lena, HEUTE, werke, {}, {});
    for (const z of t.ausgabe.protokoll) {
      const w = werke.find((x) => x.id === z.beitragId)!;
      assert.ok(lena.filter.sprachen!.includes(w.sprache), w.titel);
      if (z.verwendeterPool !== "zufall") assert.ok(w.kategorien.some((k) => lena.filter.kategorien!.includes(k)), w.titel);
    }
  });

  it("ist deterministisch und lässt sich nachrechnen", () => {
    const a = tagesausgabe(ruth, HEUTE, werke, {}, {});
    const b = tagesausgabe(ruth, HEUTE, werke, {}, {});
    assert.deepEqual(a.ausgabe, b.ausgabe);
    assert.deepEqual(nachrechnen(a, werke), { seedPasst: true, ausgabePasst: true });
    assert.equal(a.anfrage.tagesSeed, tagesSeed(HEUTE));
  });

  it("Ausblenden: gestern gesetzt fehlt der Creator, heute gesetzt bleibt die Ausgabe bitgleich", () => {
    const ohne = tagesausgabe(ruth, HEUTE, werke, {}, {});
    const creatorVon = (id: string) => werke.find((w) => w.id === id)!.creatorId;
    const c = creatorVon(ohne.ausgabe.beitragIds[0]);
    const heute = tagesausgabe(ruth, HEUTE, werke, {}, {}, { [c]: HEUTE });
    assert.deepEqual(heute.ausgabe, ohne.ausgabe);
    assert.equal(heute.anfrage.filter.ausgeblendeteCreators, undefined);
    const gestern = tagesausgabe(ruth, HEUTE, werke, {}, {}, { [c]: tagVerschieben(HEUTE, -1) });
    assert.ok(!gestern.ausgabe.beitragIds.map(creatorVon).includes(c));
    assert.deepEqual(gestern.anfrage.filter.ausgeblendeteCreators, [c]);
    assert.deepEqual(nachrechnen(gestern, werke), { seedPasst: true, ausgabePasst: true });
  });

  it("zählt nur frühere Tage als gesehen", () => {
    const verlauf: Verlauf = { "2026-12-09": ["a", "b"], "2026-12-10": ["c"], "2026-12-01": ["a"] };
    const werkeMini = werkeAufbereiten(testkatalog([werk({ titel: "A", creator: "X", id: "a" })]), HEUTE);
    const anfrage = anfrageBauen(ruth, HEUTE, werkeMini, verlauf);
    assert.deepEqual(anfrage.gesehen, { a: 2, b: 1 });
    // Wochenzählung: nur die letzten 7 Tage und nur bekannte Werke
    assert.deepEqual(anfrage.creatorLetzte7Tage, { x: 1 });
  });

  it("zeigt einen Teaser höchstens zweimal: der Katalog erschöpft sich, statt sich zu wiederholen", () => {
    const woche = wocheSimulieren(ruth, HEUTE, werke, {}, 7);
    const summe = woche.teaserProTag.reduce((a, b) => a + b, 0);
    assert.ok(summe <= werke.length * STANDARD_KONFIGURATION.maxAnsichtenProTeaser);
    assert.equal(woche.teaserProTag.at(-1), 0);
  });

  it("F18: die Wochengrenze begrenzt jeden Creator", () => {
    const woche = wocheSimulieren(ruth, HEUTE, werke, { wochengrenze: 1 }, 7);
    assert.ok([...woche.proCreator.values()].every((n) => n <= 1));
    const ohne = wocheSimulieren(ruth, HEUTE, werke, {}, 7);
    assert.ok(Math.max(...ohne.proCreator.values()) > 1);
  });

  it("wechselt die Ausgabe von Tag zu Tag", () => {
    const morgen = tagVerschieben(HEUTE, 1);
    assert.equal(morgen, "2026-12-11");
    const heute = tagesausgabe(ruth, HEUTE, werke, {}, {});
    const naechste = tagesausgabe(ruth, morgen, werke, { [HEUTE]: heute.ausgabe.beitragIds }, {});
    assert.notDeepEqual(heute.ausgabe.beitragIds, naechste.ausgabe.beitragIds);
    assert.notEqual(heute.seedHash, naechste.seedHash);
  });
});

describe("Meine Sendezeit", () => {
  const werke = werkeAufbereiten(echterKatalog, HEUTE);
  const ergebnis = sendezeitSimulieren(werke, HEUTE, {});

  it("bildet ein Publikum von 200 Mitgliedern mit den Filtern der Beispielpersonen", () => {
    const publikum = publikumBilden();
    assert.equal(publikum.length, 200);
    assert.equal(new Set(publikum.map((m) => m.id)).size, 200);
    for (const p of PERSONEN) {
      const gruppe = publikum.filter((m) => m.id.startsWith(`publikum-${p.id}-`));
      assert.equal(gruppe.length, 40);
      for (const m of gruppe) assert.deepEqual(m.filter, p.filter);
    }
    // Ausblendungen der Beispielpersonen fliessen nicht ein
    assert.ok(publikum.every((m) => m.filter.ausgeblendeteCreators === undefined));
  });

  it("ist deterministisch", () => {
    assert.deepEqual(sendezeitSimulieren(werke, HEUTE, {}), ergebnis);
  });

  it("Summen stimmen: alle Ausspielungen ergeben alle Plätze, die Herkunft summiert pro Werk", () => {
    let teaser = 0;
    for (const m of publikumBilden()) teaser += wocheSimulieren(m, HEUTE, werke, {}, 7).teaserProTag.reduce((a, b) => a + b, 0);
    assert.equal(plaetzeGesamt(ergebnis), teaser);
    for (const c of ergebnis.values()) {
      assert.equal(c.ausgabenGesamt, 200 * 7);
      assert.ok(c.ausgabenMitCreator <= c.ausgabenGesamt);
      for (const w of c.werke) {
        assert.equal(Object.values(w.proPool).reduce((a, b) => a + b, 0), w.ausspielungen);
        assert.equal(Object.values(w.proMitglied).reduce((a, b) => a + b, 0), w.ausspielungen);
      }
    }
  });

  it("Garantie-Stand: neu mit Resttagen, später Archiv und Zufall", () => {
    const mini = werkeAufbereiten(testkatalog([
      werk({ titel: "Frisch", creator: "A", id: "frisch", datum: "vor 2 Tagen" }),
      werk({ titel: "Alt", creator: "B", id: "alt", datum: "vor 40 Tagen" }),
    ]), HEUTE);
    const frisch = garantieStand(mini[0], mini, HEUTE, STANDARD_KONFIGURATION);
    assert.equal(frisch.nochNeuTage, 5);
    assert.ok(frisch.pools.includes("neu"));
    const alt = garantieStand(mini[1], mini, HEUTE, STANDARD_KONFIGURATION);
    assert.equal(alt.nochNeuTage, 0);
    assert.deepEqual(alt.pools, ["archiv", "zufall"]);
  });

  it("verändert weder Katalog noch gespeicherten Zustand", () => {
    const vorher = structuredClone(werke);
    const zugriffe: string[] = [];
    const speicherVorher = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() { zugriffe.push("localStorage"); return undefined; },
    });
    try {
      sendezeitSimulieren(werke, HEUTE, {}, 2, publikumBilden(2));
    } finally {
      if (speicherVorher) Object.defineProperty(globalThis, "localStorage", speicherVorher);
      else delete (globalThis as { localStorage?: unknown }).localStorage;
    }
    assert.deepEqual(zugriffe, []);
    assert.deepEqual(werke, vorher, "auch die Ausspielungszähler bleiben fest");
  });

  it("F3: ein Werk in einer Sprache, die nur über «alle Sprachen» erreichbar ist, kommt seltener vor als das gleiche Los", () => {
    const mitItalienisch = [...werke, ...werkeAufbereiten(testkatalog([
      werk({ titel: "Una storia", creator: "Italo Beispiel", id: "italo", sprache: "it", datum: "vor 40 Tagen" }),
    ]), HEUTE)];
    assert.ok(publikumBilden().every((m) => !m.filter.sprachen?.includes("it")));
    const r = sendezeitSimulieren(mitItalienisch, HEUTE, {});
    const italo = r.get("italo-beispiel")!;
    assert.ok(italo.werke[0].ausspielungen > 0, "erreichbar über Mitglieder ohne Sprachfilter");
    assert.ok(italo.werke[0].ausspielungen < regelwert(r, mitItalienisch, HEUTE));
  });

  it("Regelwert: Plätze aller Ausgaben geteilt durch die Zahl der Creators", () => {
    const creators = aktiveCreators(werke, HEUTE).length;
    assert.equal(creators, new Set(werke.map((w) => w.creatorId)).size);
    assert.equal(regelwert(ergebnis, werke, HEUTE), plaetzeGesamt(ergebnis) / creators);
  });

  it("simulierte Nutzung: deterministisch und nie mehr als möglich", () => {
    const a = nutzungSimulieren(ergebnis, werke, HEUTE);
    assert.deepEqual(nutzungSimulieren(ergebnis, werke, HEUTE), a);
    const dauer = new Map(werke.map((w) => [w.id, w.dauer ?? 0]));
    const ausspielungen = new Map([...ergebnis.values()].flatMap((c) => c.werke.map((w) => [w.werkId, w.ausspielungen] as const)));
    let wiedergaben = 0;
    for (const c of a.values()) {
      for (const w of c.werke) {
        wiedergaben += w.wiedergaben;
        assert.ok(w.wiedergaben <= ausspielungen.get(w.werkId)!);
        assert.ok(w.sendezeitSekunden <= w.wiedergaben * dauer.get(w.werkId)! + 1);
        assert.ok(w.gemerkt <= w.wiedergaben);
        if (w.wiedergaben) assert.ok(w.geschauterAnteil >= ANTEIL_MIN && w.geschauterAnteil <= ANTEIL_MAX);
      }
      assert.ok(c.folgende <= ergebnis.get(c.creatorId)!.mitgliederErreicht);
    }
    assert.ok(wiedergaben > 0);
    assert.equal(sendezeitText(15_600), "4 Std. 20 Min.");
    assert.equal(sendezeitText(0), "0 Min.");
  });

  it("Einbahnstrasse: weder Ziehung noch Sendezeit noch Engine importieren statistik.ts", () => {
    const engineOrdner = new URL("../../engine/src/", import.meta.url);
    const dateien = [
      new URL("../app/ziehung.ts", import.meta.url),
      new URL("../app/sendezeit.ts", import.meta.url),
      ...readdirSync(engineOrdner).filter((d) => d.endsWith(".ts")).map((d) => new URL(d, engineOrdner)),
    ];
    assert.ok(dateien.length > 5);
    for (const datei of dateien) {
      const text = readFileSync(datei, "utf8");
      assert.doesNotMatch(text, /from\s+["'][^"']*statistik(\.ts)?["']|import\(\s*["'][^"']*statistik/, String(datei));
    }
  });

  it("gleiche Raten für alle: die Simulation erfindet keine Qualitätsunterschiede", () => {
    const [x, y] = werke.filter((w) => w.dauer).slice(0, 2);
    assert.deepEqual(erwartung(100, x.dauer).geschauterAnteil, erwartung(100, y.dauer).geschauterAnteil);
    assert.deepEqual(erwartung(100, 600), erwartung(100, 600));
    // Titel, Kategorie, Sprache oder Creator eines Werks ändern seine simulierte Nutzung nicht.
    const c = ergebnis.get(x.creatorId)!;
    const anders = werke.map((w) => (w.id === x.id ? { ...w, titel: "Anders", kategorien: ["kunst"], sprache: "fi" } : w));
    const n1 = nutzungSimulieren(new Map([[c.creatorId, c]]), werke, HEUTE).get(c.creatorId)!;
    const n2 = nutzungSimulieren(new Map([[c.creatorId, c]]), anders, HEUTE).get(c.creatorId)!;
    assert.deepEqual(n1, n2);
  });
});

describe("Bauen", () => {
  it("erzeugt eine statische Seite ohne TypeScript und ohne Node-Module", () => {
    const ziel = mkdtempSync(join(tmpdir(), "prototyp-bau-"));
    try {
      const { dateien } = bauen(ziel);
      assert.ok(dateien.includes("index.html"));
      assert.ok(dateien.includes("app/main.js"));
      assert.ok(dateien.includes("engine/ausgabe.js"));
      assert.ok(dateien.includes("engine/sha256.js"));
      assert.ok(!dateien.some((d) => d.endsWith(".ts")));
      const ziehung = readFileSync(join(ziel, "app/ziehung.js"), "utf8");
      assert.match(ziehung, /from "\.\.\/engine\/index\.js"/);
      for (const d of dateien.filter((x) => x.endsWith(".js"))) {
        assert.doesNotMatch(readFileSync(join(ziel, d), "utf8"), /from\s*["'][^"']+\.ts["']/, d);
      }
      for (const d of dateien.filter((x) => x.endsWith(".js"))) {
        assert.doesNotMatch(readFileSync(join(ziel, d), "utf8"), /from\s*["']node:/, d);
      }
      assert.ok(existsSync(join(ziel, ".nojekyll")));
      for (const d of ["sw.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png",
        "icons/apple-touch-icon.png", "schrift/geist.woff2", "schrift/LIZENZ-Geist.txt"]) {
        assert.ok(dateien.includes(d), d);
      }
      assert.doesNotMatch(readFileSync(join(ziel, "sw.js"), "utf8"), /^\s*(import|export)\b/m, "Service Worker ist ein klassisches Skript");
      const manifest = JSON.parse(readFileSync(join(ziel, "manifest.webmanifest"), "utf8")) as { icons: { src: string }[] };
      for (const i of manifest.icons) assert.ok(existsSync(join(ziel, i.src)), i.src);
      for (const w of echterKatalog.werke.filter((x) => x.teaser)) {
        assert.ok(dateien.includes(w.teaser!), w.teaser);
        assert.ok(dateien.includes(standbildVon(w.teaser!)), standbildVon(w.teaser!));
      }
    } finally {
      rmSync(ziel, { recursive: true, force: true });
    }
  });
});
