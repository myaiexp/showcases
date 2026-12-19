// The piece's state (date, time, pin, play mode) as a tiny store, plus how playing advances it
export type Mode = 'year' | 'day';
export type LonLat = [number, number];

export interface State {
  /** Day of year, 1 up to (not including) 366; fractional while a year plays. */
  day: number;
  /** Hour of the day in UTC, 0 up to 24. */
  hour: number;
  lat: number;
  lon: number;
  mode: Mode;
  playing: boolean;
}

export const DAYS_PER_SECOND = 32;
export const HOURS_PER_SECOND = 3;

export interface Store {
  get(): State;
  set(patch: Partial<State>): void;
  subscribe(fn: () => void): () => void;
}

export function createStore(initial: State): Store {
  let state = initial;
  const subs = new Set<() => void>();
  return {
    get: () => state,
    set(patch) {
      state = { ...state, ...patch };
      for (const fn of subs) fn();
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
}

/** Wraps a day number into [1, 366). */
export const wrapDay = (day: number): number => ((((day - 1) % 365) + 365) % 365) + 1;
const wrapHour = (hour: number): number => ((hour % 24) + 24) % 24;

/** The patch that `dtMs` of playing makes: a year at a fixed hour, or a day on a fixed date. */
export function advance(s: State, dtMs: number): Partial<State> {
  if (s.mode === 'year') return { day: wrapDay(s.day + (dtMs / 1000) * DAYS_PER_SECOND) };
  return { hour: wrapHour(s.hour + (dtMs / 1000) * HOURS_PER_SECOND) };
}

export const wrapLon = (lon: number): number => ((((lon + 180) % 360) + 360) % 360) - 180;
export const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));
