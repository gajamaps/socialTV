/**
 * Oberfläche des Prototyps «Tagesausgabe». Ansichten über die Adresszeile:
 *   #/               Discover: die Tagesausgabe
 *   #/werk/<id>      Watch
 *   #/transparenz    Ziehungsprotokoll und Tagesseed
 *   #/gemerkt        Gemerkte Werke
 *   #/werkzeuge      Interview-Werkzeuge (F7, F18, Tag vorspulen)
 */
import type { PoolName } from "../../engine/src/index.ts";
import { werkeAufbereiten } from "./katalog.ts";
import type { Katalog, Werk } from "./katalog.ts";
import { PERSONEN, personFinden } from "./personen.ts";
import type { Person } from "./personen.ts";
import { einbettungsAdresse, endeBeobachten, quellenName } from "./player.ts";
import { laden, speichern, zuruecksetzen } from "./speicher.ts";
import type { Zustand } from "./speicher.ts";
import { nachrechnen, tagesausgabe, tagesSeed, tagVerschieben, wocheSimulieren } from "./ziehung.ts";
import type { Tagesausgabe } from "./ziehung.ts";

// ---------- Hilfen ----------

const POOL_TEXT: Record<PoolName, string> = {
  neu: "Neu",
  wenigGezeigt: "Wenig gezeigt",
  archiv: "Archiv",
  zufall: "Zufall",
};

function esc(text: string | number): string {
  return String(text).replace(/[&<>"']/g, (z) => `&#${z.charCodeAt(0)};`);
}

function heuteEcht(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function datumLang(datum: string): string {
  return new Intl.DateTimeFormat("de-CH", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(`${datum}T00:00:00Z`));
}

function datumKurz(datum: string): string {
  return new Intl.DateTimeFormat("de-CH", { weekday: "short", day: "numeric", month: "numeric", timeZone: "UTC" })
    .format(new Date(`${datum}T00:00:00Z`));
}

export function dauerText(sekunden?: number): string {
  if (!sekunden) return "";
  const min = Math.round(sekunden / 60);
  if (sekunden < 60) return `${Math.round(sekunden)} Sek.`;
  if (min < 60) return `${min} Min.`;
  return `${Math.floor(min / 60)} Std. ${min % 60} Min.`;
}

// ---------- Zustand ----------

let katalog: Katalog;
let werke: Werk[] = [];
let werkNachId = new Map<string, Werk>();
let zustand: Zustand = laden();
const echtHeute = heuteEcht();
let aufraeumen: (() => void)[] = [];

const app = document.getElementById("app")!;

function person(): Person {
  return personFinden(zustand.personId);
}

function datum(): string {
  return tagVerschieben(echtHeute, zustand.tagVersatz);
}

function aendern(neu: Partial<Zustand>) {
  zustand = { ...zustand, ...neu };
  speichern(zustand);
}

function kategorienText(w: Werk): string {
  return w.kategorien.map((k) => katalog.kategorien[k] ?? k).join(", ");
}

function spracheText(code: string): string {
  return katalog.sprachen[code] ?? code;
}

/** Berechnet die heutige Ausgabe der Person und hält sie im Verlauf fest. */
function heutigeAusgabe(): Tagesausgabe {
  const p = person();
  const verlauf = zustand.verlauf[p.id] ?? {};
  const t = tagesausgabe(p, datum(), werke, verlauf, { wochengrenze: zustand.wochengrenze });
  const bisher = verlauf[datum()];
  if (!bisher || bisher.join() !== t.ausgabe.beitragIds.join()) {
    aendern({ verlauf: { ...zustand.verlauf, [p.id]: { ...verlauf, [datum()]: t.ausgabe.beitragIds } } });
  }
  return t;
}

function istGemerkt(id: string): boolean {
  return (zustand.gemerkt[person().id] ?? []).includes(id);
}

function merkenUmschalten(id: string) {
  const liste = zustand.gemerkt[person().id] ?? [];
  const neu = liste.includes(id) ? liste.filter((x) => x !== id) : [...liste, id];
  aendern({ gemerkt: { ...zustand.gemerkt, [person().id]: neu } });
}

// ---------- Gemeinsame Teile ----------

function kopf(aktiv: string): string {
  const knoepfe = PERSONEN.map(
    (p) =>
      `<button type="button" class="person${p.id === zustand.personId ? " aktiv" : ""}" data-person="${p.id}" aria-pressed="${p.id === zustand.personId}">${esc(p.name)}</button>`,
  ).join("");
  const link = (ziel: string, text: string) =>
    `<a href="#/${ziel}"${aktiv === ziel ? ' aria-current="page"' : ""}>${text}</a>`;
  return `
    <header class="kopf">
      <div class="zeile">
        <a class="marke" href="#/">Social TV</a>
        <nav class="menue" aria-label="Bereiche">
          ${link("", "Ausgabe")}${link("gemerkt", "Gemerkt")}${link("transparenz", "Transparenz")}
        </nav>
      </div>
      <div class="personen" role="group" aria-label="Beispielperson wählen">
        <span class="personen-titel">Ansehen als</span>${knoepfe}
      </div>
      <p class="filter">${esc(person().beschreibung)}</p>
    </header>`;
}

function personenVerbinden() {
  for (const b of app.querySelectorAll<HTMLButtonElement>("[data-person]")) {
    b.addEventListener("click", () => {
      aendern({ personId: b.dataset.person! });
      zeichnen();
    });
  }
}

function prototypHinweis(): string {
  return `<p class="prototyp-hinweis">Prototyp für Gespräche, nicht die fertige App. ${
    werke.some((w) => w.platzhalter) ? "Die Werke sind frei lizenzierte Platzhalter." : ""
  }</p>`;
}

// ---------- Discover ----------

function kachel(w: Werk, platz: number): string {
  // Ruhebild und Teaser stammen aus derselben Datei-Familie: Das Standbild ist das erste volle Bild des Teasers.
  const video = w.teaser
    ? `<img class="ruhebild" src="${esc(w.standbild ?? "")}" alt="" loading="lazy" decoding="async">
       <video class="teaser" src="${esc(w.teaser)}" muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video>`
    : "";
  return `
    <li class="karte" data-werk="${esc(w.id)}" style="--i:${platz}">
      <a class="kachel" href="#/werk/${encodeURIComponent(w.id)}" aria-label="${esc(w.titel)} ansehen">
        <span class="kachel-titel">${esc(w.titel)}</span>
        ${video}
      </a>
      <a class="karte-text" href="#/werk/${encodeURIComponent(w.id)}">
        <span class="titel">${esc(w.titel)}</span>
        <span class="creator">${esc(w.creator)}</span>
        <span class="meta">${[dauerText(w.dauer), kategorienText(w)].filter(Boolean).map(esc).join(" · ")}</span>
      </a>
    </li>`;
}

function discover() {
  const t = heutigeAusgabe();
  const ids = t.ausgabe.beitragIds;
  const voll = ids.length === t.konfig.ausgabeGroesse;
  const ende = ids.length === 0
    ? `<p>Für deine Filter gibt es heute keine neuen Werke.</p>`
    : voll
      ? `<p>Das war die heutige Ausgabe.</p>`
      : `<p>Das war die heutige Ausgabe.</p><p class="leise">Heute passten nur so viele Werke zu deinen Filtern. Die Ausgabe wird nie mit Wiederholungen aufgefüllt.</p>`;

  app.innerHTML = `
    ${kopf("")}
    <main class="discover">
      <div class="ausgabe-kopf">
        <h1>${esc(datumLang(datum()))}</h1>
        <p class="leise">Deine Ausgabe, fair gezogen. <a href="#/transparenz">Wie?</a></p>
      </div>
      <ol class="raster${zustand.kachelformat === "4:5" ? " format-4-5" : ""}" aria-label="Tagesausgabe">
        ${ids.map((id, i) => kachel(werkNachId.get(id)!, i)).join("")}
      </ol>
      <section class="ende" aria-label="Ende der Ausgabe">
        ${ende}
        <p class="leise">Morgen gibt es eine neue.</p>
      </section>
      <footer class="fuss">
        ${prototypHinweis()}
        <p><a href="#/werkzeuge">Werkzeuge für Interviews</a></p>
      </footer>
    </main>`;
  personenVerbinden();
  teaserVerbinden();
}

/**
 * F7: Wann Teaser laufen.
 * - zeigen (Standard): mit Maus, solange sie auf der Kachel liegt; auf dem Handy beim ersten Tippen,
 *   das zweite Tippen öffnet das Werk
 * - automatisch: einmal und stumm, sobald die Kachel sichtbar ist
 * - tippen: überall erst auf Tippen bzw. Klicken
 * Bei «Bewegung reduzieren» laufen Teaser nie von selbst, auch nicht beim Darüberfahren.
 */
function teaserVerbinden() {
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const maus = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const modus = ruhig ? "tippen" : zustand.teaserModus;
  const beimDarueberfahren = modus === "zeigen" && maus;
  const automatisch = modus === "automatisch";
  const karten = [...app.querySelectorAll<HTMLElement>(".karte")].filter((k) => k.querySelector("video.teaser"));
  const videoVon = (karte: Element) => karte.querySelector<HTMLVideoElement>("video.teaser")!;

  const anhalten = (karte: Element) => {
    const video = videoVon(karte);
    video.pause();
    karte.classList.remove("spielt");
  };
  const abspielen = (karte: Element) => {
    // Es läuft immer höchstens ein Teaser.
    for (const andere of karten) if (andere !== karte && andere.classList.contains("spielt")) anhalten(andere);
    const video = videoVon(karte);
    video.preload = "auto";
    karte.classList.add("spielt");
    video.currentTime = 0;
    video.play().catch(() => karte.classList.remove("spielt"));
  };

  for (const karte of karten) {
    const video = videoVon(karte);
    video.addEventListener("ended", () => {
      karte.classList.remove("spielt");
      karte.classList.add("gespielt");
    });
    if (beimDarueberfahren) {
      karte.addEventListener("mouseenter", () => abspielen(karte));
      karte.addEventListener("mouseleave", () => anhalten(karte));
    } else if (!automatisch) {
      karte.classList.add("auf-tippen");
      karte.querySelector<HTMLAnchorElement>(".kachel")!.addEventListener("click", (e) => {
        // Erstes Tippen spielt den Teaser, danach öffnet die Kachel das Werk.
        if (!karte.classList.contains("spielt") && !karte.classList.contains("gespielt")) {
          e.preventDefault();
          abspielen(karte);
        }
      });
    }
  }

  // Teaser in der Nähe des sichtbaren Bereichs vorladen, damit sie ohne Warten starten.
  const vorladen = new IntersectionObserver(
    (eintraege) => {
      for (const e of eintraege) {
        if (!e.isIntersecting) continue;
        videoVon(e.target).preload = "auto";
        vorladen.unobserve(e.target);
      }
    },
    { rootMargin: "50% 0px" },
  );
  for (const k of karten) vorladen.observe(k);
  aufraeumen.push(() => vorladen.disconnect());

  if (!automatisch) return;
  const beobachter = new IntersectionObserver(
    (eintraege) => {
      for (const e of eintraege) {
        if (!e.isIntersecting) continue;
        if (!e.target.classList.contains("gespielt")) abspielen(e.target);
        beobachter.unobserve(e.target);
      }
    },
    { threshold: 0.75 },
  );
  for (const k of karten) beobachter.observe(k);
  aufraeumen.push(() => beobachter.disconnect());
}

// ---------- Watch ----------

function watch(id: string) {
  const w = werkNachId.get(id);
  if (!w) {
    app.innerHTML = `${kopf("")}<main class="schmal"><p>Dieses Werk gibt es im Katalog nicht.</p><p><a href="#/">Zurück zur Ausgabe</a></p></main>`;
    personenVerbinden();
    return;
  }
  const quelle = quellenName(w.quelle);
  app.innerHTML = `
    <main class="watch">
      <p class="zurueck"><a href="#/">← Zurück zur Ausgabe</a></p>
      <div class="buehne ${w.format === "hoch" ? "hoch" : "quer"}">
        <iframe src="${esc(einbettungsAdresse(w))}" title="${esc(w.titel)}"
          allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen
          referrerpolicy="strict-origin-when-cross-origin"></iframe>
        <div class="nach-dem-video" hidden>
          <p class="still">Ende.</p>
          <div class="aktionen">
            <button type="button" class="merken"></button>
            <a class="knopf" href="#/">Zurück zur Ausgabe</a>
          </div>
        </div>
      </div>
      <p class="quelle">Wiedergabe über ${quelle} · <a href="${esc(w.link)}" target="_blank" rel="noopener">bei ${quelle} öffnen</a></p>
      <h1>${esc(w.titel)}</h1>
      <p class="creator">${esc(w.creator)}</p>
      <p class="meta">${[dauerText(w.dauer), kategorienText(w), spracheText(w.sprache)].filter(Boolean).map(esc).join(" · ")}</p>
      <div class="aktionen unten">
        <button type="button" class="merken"></button>
        <a class="knopf" href="#/">Zurück</a>
      </div>
      ${w.platzhalter ? `<p class="lizenz">Platzhalter für den Prototyp. ${esc(w.quellenangabe ?? "")}${w.lizenz ? `, Lizenz ${esc(w.lizenz)}` : ""}.</p>` : ""}
    </main>`;

  const merkenKnoepfe = app.querySelectorAll<HTMLButtonElement>("button.merken");
  const merkenZeigen = () => {
    for (const b of merkenKnoepfe) {
      b.textContent = istGemerkt(w.id) ? "Gemerkt ✓" : "Merken";
      b.setAttribute("aria-pressed", String(istGemerkt(w.id)));
    }
  };
  merkenZeigen();
  for (const b of merkenKnoepfe) {
    b.addEventListener("click", () => {
      merkenUmschalten(w.id);
      merkenZeigen();
    });
  }

  const iframe = app.querySelector("iframe")!;
  const nachher = app.querySelector<HTMLElement>(".nach-dem-video")!;
  aufraeumen.push(
    endeBeobachten(iframe, w.quelle, () => {
      // Nach dem Video ist Ruhe: Player weg, kein nächstes Video.
      iframe.remove();
      nachher.hidden = false;
      app.querySelector<HTMLElement>(".aktionen.unten")!.hidden = true;
    }),
  );
}

// ---------- Gemerkt ----------

function gemerkt() {
  const ids = (zustand.gemerkt[person().id] ?? []).filter((id) => werkNachId.has(id));
  app.innerHTML = `
    ${kopf("gemerkt")}
    <main class="schmal">
      <h1>Gemerkt</h1>
      ${ids.length === 0
        ? `<p class="leise">Noch nichts gemerkt. Merken kannst du ein Werk auf seiner Seite.</p>`
        : `<ul class="liste">${ids.map((id) => {
            const w = werkNachId.get(id)!;
            return `<li><a href="#/werk/${encodeURIComponent(id)}"><span class="titel">${esc(w.titel)}</span><span class="creator">${esc(w.creator)} · ${esc(dauerText(w.dauer))}</span></a></li>`;
          }).join("")}</ul>`}
    </main>`;
  personenVerbinden();
}

// ---------- Transparenz ----------

function transparenz() {
  const t = heutigeAusgabe();
  const p = person();
  const nachZiehung = [...t.ausgabe.protokoll].sort((a, b) => a.ziehungNr - b.ziehungNr);
  const quoten = t.konfig.quoten;
  const prozent = (x: number) => `${Math.round(x * 100)} %`;
  const filterText = [
    p.filter.sprachen?.length ? `Sprachen: ${p.filter.sprachen.map(spracheText).join(", ")}` : "alle Sprachen",
    p.filter.kategorien?.length
      ? `Kategorien: ${p.filter.kategorien.map((k) => katalog.kategorien[k] ?? k).join(", ")}`
      : "alle Kategorien",
  ].join(" · ");

  const zeilen = nachZiehung.map((z) => {
    const w = werkNachId.get(z.beitragId)!;
    const ausgewichen = z.gezogenerPool !== z.verwendeterPool
      ? `<span class="ausweichen">Der Pool «${POOL_TEXT[z.gezogenerPool]}» hatte für dich keinen passenden Creator mehr, deshalb kam der Teaser aus «${POOL_TEXT[z.verwendeterPool]}».</span>`
      : "";
    const creatorSatz = z.kandidatenCreators === 1
      ? "Nur ein Creator kam in Frage"
      : `${z.kandidatenCreators} Creators kamen in Frage, jeder mit derselben Chance`;
    const werkSatz = z.kandidatenBeitraege === 1
      ? "mit einem passenden Werk"
      : `mit ${z.kandidatenBeitraege} passenden Werken; weniger gezeigte Werke hatten eine höhere Chance`;
    return `
      <li>
        <span class="nr">Ziehung ${z.ziehungNr + 1} · Platz ${z.platz + 1}</span>
        <span>Pool <strong>${POOL_TEXT[z.gezogenerPool]}</strong> gezogen. ${ausgewichen}</span>
        <span>${creatorSatz}. Gezogen: <strong>${esc(w.creator)}</strong>, ${werkSatz}.</span>
        <span>Werk: <a href="#/werk/${encodeURIComponent(w.id)}">${esc(w.titel)}</a></span>
      </li>`;
  }).join("");

  app.innerHTML = `
    ${kopf("transparenz")}
    <main class="schmal transparenz">
      <h1>So wurde deine Ausgabe gezogen</h1>
      <p>Niemand hat diese Ausgabe ausgewählt, auch kein Algorithmus, der dich beobachtet. Sie ist eine Ziehung nach öffentlichen Regeln. Die Ziehung kennt von jedem Werk nur vier Dinge: Alter, Kategorie, Sprache und wie oft sein Teaser schon gezeigt wurde. Klicks, Wiedergabezeit, Merken oder Likes kennt sie nicht.</p>

      <h2>Die Regeln</h2>
      <ol class="regeln">
        <li>Für jeden der ${t.konfig.ausgabeGroesse} Plätze wird ein Pool gezogen: Neu (jünger als ${t.konfig.neuTage} Tage) ${prozent(quoten.neu)}, Wenig gezeigt ${prozent(quoten.wenigGezeigt)}, Archiv (älter als ${t.konfig.archivTage} Tage) ${prozent(quoten.archiv)}, Zufall ${prozent(quoten.zufall)}.</li>
        <li>Es zählen nur deine eigenen Filter: ${esc(filterText)}. Der Zufalls-Pool ignoriert die Kategorien, damit du auch Neues entdeckst.</li>
        <li>Dann wird ein <strong>Creator</strong> gezogen, nicht ein Werk. Jeder Creator ist ein Los, egal wie viel er veröffentlicht. Pro Ausgabe kommt jeder Creator höchstens einmal vor.</li>
        <li>Von diesem Creator wird ein Werk gezogen. Werke, die seltener gezeigt wurden, haben eine höhere Chance.</li>
        <li>Einen Teaser siehst du höchstens ${t.konfig.maxAnsichtenProTeaser}-mal. ${t.konfig.maxCreatorProPersonUndWoche === undefined ? "Eine Wochengrenze pro Creator ist ausgeschaltet." : `Von einem Creator siehst du höchstens ${t.konfig.maxCreatorProPersonUndWoche} Teaser in 7 Tagen.`}</li>
        <li>Zum Schluss werden die Teaser zufällig auf das Raster verteilt. Kein Platz ist besser als ein anderer.</li>
      </ol>

      <h2>Der Zufall ist nachprüfbar</h2>
      <p>Der Zufall der Ziehung kommt aus einem geheimen Tageswert, dem Tagesseed. Vor Tagesbeginn wird nur sein Fingerabdruck veröffentlicht:</p>
      <p class="hash" aria-label="Fingerabdruck des Tagesseeds">${esc(t.seedHash)}</p>
      <p>Diese Zeichenfolge stand fest, bevor gezogen wurde. Nach Tagesende wird der Seed selbst veröffentlicht. Dann kann jede Person nachrechnen, dass ihre Ausgabe genau aus diesem Seed und den Regeln folgt. So kann niemand eine Ziehung nachträglich verändern.</p>
      <p class="leise">Im Prototyp gibt es keinen Server, der ein Geheimnis hüten könnte. Der Seed ist deshalb schon offen: «${esc(tagesSeed(datum()))}». Im echten Betrieb bleibt er bis Tagesende geheim.</p>
      <p><button type="button" class="knopf" id="nachrechnen">Selbst nachrechnen</button></p>
      <p id="pruefung" class="pruefung" aria-live="polite"></p>

      <h2>Das Protokoll deiner Ausgabe</h2>
      <p class="leise">${esc(datumLang(datum()))} · für ${esc(p.name)} · Pools heute für alle gleich: Neu ${t.poolGroessen.neu}, Wenig gezeigt ${t.poolGroessen.wenigGezeigt}, Archiv ${t.poolGroessen.archiv}, Zufall ${t.poolGroessen.zufall} Werke</p>
      ${zeilen ? `<ol class="protokoll">${zeilen}</ol>` : `<p>Heute gab es keine Ziehung, weil kein Werk zu deinen Filtern passte.</p>`}
      ${prototypHinweis()}
    </main>`;
  personenVerbinden();

  app.querySelector("#nachrechnen")!.addEventListener("click", () => {
    const r = nachrechnen(t, werke);
    app.querySelector("#pruefung")!.innerHTML =
      `${r.seedPasst ? "✓ Der Seed passt zum veröffentlichten Fingerabdruck." : "✗ Der Seed passt nicht zum Fingerabdruck."}<br>` +
      `${r.ausgabePasst ? "✓ Deine Ausgabe folgt genau aus Seed und Regeln." : "✗ Die Ausgabe lässt sich nicht nachrechnen."}`;
  });
}

// ---------- Werkzeuge für Interviews ----------

function werkzeuge() {
  const p = person();
  const grenzen: (number | undefined)[] = [undefined, 2, 1];
  const simulationen = grenzen.map((g) => wocheSimulieren(p, datum(), werke, { wochengrenze: g }));
  const creatorNamen = new Map(werke.map((w) => [w.creatorId, w.creator]));
  const werkeProCreator = new Map<string, number>();
  for (const w of werke) werkeProCreator.set(w.creatorId, (werkeProCreator.get(w.creatorId) ?? 0) + 1);
  const alleCreators = [...new Set(simulationen.flatMap((s) => [...s.proCreator.keys()]))].sort((a, b) =>
    (creatorNamen.get(a) ?? a).localeCompare(creatorNamen.get(b) ?? b, "de"),
  );
  const zelle = (s: (typeof simulationen)[number], c: string) => s.proCreator.get(c) ?? 0;
  const summe = (s: (typeof simulationen)[number]) => s.teaserProTag.reduce((a, b) => a + b, 0);

  const option = (wert: string, text: string, aktiv: boolean) =>
    `<option value="${wert}"${aktiv ? " selected" : ""}>${text}</option>`;

  app.innerHTML = `
    ${kopf("werkzeuge")}
    <main class="schmal werkzeuge">
      <h1>Werkzeuge für Interviews</h1>
      <p class="leise">Diese Seite gehört nicht zur App. Sie hilft, offene Entscheidungen im Gespräch zu vergleichen.</p>

      <h2>Tag</h2>
      <p>Angezeigt wird: <strong>${esc(datumLang(datum()))}</strong>${zustand.tagVersatz ? ` (heute + ${zustand.tagVersatz} ${zustand.tagVersatz === 1 ? "Tag" : "Tage"})` : ""}.</p>
      <p class="knopfreihe">
        <button type="button" class="knopf" id="tag-weiter">Einen Tag weiter</button>
        <button type="button" class="knopf" id="tag-heute"${zustand.tagVersatz ? "" : " disabled"}>Zurück auf heute</button>
        <button type="button" class="knopf" id="verlauf-weg">Verlauf aller Personen löschen</button>
      </p>
      <p class="leise">Jede Ausgabe zählt ab dem nächsten Tag als gesehen. So lässt sich zeigen, wie sich die Ausgabe von Tag zu Tag verändert und wie sie bei einem kleinen Katalog kürzer wird, statt sich zu wiederholen.</p>

      <h2>F7: Teaser im Raster</h2>
      <label class="feld">Teaser abspielen
        <select id="teaser-modus">
          ${option("zeigen", "beim Zeigen: Maus darüber, auf dem Handy erstes Tippen (Standard)", zustand.teaserModus === "zeigen")}
          ${option("automatisch", "automatisch, einmal und stumm, sobald sichtbar", zustand.teaserModus === "automatisch")}
          ${option("tippen", "erst auf Tippen oder Klicken", zustand.teaserModus === "tippen")}
        </select>
      </label>

      <h2>Kachelformat</h2>
      <label class="feld">Vorschau im Raster
        <select id="kachelformat">
          ${option("16:9", "16:9 ohne Zuschnitt (Standard)", zustand.kachelformat === "16:9")}
          ${option("4:5", "4:5 mit Zuschnitt (Vergleich)", zustand.kachelformat === "4:5")}
        </select>
      </label>
      <p class="leise">Mit 4:5 wird die Vorschau auf Hochformat zugeschnitten: Querformat verliert die Ränder links und rechts. Das Werk selbst bleibt unverändert. So lässt sich im Gespräch vergleichen, was stärker stört: ein schmaler Streifen oder ein abgeschnittenes Bild.</p>

      <h2>F18: Wochengrenze pro Creator</h2>
      <label class="feld">Grenze pro Creator, Person und 7 Tage
        <select id="wochengrenze">
          ${option("", "aus (Standard)", zustand.wochengrenze === undefined)}
          ${option("2", "höchstens 2 Teaser", zustand.wochengrenze === 2)}
          ${option("1", "höchstens 1 Teaser", zustand.wochengrenze === 1)}
        </select>
      </label>
      <p>Vergleich für <strong>${esc(p.name)}</strong> über 7 Tage ab ${esc(datumKurz(datum()))}: Wie oft erscheint jeder Creator ohne Grenze, mit höchstens 2 und mit höchstens 1 Teaser pro Woche?</p>
      <div class="tabelle-rahmen">
        <table class="vergleich">
          <thead><tr><th scope="col">Creator</th><th scope="col">Werke</th><th scope="col">ohne</th><th scope="col">max. 2</th><th scope="col">max. 1</th></tr></thead>
          <tbody>
            ${alleCreators.map((c) => `<tr><th scope="row">${esc(creatorNamen.get(c) ?? c)}</th><td>${werkeProCreator.get(c) ?? 0}</td>${simulationen.map((s) => `<td>${zelle(s, c)}</td>`).join("")}</tr>`).join("")}
          </tbody>
          <tfoot><tr><th scope="row">Alle Teaser</th><td></td>${simulationen.map((s) => `<td>${summe(s)}</td>`).join("")}</tr></tfoot>
        </table>
      </div>
      <p class="leise">Die Simulation verändert den echten Verlauf nicht. Ohne Grenze füllen Creators mit vielen Werken die Lücken, sobald die Werke der anderen gesehen sind. Mit Grenze wird die Ausgabe dann eher kürzer.</p>
    </main>`;
  personenVerbinden();

  app.querySelector("#tag-weiter")!.addEventListener("click", () => {
    aendern({ tagVersatz: zustand.tagVersatz + 1 });
    zeichnen();
  });
  app.querySelector("#tag-heute")!.addEventListener("click", () => {
    aendern({ tagVersatz: 0 });
    zeichnen();
  });
  app.querySelector("#verlauf-weg")!.addEventListener("click", () => {
    zustand = zuruecksetzen(zustand);
    speichern(zustand);
    zeichnen();
  });
  app.querySelector<HTMLSelectElement>("#teaser-modus")!.addEventListener("change", (e) => {
    aendern({ teaserModus: (e.target as HTMLSelectElement).value as Zustand["teaserModus"] });
  });
  app.querySelector<HTMLSelectElement>("#kachelformat")!.addEventListener("change", (e) => {
    aendern({ kachelformat: (e.target as HTMLSelectElement).value as Zustand["kachelformat"] });
  });
  app.querySelector<HTMLSelectElement>("#wochengrenze")!.addEventListener("change", (e) => {
    const wert = (e.target as HTMLSelectElement).value;
    aendern({ wochengrenze: wert ? Number(wert) : undefined });
  });
}

// ---------- Navigation ----------

function zeichnen() {
  for (const f of aufraeumen) f();
  aufraeumen = [];
  const pfad = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  const [bereich, rest] = [pfad.split("/")[0], pfad.split("/").slice(1).join("/")];
  if (bereich === "werk") watch(rest);
  else if (bereich === "transparenz") transparenz();
  else if (bereich === "gemerkt") gemerkt();
  else if (bereich === "werkzeuge") werkzeuge();
  else discover();
  document.title = bereich === "werk" && werkNachId.get(rest) ? `${werkNachId.get(rest)!.titel} · Social TV` : "Social TV · Tagesausgabe";
}

let letzterBereich = "";
window.addEventListener("hashchange", () => {
  zeichnen();
  const bereich = location.hash.split("/")[1] ?? "";
  // Zurück zur Ausgabe: an den Anfang, damit nichts wie ein Feed weiterläuft
  if (bereich !== letzterBereich) window.scrollTo(0, 0);
  letzterBereich = bereich;
});

async function start() {
  try {
    const antwort = await fetch("katalog.json", { cache: "no-cache" });
    if (!antwort.ok) throw new Error(`katalog.json nicht gefunden (${antwort.status})`);
    katalog = (await antwort.json()) as Katalog;
    werke = werkeAufbereiten(katalog, echtHeute);
    werkNachId = new Map(werke.map((w) => [w.id, w]));
    zeichnen();
  } catch (fehler) {
    app.innerHTML = `<main class="schmal"><h1>Der Katalog lässt sich nicht laden</h1><p>${esc((fehler as Error).message)}</p></main>`;
  }
}

start();
