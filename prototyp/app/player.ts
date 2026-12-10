/**
 * Eingebettete Player von Vimeo und PeerTube.
 *
 * Ziel (Grundprinzip 2): kein nächstes Video, kein Autoplay. Am Ende meldet der Player «fertig»,
 * die App blendet ihn aus und zeigt nur «Merken» und «Zurück».
 */
import type { Werk } from "./katalog.ts";

/** Adresse des eingebetteten Players. Reine Funktion, damit sie testbar ist. */
export function einbettungsAdresse(werk: Pick<Werk, "quelle" | "link">): string {
  const url = new URL(werk.link);
  const teile = url.pathname.split("/").filter(Boolean);

  if (werk.quelle === "vimeo") {
    // vimeo.com/12345, vimeo.com/12345/abcdef (nicht gelistet), vimeo.com/channels/x/12345, player.vimeo.com/video/12345
    const index = teile.findIndex((t) => /^\d+$/.test(t));
    if (index < 0) throw new Error(`Keine Vimeo-Nummer in ${werk.link}`);
    const nummer = teile[index];
    const geheim = teile[index + 1] && /^[0-9a-f]+$/i.test(teile[index + 1]) ? teile[index + 1] : url.searchParams.get("h");
    const p = new URLSearchParams({ dnt: "1", title: "0", byline: "0", portrait: "0", autopause: "1" });
    if (geheim) p.set("h", geheim);
    return `https://player.vimeo.com/video/${nummer}?${p}`;
  }

  // PeerTube: /videos/watch/<uuid>, /w/<kurz>, /videos/embed/<uuid>
  const kennung = teile.at(-1);
  if (!kennung) throw new Error(`Keine PeerTube-Kennung in ${werk.link}`);
  const p = new URLSearchParams({
    title: "0",
    warningTitle: "0",
    peertubeLink: "0",
    p2p: "0",
    api: "1",
  });
  return `${url.origin}/videos/embed/${kennung}?${p}`;
}

export function quellenName(quelle: Werk["quelle"]): string {
  return quelle === "vimeo" ? "Vimeo" : "PeerTube";
}

/**
 * Meldet das Ende der Wiedergabe. Gibt eine Funktion zum Aufräumen zurück.
 * Vimeo: postMessage-API (Ereignis «ended»).
 * PeerTube: Embed-API über JSChannel (Ereignis «playbackStatusChange» mit «ended»).
 * Klappt beides nicht, bleiben «Merken» und «Zurück» unter dem Player trotzdem erreichbar.
 */
export function endeBeobachten(iframe: HTMLIFrameElement, quelle: Werk["quelle"], beimEnde: () => void): () => void {
  const herkunft = new URL(iframe.src).origin;
  const senden = (nachricht: unknown) => iframe.contentWindow?.postMessage(JSON.stringify(nachricht), herkunft);
  let beendet = false;
  let kanalBestaetigt = false;
  const fertig = () => {
    if (!beendet) {
      beendet = true;
      beimEnde();
    }
  };

  const empfangen = (e: MessageEvent) => {
    if (e.origin !== herkunft || e.source !== iframe.contentWindow) return;
    let daten: Record<string, unknown>;
    try {
      daten = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
    } catch {
      return;
    }
    if (!daten || typeof daten !== "object") return;

    if (quelle === "vimeo") {
      if (daten.event === "ready") {
        senden({ method: "addEventListener", value: "ended" });
        senden({ method: "addEventListener", value: "finish" });
      }
      if (daten.event === "ended" || daten.event === "finish") fertig();
      return;
    }

    // PeerTube (JSChannel, Bereich «peertube»). Der Player eröffnet den Kanal selbst, die App antwortet
    // nur darauf und schickt nie von sich aus etwas: Neuere PeerTube-Versionen stürzen ab, wenn sie
    // eine Nachricht im falschen Format erhalten («player is not compatible with your web browser»).
    // Statusmeldungen schickt der Player erst, wenn der Kanal bestätigt ist.
    if (daten.method === "peertube::__ready" && !kanalBestaetigt) {
      const anfrage = daten.params as { type?: string } | string | undefined;
      if (typeof anfrage === "object" && anfrage?.type === "publish-request") {
        // Neuere Versionen: Anfrage mit «publish-request», Antwort mit «publish-reply»
        kanalBestaetigt = true;
        senden({ method: "peertube::__ready", params: { type: "publish-reply", publish: [] } });
      } else if (anfrage === "ping") {
        // Ältere Versionen
        kanalBestaetigt = true;
        senden({ method: "peertube::__ready", params: "pong" });
      }
    }
    if (daten.method === "peertube::playbackStatusChange" && daten.params === "ended") fertig();
    if (daten.method === "peertube::playbackStatusUpdate") {
      const status = daten.params as { playbackState?: string } | undefined;
      if (status?.playbackState === "ended") fertig();
    }
  };

  window.addEventListener("message", empfangen);
  return () => window.removeEventListener("message", empfangen);
}
