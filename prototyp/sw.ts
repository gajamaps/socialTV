/**
 * Service Worker des Prototyps: macht die App installierbar und offline startbar.
 *
 * - App-Hülle (HTML, Code, Stil, Katalog): zuerst das Netz, immer frisch nachgefragt. So sieht man nach
 *   einem neuen Stand sofort die neue Version; ohne Netz kommt die zuletzt geladene aus dem Speicher.
 * - Schriften, Icons und Ruhebilder: zuerst der Speicher, sie ändern sich kaum.
 * - Teaser-Videos und eingebettete Player laufen am Service Worker vorbei.
 * Es wird nichts gezählt und nichts gesendet.
 */
/// <reference lib="webworker" />
const sw = self as unknown as ServiceWorkerGlobalScope;
const SPEICHER = "social-tv-prototyp-v2";

sw.addEventListener("install", () => {
  void sw.skipWaiting();
});

sw.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((namen) => Promise.all(namen.filter((n) => n !== SPEICHER).map((n) => caches.delete(n))))
      .then(() => sw.clients.claim()),
  );
});

function bleibend(url: URL): boolean {
  return /\.(woff2|png|jpg)$/i.test(url.pathname);
}

sw.addEventListener("fetch", (e) => {
  const anfrage = e.request;
  const url = new URL(anfrage.url);
  if (anfrage.method !== "GET" || url.origin !== location.origin) return;
  if (/\.(mp4|webm)$/i.test(url.pathname)) return;

  if (bleibend(url)) {
    e.respondWith(
      caches.match(anfrage).then((treffer) =>
        treffer ?? fetch(anfrage).then((antwort) => {
          if (antwort.ok) {
            const kopie = antwort.clone();
            void caches.open(SPEICHER).then((c) => c.put(anfrage, kopie));
          }
          return antwort;
        }),
      ),
    );
    return;
  }

  e.respondWith(
    fetch(anfrage, { cache: "no-cache" })
      .then((antwort) => {
        if (antwort.ok) {
          const kopie = antwort.clone();
          void caches.open(SPEICHER).then((c) => c.put(anfrage, kopie));
        }
        return antwort;
      })
      .catch(async () => (await caches.match(anfrage)) ?? (await caches.match("./index.html")) ?? Response.error()),
  );
});
