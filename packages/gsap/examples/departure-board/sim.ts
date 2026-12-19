// The simulated airport: a clock in minutes and the flights currently on the board
import { gsap } from 'gsap';
import { eff, makeFlight, type Flight } from './data.ts';

const rnd = (a: number, b: number): number => gsap.utils.random(a, b, 1);

export class Sim {
  /** Minutes since midnight of the first day; the board starts at 06:40. */
  now = 6 * 60 + 40;
  flights: Flight[] = [];
  private nextId = 0;

  private readonly brisk: boolean;

  constructor(count: number, brisk: boolean) {
    this.brisk = brisk;
    let dep = this.now + 2;
    for (let i = 0; i < count; i++) {
      this.flights.push(makeFlight(this.nextId++, dep, new Set(this.flights.map((f) => f.dest)), rnd));
      dep += this.gap();
    }
  }

  private gap(): number {
    return this.brisk ? rnd(4, 8) : rnd(6, 14);
  }

  /** Grows or trims the board to `n` flights, adding at the end. */
  resize(n: number): void {
    this.flights.sort((a, b) => eff(a) - eff(b));
    this.flights.length = Math.min(this.flights.length, n);
    while (this.flights.length < n) {
      const last = Math.max(this.now, ...this.flights.map(eff));
      this.flights.push(makeFlight(this.nextId++, last + this.gap(), new Set(this.flights.map((f) => f.dest)), rnd));
    }
  }

  /** Swaps a departed flight for a new one leaving after the last on the board. */
  replace(old: Flight): Flight {
    const last = Math.max(this.now, ...this.flights.map(eff));
    const next = makeFlight(this.nextId++, last + this.gap(), new Set(this.flights.map((f) => f.dest)), rnd);
    this.flights[this.flights.indexOf(old)] = next;
    return next;
  }

  /** Pushes one flight that is not about to leave back by 10 to 45 minutes. Returns it, if there was one. */
  delayOne(): Flight | null {
    const pool = this.flights.filter((f) => eff(f) - this.now > 25 && f.delay < 60);
    if (!pool.length) return null;
    const f = pool[rnd(0, pool.length - 1)] as Flight;
    f.delay += [10, 15, 20, 25, 30, 45][rnd(0, 5)] as number;
    return f;
  }
}
