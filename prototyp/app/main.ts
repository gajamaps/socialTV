/**
 * Oberfläche des Prototyps «Tagesausgabe». Ansichten über die Adresszeile:
 *   #/               Discover: die Tagesausgabe
 *   #/werk/<id>      Watch
 *   #/bibliothek     Gemerktes und Neues von gefolgten Creators (F4), privat
 *   #/transparenz    Ziehungsprotokoll und Tagesseed
 *   #/werkzeuge      Interview-Werkzeuge (F7, F18, Kachelformat, Tag vorspulen)
 *   #/sendezeit      Creator-Sicht «Meine Sendezeit»: Auswahl eines Creators aus dem Katalog
 *   #/sendezeit/<id> «Meine Sendezeit» dieses Creators (Verteilung und simulierte Nutzung)
 * Personenwahl und Interview-Schalter liegen im Blatt hinter dem Kreis oben rechts.
 */
import { POOL_NAMEN } from "../../engine/src/index.ts";
import type { PoolName } from "../../engine/src/index.ts";
import {
  ausblenden,
  folgenUmschalten,
  neuVonGefolgten,
  NEU_IN_BIBLIOTHEK_TAGE,
  rueckfrageZumAusblenden,
  umschalten,
  wiederZeigen,
} from "./bibliothek.ts";
import type { Ausgeblendet, PersoenlicheListen } from "./bibliothek.ts";
import { werkeAufbereiten } from "./katalog.ts";
import type { Katalog, Werk } from "./katalog.ts";
import { PERSONEN, personFinden } from "./personen.ts";
import type { Person } from "./personen.ts";
import { einbettungsAdresse, endeBeobachten, quellenName } from "./player.ts";
import { aktiveCreators, garantieStand, regelwert, sendezeitSimulieren } from "./sendezeit.ts";
import type { CreatorSendezeit } from "./sendezeit.ts";
import { laden, speichern, zuruecksetzen } from "./speicher.ts";
import { ANTEIL_MAX, ANTEIL_MIN, nutzungSimulieren, RATE_FOLGEN, RATE_MERKEN, RATE_OEFFNEN, sendezeitText } from "./statistik.ts";
import type { CreatorNutzung } from "./statistik.ts";
import { SYMBOLE } from "./symbole.ts";
import type { SymbolDaten, SymbolName } from "./symbole.ts";
import type { Zustand } from "./speicher.ts";
import { konfiguration, nachrechnen, tagesausgabe, tagesSeed, tagVerschieben, wocheSimulieren } from "./ziehung.ts";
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

function datumFormat(datum: string, optionen: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("de-CH", { ...optionen, timeZone: "UTC" }).format(new Date(`${datum}T00:00:00Z`));
}
const datumLang = (d: string) => datumFormat(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const datumKurz = (d: string) => datumFormat(d, { weekday: "short", day: "numeric", month: "numeric" });

function vorTagen(datum: string, bezug: string): string {
  const tage = Math.round((Date.parse(`${bezug}T00:00:00Z`) - Date.parse(`${datum}T00:00:00Z`)) / 86_400_000);
  if (tage <= 0) return "heute";
  if (tage === 1) return "gestern";
  return `vor ${tage} Tagen`;
}

export function dauerText(sekunden?: number): string {
  if (!sekunden) return "";
  const min = Math.round(sekunden / 60);
  if (sekunden < 60) return `${Math.round(sekunden)} Sek.`;
  if (min < 60) return `${min} Min.`;
  return `${Math.floor(min / 60)} Std. ${min % 60} Min.`;
}

/** Symbol aus dem Phosphor-Set; «voll» nimmt die gefüllte Variante (aktiver Tab, gemerkt) */
function ikon(name: SymbolName, klasse = "ikon", voll = false): string {
  const s: SymbolDaten = SYMBOLE[name];
  const pfade = voll && s.voll ? s.voll : s.linie;
  return `<svg class="${klasse}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false">${pfade}</svg>`;
}

/** Beide Varianten; CSS zeigt je nach aria-pressed oder aria-current die passende */
function ikonPaar(name: SymbolName): string {
  return ikon(name, "ikon aus") + ikon(name, "ikon an", true);
}

// ---------- Zustand ----------

let katalog: Katalog;
let werke: Werk[] = [];
let werkNachId = new Map<string, Werk>();
let zustand: Zustand = laden();
const echtHeute = heuteEcht();
let aufraeumen: (() => void)[] = [];
/** Woher Watch geöffnet wurde: dorthin führt «Zurück» */
let herkunft = "";
/** Zuletzt geöffnetes Werk: seine Kachel wächst beim Zurückgehen wieder aus dem Player */
let zuletztGeoeffnet = "";

const app = document.getElementById("app")!;
const ruhig = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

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

const kategorienText = (w: Werk) => w.kategorien.map((k) => katalog.kategorien[k] ?? k).join(", ");
const spracheText = (code: string) => katalog.sprachen[code] ?? code;
const listeVon = (feld: "gemerkt" | "angesehen" | "gefolgt") => zustand[feld][person().id] ?? [];
const istGemerkt = (id: string) => listeVon("gemerkt").includes(id);
const istAngesehen = (id: string) => listeVon("angesehen").includes(id);
const folgtCreator = (creatorId: string) => listeVon("gefolgt").includes(creatorId);

function listeUmschalten(feld: "gemerkt" | "gefolgt", id: string) {
  aendern({ [feld]: { ...zustand[feld], [person().id]: umschalten(listeVon(feld), id) } });
}

/** Ausgeblendete Creators der aktuellen Person, mit dem Tag der Ausblendung */
const ausgeblendetVon = (): Ausgeblendet => zustand.ausgeblendet[person().id] ?? {};
const istAusgeblendet = (creatorId: string) => Object.hasOwn(ausgeblendetVon(), creatorId);

/** Gemerkt, gefolgt und ausgeblendet der aktuellen Person, als Ganzes (für «Rückgängig») */
function listenJetzt(): PersoenlicheListen {
  return { gemerkt: listeVon("gemerkt"), gefolgt: listeVon("gefolgt"), ausgeblendet: ausgeblendetVon() };
}

function listenSetzen(l: PersoenlicheListen) {
  const id = person().id;
  aendern({
    gemerkt: { ...zustand.gemerkt, [id]: l.gemerkt },
    gefolgt: { ...zustand.gefolgt, [id]: l.gefolgt },
    ausgeblendet: { ...zustand.ausgeblendet, [id]: l.ausgeblendet },
  });
}

function alsAngesehen(id: string) {
  if (istAngesehen(id)) return;
  aendern({ angesehen: { ...zustand.angesehen, [person().id]: [...listeVon("angesehen"), id] } });
}

/** Berechnet die heutige Ausgabe der Person und hält sie im Verlauf fest. */
function heutigeAusgabe(): Tagesausgabe {
  const p = person();
  const verlauf = zustand.verlauf[p.id] ?? {};
  const t = tagesausgabe(p, datum(), werke, verlauf, { wochengrenze: zustand.wochengrenze }, ausgeblendetVon());
  const bisher = verlauf[datum()];
  if (!bisher || bisher.join() !== t.ausgabe.beitragIds.join()) {
    aendern({ verlauf: { ...zustand.verlauf, [p.id]: { ...verlauf, [datum()]: t.ausgabe.beitragIds } } });
  }
  return t;
}

// ---------- Meldung mit Rückgängig ----------

let meldungZeit = 0;
function melden(text: string, rueckgaengig?: () => void) {
  const ort = document.getElementById("meldung")!;
  ort.innerHTML = `<div class="meldung-innen"><span>${esc(text)}</span>${rueckgaengig ? '<button type="button">Rückgängig</button>' : ""}</div>`;
  ort.classList.add("sichtbar");
  ort.querySelector("button")?.addEventListener("click", () => {
    rueckgaengig!();
    ort.classList.remove("sichtbar");
  });
  clearTimeout(meldungZeit);
  meldungZeit = window.setTimeout(() => ort.classList.remove("sichtbar"), 4500);
}

// ---------- Gemeinsame Teile ----------

const BEREICHE = [
  { ziel: "", text: "Ausgabe", ikon: "ausgabe" },
  { ziel: "bibliothek", text: "Bibliothek", ikon: "bibliothek" },
  { ziel: "transparenz", text: "Transparenz", ikon: "transparenz" },
] as const;

function kopf(aktiv: string): string {
  const p = person();
  return `
    <header class="kopf">
      <div class="kopf-innen">
        <a class="marke" href="#/">Social TV</a>
        <nav class="menue" aria-label="Bereiche">
          ${BEREICHE.map((b) => `<a href="#/${b.ziel}"${aktiv === b.ziel ? ' aria-current="page"' : ""}>${b.text}</a>`).join("")}
        </nav>
        <button type="button" class="profil" id="profil" aria-haspopup="dialog"
          aria-label="Ansehen als ${esc(p.name)}. Personen und Werkzeuge für Interviews">${esc(p.name[0])}</button>
      </div>
    </header>`;
}

function tabs(aktiv: string): string {
  return `
    <nav class="tabs" aria-label="Bereiche">
      ${BEREICHE.map((b) => `<a href="#/${b.ziel}"${aktiv === b.ziel ? ' aria-current="page"' : ""}>${ikonPaar(b.ikon)}<span>${b.text}</span></a>`).join("")}
    </nav>`;
}

function prototypHinweis(): string {
  return `<p class="prototyp-hinweis">Prototyp für Gespräche, nicht die fertige App.${
    werke.some((w) => w.platzhalter) ? " Die Werke sind frei lizenzierte Platzhalter." : ""
  }</p>`;
}

/** Nach jedem Zeichnen: Kopf, Ruhebilder, Übergänge */
function verbinden() {
  app.querySelector("#profil")?.addEventListener("click", blattOeffnen);
  for (const bild of app.querySelectorAll<HTMLImageElement>("img.ruhebild, img.poster, .vorschau img")) {
    if (bild.complete && bild.naturalWidth) bild.classList.add("geladen");
    else bild.addEventListener("load", () => bild.classList.add("geladen"), { once: true });
  }
  // Wer ein Werk öffnet, nimmt seine Kachel mit in den Player (View Transitions, wo vorhanden).
  for (const link of app.querySelectorAll<HTMLAnchorElement>("a[data-oeffnet]")) {
    link.addEventListener("click", (e) => {
      if (e.defaultPrevented) return;
      for (const k of app.querySelectorAll<HTMLElement>(".kachel")) k.style.viewTransitionName = "";
      const kachel = link.closest(".karte")?.querySelector<HTMLElement>(".kachel");
      if (kachel) kachel.style.viewTransitionName = "buehne";
      zuletztGeoeffnet = link.dataset.oeffnet!;
    });
  }
}

// ---------- Blatt: Ansehen als, Interview ----------

function blattOeffnen() {
  const p = person();
  const dialog = document.createElement("dialog");
  dialog.className = "blatt";
  dialog.setAttribute("aria-labelledby", "blatt-titel");
  dialog.innerHTML = `
    <div class="blatt-innen">
      <div class="griff" aria-hidden="true"></div>
      <div class="blatt-kopf">
        <h2 id="blatt-titel">Ansehen als</h2>
        <button type="button" class="symbolknopf" id="blatt-zu" aria-label="Schliessen">${ikon("zu")}</button>
      </div>
      <p class="leise" style="margin:0.25rem 0 0.5rem">Beispielpersonen für Interviews. Jede hat nur ihre eigenen Filter, sonst weiss die Ziehung nichts über sie.</p>
      <ul class="personenwahl">
        ${PERSONEN.map((x) => `
          <li><label>
            <input type="radio" name="person" value="${x.id}"${x.id === p.id ? " checked" : ""}>
            <span class="initiale" aria-hidden="true">${esc(x.name[0])}</span>
            <span class="wer"><span class="name">${esc(x.name)}</span><span class="filtertext">${esc(x.beschreibung)}</span></span>
            ${ikon("haken", "ikon haken")}
          </label></li>`).join("")}
      </ul>
      <p class="ueberzeile">Interview</p>
      <div class="blatt-zeile">
        <span>Tag <span class="wert">· ${zustand.tagVersatz ? `${esc(datumKurz(datum()))}, vorgespult` : "heute"}</span></span>
        <button type="button" class="knopf klein" id="blatt-tag">Einen Tag weiter</button>
      </div>
      <a class="blatt-zeile blatt-link" href="#/sendezeit"><span>Als Creator ansehen</span><span class="wert">Meine Sendezeit ${ikon("weiter")}</span></a>
      <a class="blatt-zeile blatt-link" href="#/werkzeuge"><span>Alle Werkzeuge</span><span class="wert">Teaser, Kachelformat, Wochengrenze ${ikon("weiter")}</span></a>
    </div>`;
  document.body.append(dialog);
  const schliessen = () => dialog.close();
  dialog.addEventListener("close", () => dialog.remove());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) schliessen(); });
  dialog.querySelector("#blatt-zu")!.addEventListener("click", schliessen);
  for (const link of dialog.querySelectorAll(".blatt-link")) link.addEventListener("click", schliessen);
  dialog.querySelector("#blatt-tag")!.addEventListener("click", () => {
    aendern({ tagVersatz: zustand.tagVersatz + 1 });
    schliessen();
    zeichnenMitUebergang();
    melden(`Vorgespult auf ${datumLang(datum())}`);
  });
  for (const r of dialog.querySelectorAll<HTMLInputElement>('input[name="person"]')) {
    r.addEventListener("change", () => {
      aendern({ personId: r.value });
      schliessen();
      zeichnenMitUebergang();
      melden(`Du siehst jetzt die Ausgabe von ${person().name}`);
    });
  }
  dialog.showModal();
}

// ---------- Rückfrage beim Ausblenden ----------

/**
 * Fragt nach, wenn die Person Werke des Creators gemerkt hat oder ihm folgt.
 * bestaetigt(gemerkteEntfernen) wird nur bei einer Wahl aufgerufen, nicht bei «Abbrechen».
 */
function rueckfrageOeffnen(creator: string, anzahlGemerkt: number, folgt: boolean, bestaetigt: (gemerkteEntfernen: boolean) => void) {
  const dialog = document.createElement("dialog");
  dialog.className = "blatt rueckfrage";
  dialog.setAttribute("aria-labelledby", "rueckfrage-titel");
  const gemerktSatz = anzahlGemerkt === 1
    ? `Du hast ein Werk von ${creator} gemerkt. Was soll damit geschehen?`
    : `Du hast ${anzahlGemerkt} Werke von ${creator} gemerkt. Was soll damit geschehen?`;
  const knoepfe = anzahlGemerkt > 0
    ? `<button type="button" class="knopf haupt" data-wahl="behalten">Gemerkte behalten, nur künftige Werke ausblenden</button>
       <button type="button" class="knopf" data-wahl="entfernen">Auch gemerkte Werke entfernen</button>`
    : `<button type="button" class="knopf haupt" data-wahl="behalten">Ausblenden und nicht mehr folgen</button>`;
  dialog.innerHTML = `
    <div class="blatt-innen">
      <div class="griff" aria-hidden="true"></div>
      <div class="blatt-kopf">
        <h2 id="rueckfrage-titel">${esc(creator)} nicht mehr zeigen?</h2>
        <button type="button" class="symbolknopf" data-wahl="abbrechen" aria-label="Schliessen">${ikon("zu")}</button>
      </div>
      <p>Werke von ${esc(creator)} erscheinen nicht mehr in deiner Ausgabe. Das gilt nur für dich. Niemand erfährt davon, auch ${esc(creator)} nicht. In der Bibliothek kannst du es jederzeit aufheben.</p>
      ${folgt ? `<p class="hinweis">${ikon("ausblenden")}<span>Du folgst ${esc(creator)}. Folgen und Ausblenden schliessen sich aus, deshalb wird das Folgen aufgehoben.</span></p>` : ""}
      ${anzahlGemerkt > 0 ? `<p>${esc(gemerktSatz)}</p>` : ""}
      <div class="knopfspalte">
        ${knoepfe}
        <button type="button" class="knopf" data-wahl="abbrechen">Abbrechen</button>
      </div>
    </div>`;
  document.body.append(dialog);
  dialog.addEventListener("close", () => dialog.remove());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  for (const b of dialog.querySelectorAll<HTMLButtonElement>("[data-wahl]")) {
    b.addEventListener("click", () => {
      const wahl = b.dataset.wahl;
      dialog.close();
      if (wahl === "behalten") bestaetigt(false);
      if (wahl === "entfernen") bestaetigt(true);
    });
  }
  dialog.showModal();
}

// ---------- Discover ----------

/**
 * Eine Karte im Raster: Ausgabe und Bibliothek zeigen Werke gleich gross.
 * unter ersetzt die Kategorien in der Metazeile, entfernen setzt einen Knopf auf das Bild.
 */
function kachel(w: Werk, optionen: { unter?: string; entfernen?: string } = {}): string {
  const ziel = `#/werk/${encodeURIComponent(w.id)}`;
  const medien = w.teaser
    ? `<img class="ruhebild" src="${esc(w.standbild ?? "")}" alt="" loading="lazy" decoding="async">
       <video class="teaser" src="${esc(w.teaser)}" muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
       <span class="marke-teaser">${ikon("play")}Teaser</span>
       <span class="fortschritt" aria-hidden="true"></span>`
    : "";
  const meta = [optionen.unter ?? kategorienText(w)].filter(Boolean).map(esc);
  if (istAngesehen(w.id)) meta.push(`<span class="angesehen">${ikon("auge")}Angesehen</span>`);
  const name = w.id === zuletztGeoeffnet ? ' style="view-transition-name:buehne"' : "";
  return `
    <li class="karte" data-werk="${esc(w.id)}">
      <a class="kachel" href="${ziel}" data-oeffnet="${esc(w.id)}" aria-label="${esc(w.titel)} von ${esc(w.creator)}"${name}>
        <span class="kachel-titel" aria-hidden="true">${esc(w.titel)}</span>
        ${medien}
        ${w.dauer ? `<span class="marke-dauer">${esc(dauerText(w.dauer))}</span>` : ""}
      </a>
      <a class="karte-text" href="${ziel}" data-oeffnet="${esc(w.id)}" tabindex="-1">
        <span class="titel">${esc(w.titel)}</span>
        <span class="meta">${[esc(w.creator), ...meta].join(" · ")}</span>
      </a>
      ${optionen.entfernen ? `<button type="button" class="entfernen" data-entfernen="${esc(w.id)}" aria-label="${esc(optionen.entfernen)}">${ikon("zu")}</button>` : ""}
    </li>`;
}

function discover() {
  const t = heutigeAusgabe();
  const p = person();
  // Heute ausgeblendete Creators verschwinden sofort, ohne neue Ziehung; die Engine erhält sie ab morgen.
  // Der Verlauf hält weiter die ungefilterte Ausgabe der Engine fest.
  const ids = t.ausgabe.beitragIds.filter((id) => !istAusgeblendet(werkNachId.get(id)!.creatorId));
  const voll = ids.length === t.konfig.ausgabeGroesse;
  const wochentag = datumFormat(datum(), { weekday: "long" });
  const tagMonat = datumFormat(datum(), { day: "numeric", month: "long" });

  const ende = ids.length === 0
    ? `<h2>Heute gibt es nichts Neues für dich.</h2><p>Zu deinen Filtern passt heute kein Werk, das du nicht schon gesehen hast. Morgen gibt es eine neue Ausgabe.</p>`
    : voll
      ? `<h2>Das war die heutige Ausgabe.</h2><p>Morgen liegt eine neue für dich bereit.</p>`
      : `<h2>Das war die heutige Ausgabe.</h2><p>Heute passten nur so viele Werke zu deinen Filtern. Die Ausgabe wird nie mit Wiederholungen aufgefüllt. Morgen gibt es eine neue.</p>`;

  app.innerHTML = `
    ${kopf("")}
    <main class="seite mit-tabs" id="inhalt">
      <div class="ausgabe-kopf">
        <p class="tag">${esc(wochentag)}${zustand.tagVersatz ? " · vorgespult" : ""}</p>
        <h1>${esc(tagMonat)}</h1>
        <p>Die Ausgabe für ${esc(p.name)}, fair gezogen. <a href="#/transparenz">Wie?</a></p>
      </div>
      <h2 class="nur-vorleser">Tagesausgabe, ${ids.length} Werke</h2>
      <ol class="raster${zustand.kachelformat === "4:5" ? " format-4-5" : ""}">
        ${ids.map((id) => kachel(werkNachId.get(id)!)).join("")}
      </ol>
      <section class="ende" aria-label="Ende der Ausgabe">
        ${ikon("mond")}
        ${ende}
        <div class="knopfreihe">
          <a class="knopf haupt" href="#/bibliothek">Zur Bibliothek</a>
          <a class="knopf" href="#/transparenz">Wie wurde heute gezogen?</a>
        </div>
      </section>
      <footer class="fuss">${prototypHinweis()}</footer>
    </main>
    ${tabs("")}`;
  verbinden();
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
  const maus = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const modus = ruhig() ? "tippen" : zustand.teaserModus;
  const beimDarueberfahren = modus === "zeigen" && maus;
  const automatisch = modus === "automatisch";
  const karten = [...app.querySelectorAll<HTMLElement>(".karte")].filter((k) => k.querySelector("video.teaser"));
  const videoVon = (karte: Element) => karte.querySelector<HTMLVideoElement>("video.teaser")!;

  const anhalten = (karte: Element) => {
    videoVon(karte).pause();
    karte.classList.remove("spielt");
  };
  const abspielen = (karte: HTMLElement) => {
    // Es läuft immer höchstens ein Teaser.
    for (const andere of karten) if (andere !== karte && andere.classList.contains("spielt")) anhalten(andere);
    const video = videoVon(karte);
    video.preload = "auto";
    karte.classList.remove("spielt");
    void karte.offsetWidth; // Fortschrittsstrich von vorne beginnen
    karte.classList.add("spielt");
    video.currentTime = 0;
    video.play().catch(() => karte.classList.remove("spielt"));
  };

  for (const karte of karten) {
    const video = videoVon(karte);
    video.addEventListener("loadedmetadata", () => karte.style.setProperty("--laenge", `${video.duration}s`));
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
        if (!e.target.classList.contains("gespielt")) abspielen(e.target as HTMLElement);
        beobachter.unobserve(e.target);
      }
    },
    { threshold: 0.75 },
  );
  for (const k of karten) beobachter.observe(k);
  aufraeumen.push(() => beobachter.disconnect());
}

// ---------- Watch ----------

const HERKUNFT_TEXT: Record<string, string> = { "": "Ausgabe", bibliothek: "Bibliothek", transparenz: "Transparenz" };

function watch(id: string) {
  const w = werkNachId.get(id);
  const zurueckZiel = `#/${herkunft}`;
  const zurueckText = HERKUNFT_TEXT[herkunft] ?? "Ausgabe";
  if (!w) {
    app.innerHTML = `${kopf("")}<main class="schmal mit-tabs"><div class="ausgabe-kopf"><h1>Nicht gefunden</h1><p>Dieses Werk gibt es im Katalog nicht.</p></div><p><a class="knopf" href="#/">Zur Ausgabe</a></p></main>${tabs("")}`;
    verbinden();
    return;
  }
  alsAngesehen(w.id);
  zuletztGeoeffnet = w.id;
  const quelle = quellenName(w.quelle);
  const hoch = w.format === "hoch";
  const poster = w.standbild ? `<img class="poster" src="${esc(w.standbild)}" alt="">` : "";
  const merkenKnopf = `<button type="button" class="knopf haupt merken">${ikonPaar("merken")}<span></span></button>`;
  // Ausblenden gilt dem Creator, nicht dem Werk: es steht beim Namen neben Folgen. Nach dem Video fehlt die
  // Creator-Zeile, dort nennt der Knopf den Namen.
  const ausblendenKnopf = (mitName: boolean) =>
    `<button type="button" class="knopf ausblenden${mitName ? "" : " klein"}" data-mit-name="${mitName}">${ikon("ausblenden")}<span></span></button>`;

  app.innerHTML = `
    <div class="watch-leiste">
      <a class="zurueck" href="${zurueckZiel}">${ikon("zurueck")}${esc(zurueckText)}</a>
      <button type="button" class="symbolknopf" id="teilen" aria-label="Teilen">${ikon("teilen")}</button>
    </div>
    <main class="watch mit-tabs" id="inhalt">
      <div class="buehne ${hoch ? "hoch" : "quer"}">
        ${hoch ? `<div class="poster-rahmen">${poster}</div>` : poster}
        <iframe src="${esc(einbettungsAdresse(w))}" title="${esc(w.titel)}, Wiedergabe über ${quelle}"
          allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen
          referrerpolicy="strict-origin-when-cross-origin"></iframe>
        <div class="nach-dem-video" hidden>
          <p class="still">Ende.</p>
          <div class="aktionen">
            ${merkenKnopf}
            ${ausblendenKnopf(true)}
          </div>
        </div>
      </div>
      <p class="quelle">Wiedergabe über ${quelle} · <a href="${esc(w.link)}" target="_blank" rel="noopener">dort öffnen</a></p>
      <h1>${esc(w.titel)}</h1>
      <p class="meta">${[dauerText(w.dauer), kategorienText(w), spracheText(w.sprache)].filter(Boolean).map(esc).join(" · ")}</p>
      <div class="creator-zeile">
        <div class="creator-name"><span class="initiale" aria-hidden="true">${esc(w.creator[0]?.toUpperCase() ?? "")}</span><span>${esc(w.creator)}</span></div>
        <div class="creator-befehle">
          <button type="button" class="knopf klein folgen"></button>
          ${ausblendenKnopf(false)}
        </div>
      </div>
      <div class="aktionen unten">
        ${merkenKnopf}
      </div>
      ${w.platzhalter ? `<p class="lizenz">Platzhalter für den Prototyp. ${esc(w.quellenangabe ?? "")}${w.lizenz ? `, Lizenz ${esc(w.lizenz)}` : ""}.</p>` : ""}
    </main>
    ${tabs(herkunft)}`;
  verbinden();

  // Merken, Folgen und Ausblenden: nach jeder Änderung nur beschriften, nie neu zeichnen (sonst lädt der Player neu).
  const merkenKnoepfe = app.querySelectorAll<HTMLButtonElement>("button.merken");
  const ausblendenKnoepfe = app.querySelectorAll<HTMLButtonElement>("button.ausblenden");
  const folgenKnopf = app.querySelector<HTMLButtonElement>("button.folgen")!;
  const beschriften = () => {
    for (const b of merkenKnoepfe) {
      b.querySelector("span")!.textContent = istGemerkt(w.id) ? "Gemerkt" : "Merken";
      b.setAttribute("aria-pressed", String(istGemerkt(w.id)));
    }
    const aus = istAusgeblendet(w.creatorId);
    for (const b of ausblendenKnoepfe) {
      const mitName = b.dataset.mitName === "true";
      b.querySelector("span")!.textContent = mitName
        ? `${w.creator} ${aus ? "ausgeblendet" : "ausblenden"}`
        : aus ? "Ausgeblendet" : "Ausblenden";
      b.setAttribute("aria-pressed", String(aus));
      b.setAttribute("aria-label", aus ? `${w.creator} wieder in der Ausgabe zeigen` : `${w.creator} mir nicht mehr zeigen`);
    }
    const folgt = folgtCreator(w.creatorId);
    folgenKnopf.textContent = folgt ? "Du folgst" : "Folgen";
    folgenKnopf.setAttribute("aria-pressed", String(folgt));
  };
  /** Setzt die Listen, beschriftet und meldet; «Rückgängig» stellt den ganzen vorherigen Stand her. */
  const aendernMitRueckgaengig = (vorher: PersoenlicheListen, nachher: PersoenlicheListen, text: string) => {
    listenSetzen(nachher);
    beschriften();
    melden(text, () => { listenSetzen(vorher); beschriften(); });
  };
  beschriften();

  for (const b of merkenKnoepfe) {
    b.addEventListener("click", () => {
      const vorher = listenJetzt();
      const nachher = { ...vorher, gemerkt: umschalten(vorher.gemerkt, w.id) };
      aendernMitRueckgaengig(vorher, nachher, nachher.gemerkt.includes(w.id) ? "Gemerkt, in deiner Bibliothek" : "Nicht mehr gemerkt");
    });
  }

  // F4: privat folgen, ohne Zahlen. Folgen hebt eine Ausblendung auf.
  folgenKnopf.addEventListener("click", () => {
    const vorher = listenJetzt();
    const nachher = folgenUmschalten(vorher, w.creatorId);
    const folgt = nachher.gefolgt.includes(w.creatorId);
    const warAusgeblendet = Object.hasOwn(vorher.ausgeblendet, w.creatorId);
    aendernMitRueckgaengig(vorher, nachher,
      !folgt ? `Du folgst ${w.creator} nicht mehr.`
        : warAusgeblendet ? `Du folgst ${w.creator}. Die Ausblendung ist aufgehoben.`
          : `Du folgst ${w.creator}`);
  });

  // «Diesen Creator mir nicht mehr zeigen»: privat, ohne Zahlen, wirkt nur auf die eigene Ausgabe
  for (const b of ausblendenKnoepfe) {
    b.addEventListener("click", () => {
      const vorher = listenJetzt();
      if (istAusgeblendet(w.creatorId)) {
        aendernMitRueckgaengig(vorher, { ...vorher, ausgeblendet: wiederZeigen(vorher.ausgeblendet, w.creatorId) },
          `${w.creator} kann wieder in deiner Ausgabe erscheinen.`);
        return;
      }
      const { gemerkteWerke, folgt } = rueckfrageZumAusblenden(vorher, w.creatorId, werke);
      const ausfuehren = (gemerkteEntfernen: boolean) => {
        const teile = [`${w.creator} erscheint nicht mehr in deiner Ausgabe`];
        if (folgt) teile.push("du folgst nicht mehr");
        if (gemerkteEntfernen && gemerkteWerke.length) teile.push("gemerkte Werke entfernt");
        aendernMitRueckgaengig(vorher, ausblenden(vorher, w.creatorId, datum(), werke, gemerkteEntfernen), teile.join(", "));
      };
      if (gemerkteWerke.length === 0 && !folgt) ausfuehren(false);
      else rueckfrageOeffnen(w.creator, gemerkteWerke.length, folgt, ausfuehren);
    });
  }

  // Teilen: Teilen-Menü des Geräts, sonst Link kopieren
  app.querySelector("#teilen")!.addEventListener("click", async () => {
    const daten = { title: w.titel, text: `${w.titel} von ${w.creator}`, url: location.href };
    if (navigator.share) {
      try { await navigator.share(daten); } catch { /* abgebrochen */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(location.href);
      melden("Link kopiert");
    } catch {
      melden("Kopieren ging nicht. Der Link steht in der Adresszeile.");
    }
  });

  const iframe = app.querySelector("iframe")!;
  iframe.addEventListener("load", () => iframe.classList.add("bereit"), { once: true });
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

// ---------- Bibliothek ----------

function bibliothek() {
  const p = person();
  const gefolgt = listeVon("gefolgt");
  const creatorName = new Map(werke.map((w) => [w.creatorId, w.creator]));
  const neu = neuVonGefolgten(werke, gefolgt, datum());
  const ausgeblendetListe = Object.keys(ausgeblendetVon()).sort((a, b) =>
    (creatorName.get(a) ?? a).localeCompare(creatorName.get(b) ?? b, "de"));
  const gemerkt = listeVon("gemerkt").filter((id) => werkNachId.has(id)).map((id) => werkNachId.get(id)!).reverse();

  const gefolgtListe = gefolgt.length
    ? `<p class="ueberzeile">Du folgst</p>
      <ul class="chips">${gefolgt.map((c) => `<li class="chip"><span class="initiale" aria-hidden="true">${esc((creatorName.get(c) ?? c)[0].toUpperCase())}</span>${esc(creatorName.get(c) ?? c)}<button type="button" data-entfolgen="${esc(c)}" aria-label="${esc(creatorName.get(c) ?? c)} nicht mehr folgen">${ikon("zu")}</button></li>`).join("")}</ul>`
    : "";
  const neuTeil = gefolgt.length === 0
    ? `<div class="leer"><p>Folge Creators auf der Seite eines Werks. Ihre neuen Werke erscheinen dann hier, nicht in der Ausgabe. Niemand sieht, wem du folgst, auch die Creators nicht.</p></div>`
    : neu.length
      ? `<ol class="raster">${neu.map((w) => kachel(w, { unter: vorTagen(w.datum, datum()) })).join("")}</ol>`
      : `<div class="leer"><p>In den letzten ${NEU_IN_BIBLIOTHEK_TAGE} Tagen kam von ihnen nichts Neues.</p></div>`;

  app.innerHTML = `
    ${kopf("bibliothek")}
    <main class="seite bibliothek mit-tabs" id="inhalt">
      <div class="ausgabe-kopf">
        <p class="tag">Für ${esc(p.name)}</p>
        <h1>Bibliothek</h1>
        <p>Nur für dich sichtbar. Was du merkst und wem du folgst, beeinflusst die Ausgabe nicht. Nur wen du ausblendest, fehlt in deiner Ausgabe.</p>
        ${gefolgtListe}
      </div>
      <h2>Neu von Creators, denen du folgst</h2>
      ${neuTeil}
      <h2>Gemerkt</h2>
      ${gemerkt.length
        ? `<ol class="raster">${gemerkt.map((w) => kachel(w, { unter: kategorienText(w), entfernen: `${w.titel} aus Gemerkt entfernen` })).join("")}</ol>`
        : `<div class="leer"><p>Noch nichts gemerkt. Merken kannst du ein Werk auf seiner Seite.</p></div>`}
      <h2>Ausgeblendet</h2>
      ${ausgeblendetListe.length
        ? `<p class="leise">Diese Creators erscheinen nicht mehr in deiner Ausgabe. Niemand erfährt davon, auch sie nicht.</p>
      <ul class="chips">${ausgeblendetListe.map((c) => `<li class="chip gedaempft"><span class="initiale" aria-hidden="true">${esc((creatorName.get(c) ?? c)[0].toUpperCase())}</span>${esc(creatorName.get(c) ?? c)}<button type="button" data-wiederzeigen="${esc(c)}" aria-label="${esc(creatorName.get(c) ?? c)} wieder zeigen">${ikon("zu")}</button></li>`).join("")}</ul>`
        : `<div class="leer"><p>Niemand ausgeblendet. Mit «Ausblenden» neben dem Namen auf der Seite eines Werks erscheint ein Creator nicht mehr in deiner Ausgabe.</p></div>`}
      <footer class="fuss">${prototypHinweis()}</footer>
    </main>
    ${tabs("bibliothek")}`;
  // Ein Werk kann neu und gemerkt sein: nur eine Kachel darf in den Player übergehen.
  for (const k of [...app.querySelectorAll<HTMLElement>(".kachel[style]")].slice(1)) k.style.viewTransitionName = "";
  verbinden();
  teaserVerbinden();

  for (const b of app.querySelectorAll<HTMLButtonElement>("[data-entfernen]")) {
    b.addEventListener("click", () => {
      const id = b.dataset.entfernen!;
      listeUmschalten("gemerkt", id);
      zeichnen();
      melden("Aus Gemerkt entfernt", () => { listeUmschalten("gemerkt", id); zeichnen(); });
    });
  }
  for (const b of app.querySelectorAll<HTMLButtonElement>("[data-wiederzeigen]")) {
    b.addEventListener("click", () => {
      const c = b.dataset.wiederzeigen!;
      const vorher = listenJetzt();
      listenSetzen({ ...vorher, ausgeblendet: wiederZeigen(vorher.ausgeblendet, c) });
      zeichnen();
      melden(`${creatorName.get(c) ?? c} kann wieder in deiner Ausgabe erscheinen.`, () => { listenSetzen(vorher); zeichnen(); });
    });
  }
  for (const b of app.querySelectorAll<HTMLButtonElement>("[data-entfolgen]")) {
    b.addEventListener("click", () => {
      const c = b.dataset.entfolgen!;
      listeUmschalten("gefolgt", c);
      zeichnen();
      melden(`Du folgst ${creatorName.get(c) ?? c} nicht mehr`, () => { listeUmschalten("gefolgt", c); zeichnen(); });
    });
  }
}

// ---------- Transparenz ----------

function transparenz() {
  const t = heutigeAusgabe();
  const p = person();
  const nachZiehung = [...t.ausgabe.protokoll].sort((a, b) => a.ziehungNr - b.ziehungNr);
  const quoten = t.konfig.quoten;
  const prozent = (x: number) => `${Math.round(x * 100)} %`;
  const anzahlAusgeblendet = Object.keys(ausgeblendetVon()).length;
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
    <main class="schmal transparenz mit-tabs" id="inhalt">
      <div class="ausgabe-kopf">
        <p class="tag">Für ${esc(p.name)}</p>
        <h1>So wurde deine Ausgabe gezogen</h1>
      </div>
      <p>Niemand hat diese Ausgabe ausgewählt, auch kein Algorithmus, der dich beobachtet. Sie ist eine Ziehung nach öffentlichen Regeln. Die Ziehung kennt von jedem Werk nur vier Dinge: Alter, Kategorie, Sprache und wie oft sein Teaser schon gezeigt wurde. Klicks, Wiedergabezeit, Merken, Folgen oder Likes kennt sie nicht.</p>

      <h2>Die Regeln</h2>
      <ol class="regeln">
        <li>Für jeden der ${t.konfig.ausgabeGroesse} Plätze wird ein Pool gezogen: Neu (jünger als ${t.konfig.neuTage} Tage) ${prozent(quoten.neu)}, Wenig gezeigt ${prozent(quoten.wenigGezeigt)}, Archiv (älter als ${t.konfig.archivTage} Tage) ${prozent(quoten.archiv)}, Zufall ${prozent(quoten.zufall)}.</li>
        <li>Es zählen nur deine eigenen Filter: ${esc(filterText)}. Der Zufalls-Pool ignoriert die Kategorien, damit du auch Neues entdeckst. Creators, die du ausgeblendet hast, werden für dich nie gezogen, auch nicht im Zufalls-Pool. Das gilt nur für dich.${anzahlAusgeblendet ? ` Du hast ${anzahlAusgeblendet === 1 ? "einen Creator" : `${anzahlAusgeblendet} Creators`} ausgeblendet. Eine neue Ausblendung gilt für die Ziehung ab der nächsten Ausgabe; heute fehlen die Werke bereits in deinem Raster.` : ""}</li>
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
      <p><button type="button" class="knopf haupt" id="nachrechnen">Selbst nachrechnen</button></p>
      <p id="pruefung" class="pruefung" aria-live="polite"></p>

      <h2>Das Protokoll deiner Ausgabe</h2>
      <p class="leise">${esc(datumLang(datum()))} · für ${esc(p.name)} · Pools heute für alle gleich: Neu ${t.poolGroessen.neu}, Wenig gezeigt ${t.poolGroessen.wenigGezeigt}, Archiv ${t.poolGroessen.archiv}, Zufall ${t.poolGroessen.zufall} Werke</p>
      ${zeilen ? `<ol class="protokoll">${zeilen}</ol>` : `<p>Heute gab es keine Ziehung, weil kein Werk zu deinen Filtern passte.</p>`}
      <footer class="fuss">${prototypHinweis()}</footer>
    </main>
    ${tabs("transparenz")}`;
  verbinden();

  app.querySelector("#nachrechnen")!.addEventListener("click", () => {
    const r = nachrechnen(t, werke);
    app.querySelector("#pruefung")!.innerHTML =
      `${r.seedPasst ? "✓ Der Seed passt zum veröffentlichten Fingerabdruck." : "✗ Der Seed passt nicht zum Fingerabdruck."}<br>` +
      `${r.ausgabePasst ? "✓ Deine Ausgabe folgt genau aus Seed und Regeln." : "✗ Die Ausgabe lässt sich nicht nachrechnen."}`;
  });
}

// ---------- Meine Sendezeit (Creator-Sicht) ----------

interface SendezeitRechnung {
  sendezeit: Map<string, CreatorSendezeit>;
  nutzung: Map<string, CreatorNutzung>;
  regel: number;
  creators: number;
}

/** Ergebnis pro Tag und Wochengrenze, nur im Speicher (die Rechnung dauert auf dem Handy etwa eine Sekunde). */
const sendezeitSpeicher = new Map<string, SendezeitRechnung>();
const SENDEZEIT_TAGE = 7;
const zahl = (n: number) => Math.round(n).toLocaleString("de-CH");
const prozentText = (x: number) => `${Math.round(x * 100)} %`;

function sendezeitSchluessel(): string {
  return `${datum()}|${zustand.wochengrenze ?? "aus"}`;
}

function sendezeitRechnen(): SendezeitRechnung {
  const schluessel = sendezeitSchluessel();
  let r = sendezeitSpeicher.get(schluessel);
  if (!r) {
    const sendezeit = sendezeitSimulieren(werke, datum(), { wochengrenze: zustand.wochengrenze }, SENDEZEIT_TAGE);
    r = {
      sendezeit,
      nutzung: nutzungSimulieren(sendezeit, werke, datum()),
      regel: regelwert(sendezeit, werke, datum()),
      creators: aktiveCreators(werke, datum()).length,
    };
    sendezeitSpeicher.set(schluessel, r);
  }
  return r;
}

/** «a», «a und b», «a, b und c» */
function aufzaehlung(teile: string[]): string {
  return teile.length < 2 ? teile.join("") : `${teile.slice(0, -1).join(", ")} und ${teile[teile.length - 1]}`;
}

function sendezeitKopf(inhalt: string): string {
  return `
    ${kopf("sendezeit")}
    <main class="schmal sendezeit mit-tabs" id="inhalt">
      <div class="ausgabe-kopf">
        <p class="tag">Creator-Sicht im Prototyp</p>
        <h1>Meine Sendezeit</h1>
        <p>Nur für dich sichtbar. Diese Zahlen sieht niemand sonst und sie beeinflussen die Ziehung nicht.</p>
      </div>
      ${inhalt}
      <footer class="fuss">${prototypHinweis()}</footer>
    </main>
    ${tabs("sendezeit")}`;
}

function sendezeitAuswahl() {
  const creators = [...new Map(werke.map((w) => [w.creatorId, w.creator])).entries()]
    .sort((a, b) => a[1].localeCompare(b[1], "de"));
  app.innerHTML = sendezeitKopf(`
    <h2>Als wer ansehen?</h2>
    <p class="leise">Wähle einen Creator aus dem Katalog. Die Liste ist alphabetisch, nicht nach Zahlen geordnet.</p>
    <ul class="creatorwahl">
      ${creators.map(([id, name]) => `
        <li><a href="#/sendezeit/${encodeURIComponent(id)}">
          <span class="initiale" aria-hidden="true">${esc(name[0].toUpperCase())}</span>
          <span class="name">${esc(name)}</span>${ikon("weiter")}
        </a></li>`).join("")}
    </ul>`);
  verbinden();
}

function sendezeitAnsicht(creatorId: string) {
  const eigeneWerke = werke.filter((w) => w.creatorId === creatorId);
  if (!eigeneWerke.length) return sendezeitAuswahl();
  const name = eigeneWerke[0].creator;
  const kopfZeile = `
    <div class="creator-zeile">
      <div class="creator-name"><span class="initiale" aria-hidden="true">${esc(name[0].toUpperCase())}</span><span>${esc(name)}</span></div>
      <a class="knopf klein" href="#/sendezeit">Wechseln</a>
    </div>`;

  // Die Rechnung dauert spürbar: erst einen Hinweis zeichnen, dann rechnen.
  if (!sendezeitSpeicher.has(sendezeitSchluessel())) {
    app.innerHTML = sendezeitKopf(`${kopfZeile}<p class="rechnet" role="status">Rechne die nächsten ${SENDEZEIT_TAGE} Tage durch …</p>`);
    verbinden();
    const pfad = pfadJetzt();
    const zeitgeber = setTimeout(() => {
      sendezeitRechnen();
      if (pfadJetzt() === pfad) sendezeitAnsicht(creatorId);
    }, 30);
    aufraeumen.push(() => clearTimeout(zeitgeber));
    return;
  }

  const r = sendezeitRechnen();
  const s = r.sendezeit.get(creatorId)!;
  const n = r.nutzung.get(creatorId)!;
  const konfig = konfiguration({ wochengrenze: zustand.wochengrenze });
  const plaetze = s.werke.reduce((a, w) => a + w.ausspielungen, 0);
  const sendezeitGesamt = n.werke.reduce((a, w) => a + w.sendezeitSekunden, 0);
  const nutzungVon = new Map(n.werke.map((w) => [w.werkId, w]));
  const stand = new Map(s.werke.map((w) => [w.werkId, w]));
  // Nach Datum, neueste zuerst; nie nach Ausspielungen oder Sendezeit.
  const reihenfolge = [...eigeneWerke].sort((a, b) => b.datum.localeCompare(a.datum));
  const simuliert = `<span class="marke-simuliert">simuliert</span>`;

  const karten = reihenfolge.map((w) => {
    const g = garantieStand(w, werke, datum(), konfig);
    const v = stand.get(w.id)!;
    const u = nutzungVon.get(w.id)!;
    const poolListe = `${g.pools.length === 1 ? "im Pool" : "in den Pools"} ${aufzaehlung(g.pools.map((p) => POOL_TEXT[p]))}`;
    const garantie = g.nochNeuTage
      ? `Noch ${g.nochNeuTage} ${g.nochNeuTage === 1 ? "Tag" : "Tage"} im Neu-Pool. Heute ${poolListe}.`
      : g.pools.length ? `Heute ${poolListe}.` : "Noch nicht veröffentlicht.";
    const herkunft = POOL_NAMEN.filter((p) => v.proPool[p]).map((p) => `${zahl(v.proPool[p])} aus ${POOL_TEXT[p]}`);
    return `
      <li class="werk-sendezeit">
        <a class="kachel klein" href="#/werk/${encodeURIComponent(w.id)}" aria-label="${esc(w.titel)} ansehen">
          ${w.standbild ? `<img class="ruhebild" src="${esc(w.standbild)}" alt="" loading="lazy" decoding="async">` : ""}
          ${w.dauer ? `<span class="marke-dauer">${esc(dauerText(w.dauer))}</span>` : ""}
        </a>
        <div class="werk-text">
          <h3>${esc(w.titel)}</h3>
          <p class="meta">${[dauerText(w.dauer), `veröffentlicht ${vorTagen(w.datum, datum())}`].filter(Boolean).map(esc).join(" · ")}</p>
        </div>
        <div class="bloecke">
        <section class="kennzahlen" aria-label="Verteilung">
          <h4 class="ueberzeile">Verteilung</h4>
          <p>${esc(garantie)}</p>
          <dl>
            <div><dt>Teaser ausgespielt</dt><dd>${zahl(v.ausspielungen)}</dd></div>
            <div><dt>Herkunft</dt><dd>${herkunft.length ? esc(herkunft.join(", ")) : "in diesen Tagen nicht gezogen"}</dd></div>
          </dl>
        </section>
        <section class="kennzahlen simuliert" aria-label="Nutzung, simuliert, nicht gemessen">
          <h4 class="ueberzeile">Nutzung ${simuliert}</h4>
          <dl>
            <div><dt>Wiedergaben</dt><dd>${zahl(u.wiedergaben)}</dd></div>
            <div><dt>Sendezeit</dt><dd>${esc(sendezeitText(u.sendezeitSekunden))}</dd></div>
            <div><dt>Geschauter Anteil</dt><dd>${u.wiedergaben ? prozentText(u.geschauterAnteil) : "–"}</dd></div>
            <div><dt>Gemerkt</dt><dd>${zahl(u.gemerkt)}</dd></div>
          </dl>
        </section>
        </div>
      </li>`;
  });

  const grenze = zustand.wochengrenze === undefined ? "" : ` Die Wochengrenze aus den Werkzeugen ist eingeschaltet: höchstens ${zustand.wochengrenze} Teaser pro Creator, Person und 7 Tage.`;

  app.innerHTML = sendezeitKopf(`
    ${kopfZeile}
    <p class="zusammenfassung">In den nächsten ${SENDEZEIT_TAGE} Tagen kämst du bei einem Publikum von ${zahl(s.publikum)} Mitgliedern in <strong>${zahl(s.ausgabenMitCreator)} von ${zahl(s.ausgabenGesamt)} Ausgaben</strong> vor, mit ${zahl(plaetze)} ${plaetze === 1 ? "Platz" : "Plätzen"} für deine Teaser.</p>
    <div class="regel">
      <p><strong>Gleiches Los für alle:</strong> Bei ${zahl(r.creators)} Creators entfallen auf jeden rund ${zahl(r.regel)} Plätze.</p>
      <p class="leise">Warum deine Zahl davon abweichen kann, hat nur Gründe aus den Regeln: Mitglieder wählen Sprachen und Kategorien selbst, und nur wer zu ihren Filtern passt, kommt in ihre Ausgabe. Neue Werke liegen ${konfig.neuTage} Tage im Neu-Pool. Jeder Teaser erscheint einer Person höchstens ${konfig.maxAnsichtenProTeaser}-mal. Gezogen wird zuerst ein Creator, dann eines seiner Werke; hat eine Person die Werke der anderen schon gesehen, füllen Creators mit weiteren Werken die freien Plätze.${esc(grenze)}</p>
    </div>

    <h2>Deine Werke</h2>
    <ol class="werke-sendezeit">${karten.join("")}</ol>

    <h2>Gesamt ${simuliert}</h2>
    <dl class="gesamt">
      <div><dt>Sendezeit aller Werke</dt><dd>${esc(sendezeitText(sendezeitGesamt))}</dd></div>
      <div><dt>Mitglieder, die dir privat folgen</dt><dd>${zahl(n.folgende)}</dd></div>
    </dl>
    <p class="leise">Simuliert, nicht gemessen. Der Prototyp zählt keine echten Wiedergaben; die Werke sind Platzhalter anderer Creators.</p>

    <details class="erklaerung">
      <summary>Wie entstehen diese Zahlen?</summary>
      <p><strong>Verteilung:</strong> Ein simuliertes Publikum von ${zahl(s.publikum)} Mitgliedern, je ${zahl(s.publikum / PERSONEN.length)} mit den Filtern jeder Beispielperson, erhält ${SENDEZEIT_TAGE} Tage lang ab ${esc(datumKurz(datum()))} seine Tagesausgabe von der echten Verteil-Engine, mit dem Tagesseed des jeweiligen Tages. Was ein Mitglied gesehen hat, zählt wie in der App ab dem nächsten Tag. Gezählt wird, wie oft deine Teaser in diesen Ausgaben stehen und aus welchem Pool sie gezogen wurden.</p>
      <p><strong>Grenze:</strong> Die Ausspielungszähler im Katalog bleiben während der simulierten Tage fest. Im echten Betrieb zählen sie mit und gleichen über den Pool «Wenig gezeigt» zusätzlich aus.</p>
      <p><strong>Nutzung:</strong> erfunden nach festen Raten, für alle Werke gleich. ${prozentText(RATE_OEFFNEN)} der Ausspielungen werden geöffnet. Geschaut wird ein Anteil zwischen ${prozentText(ANTEIL_MIN)} und ${prozentText(ANTEIL_MAX)} des Werks, gleichmässig verteilt; daraus und aus der Dauer folgt die Sendezeit. ${prozentText(RATE_MERKEN)} der Wiedergaben führen zu «Gemerkt». ${prozentText(RATE_FOLGEN)} der Mitglieder, die ein Werk von dir geöffnet haben, folgen dir privat. Unterschiede zwischen deinen Werken entstehen nur aus Ausspielungen und Dauer.</p>
      <p><strong>Nutzungszahlen beeinflussen die Ziehung nie.</strong> Wer dich ausgeblendet hat, wird nicht gezählt und nicht angezeigt.</p>
    </details>`);
  verbinden();
}

// ---------- Werkzeuge für Interviews ----------

function werkzeuge() {
  const p = person();
  const grenzen: (number | undefined)[] = [undefined, 2, 1];
  const simulationen = grenzen.map((g) => wocheSimulieren(p, datum(), werke, { wochengrenze: g }, 7, ausgeblendetVon()));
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
    <main class="schmal werkzeuge mit-tabs" id="inhalt">
      <div class="ausgabe-kopf">
        <p class="tag">Nur für Interviews</p>
        <h1>Werkzeuge</h1>
        <p>Diese Seite gehört nicht zur App. Sie hilft, offene Entscheidungen im Gespräch zu vergleichen.</p>
      </div>

      <h2>Tag</h2>
      <p>Angezeigt wird: <strong>${esc(datumLang(datum()))}</strong>${zustand.tagVersatz ? ` (heute + ${zustand.tagVersatz} ${zustand.tagVersatz === 1 ? "Tag" : "Tage"})` : ""}.</p>
      <p class="knopfreihe">
        <button type="button" class="knopf" id="tag-weiter">Einen Tag weiter</button>
        <button type="button" class="knopf" id="tag-heute"${zustand.tagVersatz ? "" : " disabled"}>Zurück auf heute</button>
        <button type="button" class="knopf" id="verlauf-weg">Verlauf aller Personen löschen</button>
      </p>
      <p class="leise">Jede Ausgabe zählt ab dem nächsten Tag als gesehen. So lässt sich zeigen, wie sich die Ausgabe von Tag zu Tag verändert und wie sie bei einem kleinen Katalog kürzer wird, statt sich zu wiederholen.</p>

      <h2>Creator-Sicht</h2>
      <p>Wie sieht die garantierte Sendezeit für einen Creator aus? <a href="#/sendezeit">Meine Sendezeit</a> zeigt es für einen Creator aus dem Katalog, mit simuliertem Publikum und simulierter Nutzung. Die Wochengrenze unten gilt auch dort.</p>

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
    </main>
    ${tabs("werkzeuge")}`;
  verbinden();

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
    melden("Verlauf gelöscht");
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

function pfadJetzt(): string {
  const pfad = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  return pfad === "gemerkt" ? "bibliothek" : pfad;
}

function zeichnen() {
  for (const f of aufraeumen) f();
  aufraeumen = [];
  const pfad = pfadJetzt();
  const [bereich, rest] = [pfad.split("/")[0], pfad.split("/").slice(1).join("/")];
  if (bereich === "werk") watch(rest);
  else if (bereich === "transparenz") transparenz();
  else if (bereich === "bibliothek") bibliothek();
  else if (bereich === "werkzeuge") werkzeuge();
  else if (bereich === "sendezeit") rest ? sendezeitAnsicht(rest) : sendezeitAuswahl();
  else discover();
  const titel: Record<string, string> = { bibliothek: "Bibliothek", transparenz: "Transparenz", werkzeuge: "Werkzeuge", sendezeit: "Meine Sendezeit" };
  document.title = bereich === "werk" && werkNachId.get(rest)
    ? `${werkNachId.get(rest)!.titel} · Social TV`
    : `${titel[bereich] ?? "Tagesausgabe"} · Social TV`;
}

function zeichnenMitUebergang(nachher?: () => void) {
  const fertig = () => { zeichnen(); nachher?.(); };
  if (document.startViewTransition && !ruhig()) document.startViewTransition(fertig);
  else fertig();
}

/** Scroll-Stand pro Ansicht: Nach «Zurück» steht man wieder bei der Kachel, die man geöffnet hat. */
const scrollStand = new Map<string, number>();
let pfadVorher = pfadJetzt();

window.addEventListener("hashchange", () => {
  const neu = pfadJetzt();
  scrollStand.set(pfadVorher, window.scrollY);
  const vonWerk = pfadVorher.startsWith("werk/");
  if (!pfadVorher.startsWith("werk/")) herkunft = pfadVorher.split("/")[0];
  pfadVorher = neu;
  zeichnenMitUebergang(() => {
    const ziel = vonWerk && !neu.startsWith("werk/") ? scrollStand.get(neu) ?? 0 : 0;
    window.scrollTo(0, ziel);
  });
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
    app.innerHTML = `<main class="schmal"><div class="ausgabe-kopf"><h1>Der Katalog lässt sich nicht laden</h1><p>${esc((fehler as Error).message)}</p></div></main>`;
  }
}

// Installierbar und offline startbar. Der Service Worker zählt und sendet nichts.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  navigator.serviceWorker.register("sw.js").catch(() => { /* ohne Service Worker geht es auch */ });
}

start();
