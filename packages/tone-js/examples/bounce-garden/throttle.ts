// Bounce Garden note budget: a minimum gap per pooled voice and a cap on notes per window
export class Throttle {
  private last: Float64Array;
  private cursor: Int32Array;
  private recent: { t: number; v: number }[] = [];

  private size: number;
  private gap: number;
  private window: number;
  private budget: number;

  constructor(kinds: number, size: number, gap = 0.07, window = 0.25, budget = 7) {
    this.size = size;
    this.gap = gap;
    this.window = window;
    this.budget = budget;
    this.last = new Float64Array(kinds * size).fill(-Infinity);
    this.cursor = new Int32Array(kinds);
  }

  /**
   * Picks the voice for a note of `kind` at `time` with velocity `vel`, or -1 to drop it: no voice
   * of the kind is past its gap, or the window is full and this note is not clearly louder than
   * the quietest already in it. Times must not go backwards.
   */
  take(kind: number, time: number, vel: number): number {
    this.recent = this.recent.filter((r) => r.t > time - this.window);
    let quiet = -1;
    if (this.recent.length >= this.budget) {
      quiet = 0;
      for (let i = 1; i < this.recent.length; i++) if (this.recent[i]!.v < this.recent[quiet]!.v) quiet = i;
      if (vel < this.recent[quiet]!.v + 0.15) return -1;
    }
    for (let k = 0; k < this.size; k++) {
      const v = (this.cursor[kind]! + k) % this.size;
      const i = kind * this.size + v;
      if (time - this.last[i]! < this.gap) continue;
      this.last[i] = time;
      this.cursor[kind] = (v + 1) % this.size;
      if (quiet >= 0) this.recent[quiet] = { t: time, v: vel };
      else this.recent.push({ t: time, v: vel });
      return v;
    }
    return -1;
  }
}
