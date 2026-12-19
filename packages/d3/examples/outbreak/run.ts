// One town and one outbreak at a time: idle, running, done
import * as d3 from 'd3';
import { type Counts, counts, infect, initial, I, pFor, S, step, type State } from './sir.ts';
import { meanContacts, type Town } from './town.ts';

export type Phase = 'idle' | 'running' | 'done';

export const INFECTIOUS_DAYS = 5;

export interface Run {
  readonly town: Town;
  readonly phase: Phase;
  readonly state: State;
  /** Counts per day, day 0 first. */
  readonly history: Counts[];
  readonly r0: number;
  /** Share of the town vaccinated, 0..1. */
  readonly coverage: number;
  readonly vaccinated: Uint8Array;
  setR0(r0: number): void;
  /** Vaccinates a seeded random share (the same people for the same share until `reroll`). */
  setCoverage(share: number): void;
  /** The next setCoverage picks a different random group. */
  reroll(): void;
  /** Idle only: flips one person's vaccination. */
  toggle(i: number): boolean;
  /** Idle only: infects `zero` (a susceptible person) or a random susceptible. False if no one can be. */
  start(zero?: number): boolean;
  /** Running only: infects one more susceptible person. */
  seed(i: number): boolean;
  /** Running only: one day. Returns the infections it caused. */
  advance(): [number, number][];
  /** Back to idle: no one ill, the vaccinated stay. */
  reset(): void;
}

export function createRun(town: Town, seed: number, r0 = 3): Run {
  const n = town.n;
  const contacts = meanContacts(town);
  let epoch = 0;
  let starts = 0;
  let rand = d3.randomLcg(seed);
  let order: number[] = [];
  const vaccinated = new Uint8Array(n);
  const run = { r0, coverage: 0, phase: 'idle' as Phase, state: initial(n), history: [] as Counts[] };

  const reorder = (): void => {
    order = d3.shuffler(d3.randomLcg(seed * 31 + epoch))(d3.range(n));
  };
  const reset = (): void => {
    run.phase = 'idle';
    run.state = initial(n, vaccinated);
    run.history = [counts(run.state)];
  };
  const vaccinatedShare = (): number => d3.sum(vaccinated) / n;
  reorder();
  reset();

  return {
    town,
    get phase() {
      return run.phase;
    },
    get state() {
      return run.state;
    },
    get history() {
      return run.history;
    },
    get r0() {
      return run.r0;
    },
    get coverage() {
      return run.coverage;
    },
    vaccinated,
    setR0(v) {
      run.r0 = v;
    },
    setCoverage(share) {
      vaccinated.fill(0);
      for (const i of order.slice(0, Math.round(share * n))) vaccinated[i] = 1;
      run.coverage = vaccinatedShare();
      reset();
    },
    reroll() {
      epoch++;
      reorder();
    },
    toggle(i) {
      if (run.phase !== 'idle') return false;
      vaccinated[i] = vaccinated[i] ? 0 : 1;
      run.coverage = vaccinatedShare();
      reset();
      return true;
    },
    start(zero) {
      if (run.phase !== 'idle') return false;
      let first = zero;
      if (first === undefined || run.state.status[first] !== S) {
        const open = d3.range(n).filter((i) => run.state.status[i] === S);
        if (!open.length) return false;
        rand = d3.randomLcg(seed * 7 + ++starts);
        first = open[Math.floor(rand() * open.length)]!;
      } else {
        rand = d3.randomLcg(seed * 7 + ++starts);
      }
      run.state = infect(run.state, first);
      run.history = [counts(run.state)];
      run.phase = 'running';
      return true;
    },
    seed(i) {
      if (run.phase !== 'running' || run.state.status[i] !== S) return false;
      run.state = infect(run.state, i);
      run.history[run.history.length - 1] = counts(run.state);
      return true;
    },
    advance() {
      if (run.phase !== 'running') return [];
      run.state = step(run.state, town.links, pFor(run.r0, contacts, INFECTIOUS_DAYS), INFECTIOUS_DAYS, rand);
      const c = counts(run.state);
      run.history.push(c);
      if (c[I] === 0) run.phase = 'done';
      return run.state.events;
    },
    reset,
  };
}
