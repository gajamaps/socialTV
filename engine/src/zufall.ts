import { hex, hmacSha256, sha256, utf8 } from "./sha256.ts";

/**
 * Deterministischer Zufallsstrom auf Basis von HMAC-SHA256.
 *
 * Gleicher Seed + gleiches Label ergeben immer dieselbe Zahlenfolge.
 * So kann jede Ziehung nachträglich exakt nachgerechnet werden,
 * sobald der Tagesseed offengelegt ist.
 *
 * Läuft in Node.js und im Browser (reines TypeScript, siehe sha256.ts).
 */
export class Zufallsstrom {
  private readonly schluessel: Uint8Array;
  private readonly label: string;
  private zaehler = 0;
  private puffer: Uint8Array = new Uint8Array(0);
  private ansicht: DataView = new DataView(this.puffer.buffer);
  private position = 0;

  constructor(seed: string, label: string) {
    this.schluessel = utf8(seed);
    this.label = label;
  }

  private naechsterBlock(): void {
    this.puffer = hmacSha256(this.schluessel, utf8(`${this.label}|${this.zaehler++}`));
    this.ansicht = new DataView(this.puffer.buffer);
    this.position = 0;
  }

  /** Gleichverteilte Zahl in [0, 1) mit 53 Bit Auflösung. */
  zahl(): number {
    if (this.position + 8 > this.puffer.length) this.naechsterBlock();
    const hoch = this.ansicht.getUint32(this.position) >>> 5; // 27 Bit
    const tief = this.ansicht.getUint32(this.position + 4) >>> 6; // 26 Bit
    this.position += 8;
    return (hoch * 67108864 + tief) / 9007199254740992;
  }

  /** Ganze Zahl in [0, n). */
  ganzzahl(n: number): number {
    if (n <= 0) throw new Error("n muss positiv sein");
    return Math.floor(this.zahl() * n);
  }

  /** Index nach Gewichten ziehen. Gewichte müssen >= 0 sein, mindestens eines > 0. */
  gewichtet(gewichte: readonly number[]): number {
    const summe = gewichte.reduce((a, b) => a + b, 0);
    if (!(summe > 0)) throw new Error("Summe der Gewichte muss positiv sein");
    let r = this.zahl() * summe;
    for (let i = 0; i < gewichte.length; i++) {
      r -= gewichte[i];
      if (r < 0) return i;
    }
    // Rundungsrest: letzter Eintrag mit Gewicht > 0
    for (let i = gewichte.length - 1; i >= 0; i--) if (gewichte[i] > 0) return i;
    return gewichte.length - 1;
  }

  /** Fisher-Yates-Mischung, gibt eine neue Liste zurück. */
  mischen<T>(liste: readonly T[]): T[] {
    const kopie = [...liste];
    for (let i = kopie.length - 1; i > 0; i--) {
      const j = this.ganzzahl(i + 1);
      [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
    }
    return kopie;
  }
}

export function sha256Hex(text: string): string {
  return hex(sha256(utf8(text)));
}
