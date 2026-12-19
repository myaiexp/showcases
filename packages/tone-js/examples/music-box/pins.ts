// Music Box: the pin layout on the cylinder, and how a step maps onto a Part's time
export const STEPS = 32;
export const TINES = 15;
export const STEPS_PER_BAR = 16;

/** The Transport time ("bars:quarters:sixteenths") of a cylinder step, as Part.add takes it. */
export function stepTime(step: number): string {
  return `${step >> 4}:${(step & 15) >> 2}:${step & 3}`;
}

/** The step a "bars:quarters:sixteenths" time names: the inverse of stepTime. */
export function stepOfTime(time: string): number {
  const [b = 0, q = 0, s = 0] = time.split(':').map(Number);
  return b * 16 + q * 4 + s;
}

/** Which of the 32 x 15 positions carry a pin. */
export class Pins {
  private readonly cells = new Uint8Array(STEPS * TINES);

  has(step: number, tine: number): boolean {
    return this.cells[step * TINES + tine] === 1;
  }

  set(step: number, tine: number, on: boolean): void {
    this.cells[step * TINES + tine] = on ? 1 : 0;
  }

  /** Flips one position and returns whether it now holds a pin. */
  toggle(step: number, tine: number): boolean {
    const on = !this.has(step, tine);
    this.set(step, tine, on);
    return on;
  }

  load(list: readonly (readonly [number, number])[]): void {
    this.cells.fill(0);
    for (const [s, t] of list) this.set(s, t, true);
  }

  /** Every pin as [step, tine], in step order. */
  list(): [number, number][] {
    const out: [number, number][] = [];
    for (let s = 0; s < STEPS; s++) for (let t = 0; t < TINES; t++) if (this.has(s, t)) out.push([s, t]);
    return out;
  }
}
