import { createHash, createHmac } from "node:crypto";

/**
 * Deterministischer Zufallsstrom auf Basis von HMAC-SHA256.
 *
 * Gleicher Seed + gleiches Label ergeben immer dieselbe Zahlenfolge.
 * So kann jede Ziehung nachträglich exakt nachgerechnet werden,
 * sobald der Tagesseed offengelegt ist.
 */
export class Zufallsstrom {
  private readonly seed: string;
  private readonly label: string;
  private zaehler = 0;
  private puffer: Buffer = Buffer.alloc(0);
  private position = 0;

  constructor(seed: string, label: string) {
    this.seed = seed;
    this.label = label;
  }

  private naechsterBlock(): void {
    this.puffer = createHmac("sha256", this.seed)
      .update(`${this.label}|${this.zaehler++}`)
      .digest();
    this.position = 0;
  }

  /** Gleichverteilte Zahl in [0, 1) mit 53 Bit Auflösung. */
  zahl(): number {
    if (this.position + 8 > this.puffer.length) this.naechsterBlock();
    const hoch = this.puffer.readUInt32BE(this.position) >>> 5; // 27 Bit
    const tief = this.puffer.readUInt32BE(this.position + 4) >>> 6; // 26 Bit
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
  return createHash("sha256").update(text).digest("hex");
}
