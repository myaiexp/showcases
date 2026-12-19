// Ribbon trails: fixed-size ring buffers of fingertip positions, drawn along the live waveform
import { hueAt } from './data.ts';

const POINTS = 150; // ring size: ~2.5 s at 60 points a second
const LIFE = 2.4; // seconds a point stays visible
const STEP = 1 / 60;
const WAVE_SECONDS = 0.012; // how much of the waveform is laid along a ribbon

export class Trail {
  private readonly x = new Float32Array(POINTS);
  private readonly y = new Float32Array(POINTS);
  private readonly hue = new Float32Array(POINTS);
  private readonly amp = new Float32Array(POINTS);
  private readonly born = new Float32Array(POINTS);
  private head = 0;
  private count = 0;
  private owed = 0;
  // Scratch for drawing, reused every frame.
  private readonly sx = new Float32Array(POINTS);
  private readonly sy = new Float32Array(POINTS);

  clear(): void {
    this.count = 0;
    this.head = 0;
    this.owed = 0;
  }

  /** Adds points for the time since the last call, so the trail's density follows the clock. */
  push(dt: number, now: number, x: number, y: number, pitchX: number, amp: number): void {
    this.owed += dt;
    while (this.owed >= STEP) {
      this.owed -= STEP;
      const i = this.head;
      this.x[i] = x;
      this.y[i] = y;
      this.hue[i] = hueAt(pitchX);
      this.amp[i] = amp;
      this.born[i] = now - this.owed;
      this.head = (i + 1) % POINTS;
      this.count = Math.min(POINTS, this.count + 1);
    }
  }

  /**
   * Strokes the ribbon: points drift left as they age, and each is pushed along its normal by the
   * waveform sample at its age, so the ribbon takes the shape of the sound.
   */
  draw(ctx: CanvasRenderingContext2D, now: number, wave: Float32Array, sampleRate: number, o: { drift: number; swing: number; norm: number }): void {
    const span = Math.max(8, Math.min(wave.length, Math.round(WAVE_SECONDS * sampleRate)));
    const { sx, sy } = this;
    let n = 0;
    for (let k = 0; k < this.count; k++) {
      const i = (this.head - 1 - k + POINTS) % POINTS;
      const age = now - this.born[i]!;
      if (age > LIFE) break;
      const u = age / LIFE;
      const w = wave[Math.min(span - 1, Math.floor(u * (span - 1)))]! * o.norm;
      sx[n] = this.x[i]! - o.drift * age;
      sy[n] = this.y[i]! + w * o.swing * this.amp[i]! * (1 - u) ** 1.3;
      n++;
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let k = 1; k < n; k++) {
      const i = (this.head - 1 - k + POINTS) % POINTS;
      const u = k / n;
      const fade = (1 - u) ** 1.2 * Math.min(1, this.amp[i]! * 1.4);
      if (fade < 0.02) continue;
      ctx.strokeStyle = `hsl(${this.hue[i]!.toFixed(0)}, 88%, ${60 + 14 * (1 - u)}%)`;
      ctx.beginPath();
      ctx.moveTo(sx[k - 1]!, sy[k - 1]!);
      ctx.lineTo(sx[k]!, sy[k]!);
      ctx.globalAlpha = fade * 0.2;
      ctx.lineWidth = 11 * (1 - u * 0.5);
      ctx.stroke();
      ctx.globalAlpha = fade;
      ctx.lineWidth = 2.2 * (1 - u * 0.6) + 0.4;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}
