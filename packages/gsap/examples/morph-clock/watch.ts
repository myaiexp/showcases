// Morph Clock: the stopwatch and timer state machines, with no DOM
export type RunState = 'idle' | 'running' | 'paused' | 'done';

export interface Stopwatch {
  state: RunState;
  elapsed(now: number): number;
  toggle(now: number): void;
  reset(): void;
}

export interface Timer {
  state: RunState;
  minutes: number;
  /** Milliseconds left. */
  remaining(now: number): number;
  toggle(now: number): void;
  reset(): void;
  setMinutes(m: number): void;
  /** Moves a finished run to 'done'; true on the poll where that happens. */
  poll(now: number): boolean;
}

export function createStopwatch(): Stopwatch {
  let acc = 0;
  let t0 = 0;
  const sw: Stopwatch = {
    state: 'idle',
    elapsed: (now) => (sw.state === 'running' ? acc + now - t0 : acc),
    toggle(now) {
      if (sw.state === 'running') {
        acc += now - t0;
        sw.state = 'paused';
      } else {
        t0 = now;
        sw.state = 'running';
      }
    },
    reset() {
      acc = 0;
      sw.state = 'idle';
    },
  };
  return sw;
}

export const MIN_MINUTES = 1;
export const MAX_MINUTES = 60;

export function createTimer(minutes: number): Timer {
  let left = minutes * 60000;
  let endAt = 0;
  const tm: Timer = {
    state: 'idle',
    minutes,
    remaining: (now) => (tm.state === 'running' ? Math.max(0, endAt - now) : left),
    toggle(now) {
      if (tm.state === 'running') {
        left = Math.max(0, endAt - now);
        tm.state = 'paused';
        return;
      }
      if (tm.state === 'done' || left <= 0) left = tm.minutes * 60000;
      endAt = now + left;
      tm.state = 'running';
    },
    reset() {
      left = tm.minutes * 60000;
      tm.state = 'idle';
    },
    setMinutes(m) {
      tm.minutes = Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, Math.round(m)));
      if (tm.state !== 'running') tm.reset();
    },
    poll(now) {
      if (tm.state !== 'running' || now < endAt) return false;
      left = 0;
      tm.state = 'done';
      return true;
    },
  };
  return tm;
}

const pad = (n: number): string => String(n).padStart(2, '0');

/** mm:ss.cc, the form the lap list shows. */
export function fmt(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 10));
  return `${pad(Math.floor(total / 6000) % 100)}:${pad(Math.floor(total / 100) % 60)}.${pad(total % 100)}`;
}

/** The four digits of mm:ss for a span in milliseconds, the minutes capped at 99. */
export function digitsOf(ms: number, ceil = false): number[] {
  const s = ceil ? Math.ceil(ms / 1000) : Math.floor(ms / 1000);
  const m = Math.floor(s / 60) % 100;
  const r = s % 60;
  return [Math.floor(m / 10), m % 10, Math.floor(r / 10), r % 10];
}
