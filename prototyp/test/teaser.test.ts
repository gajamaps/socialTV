import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import {
  argumenteLesen,
  ausschnittBerechnen,
  kachelGroesse,
  standbildPfad,
  teaserErstellen,
  zeitLesen,
} from "../teaser/teaser-erstellen.ts";

const ffmpegVorhanden = spawnSync("ffmpeg", ["-version"]).status === 0;

describe("Teaser-Regeln (ohne ffmpeg)", () => {
  it("liest Startzeiten in Sekunden, mm:ss und hh:mm:ss", () => {
    assert.equal(zeitLesen("83"), 83);
    assert.equal(zeitLesen("83.5"), 83.5);
    assert.equal(zeitLesen("1:23"), 83);
    assert.equal(zeitLesen("01:01:23"), 3683);
    assert.throws(() => zeitLesen("1m23"));
  });

  it("schneidet 8 Sekunden ab der Startzeit", () => {
    assert.deepEqual(ausschnittBerechnen(300, 60), { start: 60, laenge: 8 });
  });

  it("zeigt kürzere Werke ganz", () => {
    assert.deepEqual(ausschnittBerechnen(5, 2), { start: 0, laenge: 5 });
  });

  it("rückt den Ausschnitt nach vorne, wenn das Werk ab Start zu kurz ist", () => {
    assert.deepEqual(ausschnittBerechnen(100, 97), { start: 92, laenge: 8 });
  });

  it("erzeugt eine Kachel 16:9 (Standard) oder 4:5, immer mit geraden Seiten", () => {
    assert.deepEqual(kachelGroesse(960), { breite: 960, hoehe: 540 });
    assert.deepEqual(kachelGroesse(770), { breite: 770, hoehe: 434 });
    assert.deepEqual(kachelGroesse(720, "4:5"), { breite: 720, hoehe: 900 });
  });

  it("legt das Standbild neben den Teaser", () => {
    assert.equal(standbildPfad("teaser/film.mp4"), "teaser/film.jpg");
  });

  it("liest die Kommandozeile", () => {
    const o = argumenteLesen(["ordner/film.mov", "1:00", "--stumm", "--breite", "540", "--format", "4:5"]);
    assert.equal(o.format, "4:5");
    assert.equal(argumenteLesen(["film.mov", "0"]).format, "16:9");
    assert.equal(o.ausgabe, join("ordner", "film-teaser.mp4"));
    assert.equal(o.start, 60);
    assert.equal(o.stumm, true);
    assert.equal(o.breite, 540);
  });
});

describe("Teaser mit ffmpeg", { skip: !ffmpegVorhanden && "ffmpeg fehlt" }, () => {
  let ordner = "";

  /** Testvideo mit Testbild und lautem Sinuston erzeugen. */
  function testvideo(name: string, breite: number, hoehe: number, dauer: number): string {
    const datei = join(ordner, name);
    const r = spawnSync("ffmpeg", [
      "-hide_banner", "-y",
      "-f", "lavfi", "-i", `testsrc2=size=${breite}x${hoehe}:rate=25:duration=${dauer}`,
      "-f", "lavfi", "-i", `sine=frequency=440:sample_rate=48000:duration=${dauer}`,
      "-af", "volume=0.9", "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac", "-shortest", datei,
    ]);
    assert.equal(r.status, 0, r.stderr?.toString());
    return datei;
  }

  function untersuchen(datei: string) {
    const r = spawnSync("ffprobe", ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", datei], {
      encoding: "utf8",
    });
    return JSON.parse(r.stdout) as {
      format: { duration: string };
      streams: { codec_type: string; width?: number; height?: number; sample_aspect_ratio?: string }[];
    };
  }

  function lautheit(datei: string): number {
    const r = spawnSync("ffmpeg", ["-hide_banner", "-nostdin", "-i", datei, "-af", "ebur128", "-f", "null", "-"], {
      encoding: "utf8",
    });
    const treffer = [...r.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)];
    return Number(treffer.at(-1)![1]);
  }

  /** Mittlere Helligkeit eines Bildes zum Zeitpunkt t (0 = schwarz, 255 = weiss). */
  function helligkeit(datei: string, t: number, filter = ""): number {
    const r = spawnSync("ffmpeg", [
      "-hide_banner", "-nostdin", ...(t > 0 ? ["-ss", String(t)] : []), "-i", datei, "-frames:v", "1",
      "-vf", `${filter}format=yuv420p,signalstats,metadata=print:key=lavfi.signalstats.YAVG`, "-f", "null", "-",
    ], { encoding: "utf8" });
    return Number(/YAVG=([\d.]+)/.exec(r.stderr)![1]);
  }

  before(() => {
    ordner = mkdtempSync(join(tmpdir(), "teaser-test-"));
  });
  after(() => rmSync(ordner, { recursive: true, force: true }));

  for (const [format, breite, hoehe] of [["Querformat", 1280, 720], ["Hochformat", 720, 1280]] as const) {
    it(`${format}: 8 Sekunden, Kachel 960 × 540 ohne Zuschnitt, Lautheit -16 LUFS, Blenden, Standbild`, () => {
      const eingabe = testvideo(`${format}.mp4`, breite, hoehe, 30);
      const ausgabe = join(ordner, `${format}-teaser.mp4`);
      const e = teaserErstellen({ eingabe, start: 10, ausgabe, breite: 960, format: "16:9", stumm: false });

      const info = untersuchen(ausgabe);
      const video = info.streams.find((s) => s.codec_type === "video")!;
      assert.equal(video.width, 960);
      assert.equal(video.height, 540);
      assert.ok(Math.abs(Number(info.format.duration) - 8) < 0.15, `Dauer ${info.format.duration}`);
      assert.ok(info.streams.some((s) => s.codec_type === "audio"));

      const lufs = lautheit(ausgabe);
      assert.ok(Math.abs(lufs - -16) < 1.5, `Lautheit ${lufs} LUFS`);

      // Einblenden: erstes Bild dunkel, Mitte hell
      assert.ok(helligkeit(ausgabe, 0) < 25, "erstes Bild sollte fast schwarz sein");
      assert.ok(helligkeit(ausgabe, 4) > 60, "Mitte sollte hell sein");

      // Ohne Zuschnitt: Querformat füllt die Kachel, beim Hochformat zeigen die Seiten den neutralen Hintergrund
      const randHelligkeit = helligkeit(ausgabe, 4, "crop=60:540:0:0,");
      if (format === "Hochformat") assert.ok(randHelligkeit > 200, `Rand sollte hell-neutral sein, ist ${randHelligkeit}`);
      else assert.ok(randHelligkeit < 200, "Querformat füllt die Kachel bis zum Rand");

      // Standbild: gleiche Grösse, nicht schwarz (nach dem Einblenden)
      assert.equal(e.standbild, join(ordner, `${format}-teaser.jpg`));
      const bild = untersuchen(e.standbild).streams[0];
      assert.equal(bild.width, 960);
      assert.equal(bild.height, 540);
      assert.ok(helligkeit(e.standbild, 0) > 60, "Standbild darf nicht schwarz sein");
    });
  }

  it("4:5-Kachel bleibt möglich (Vergleich), ebenfalls ohne Zuschnitt", () => {
    const eingabe = testvideo("quer45.mp4", 1280, 720, 12);
    const ausgabe = join(ordner, "quer45-teaser.mp4");
    teaserErstellen({ eingabe, start: 1, ausgabe, breite: 720, format: "4:5", stumm: true });
    const video = untersuchen(ausgabe).streams.find((s) => s.codec_type === "video")!;
    assert.deepEqual([video.width, video.height], [720, 900]);
    assert.ok(helligkeit(ausgabe, 4, "crop=720:40:0:0,") > 200, "oben neutraler Rand statt Zuschnitt");
  });

  it("zeigt ein Werk unter 8 Sekunden ganz", () => {
    const eingabe = testvideo("kurz.mp4", 640, 360, 5);
    const ausgabe = join(ordner, "kurz-teaser.mp4");
    const e = teaserErstellen({ eingabe, start: 3, ausgabe, breite: 360, format: "16:9", stumm: true });
    assert.equal(e.start, 0);
    const info = untersuchen(ausgabe);
    assert.ok(Math.abs(Number(info.format.duration) - 5) < 0.15);
    assert.ok(!info.streams.some((s) => s.codec_type === "audio"), "--stumm entfernt den Ton");
  });
});
