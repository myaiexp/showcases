// Tap tempo: turns the times of recent taps into a BPM from the median interval
export const BPM_MIN = 60;
export const BPM_MAX = 200;
/** A tap this long after the last starts a new count, so one stray tap never sets the tempo. */
export const RESET_MS = 2200;
/** Taps closer than this are one touch reported twice (pointer plus key repeat). */
const DEBOUNCE_MS = 120;
const KEEP = 8;
/** Four taps make three intervals. */
export const TAPS_NEEDED = 4;

export const median = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
};

export const clampBpm = (bpm: number): number => Math.min(BPM_MAX, Math.max(BPM_MIN, bpm));

export interface Tapper {
  /** Records a tap at `now` (ms); returns the BPM once enough taps are in, else null. */
  tap(now: number): number | null;
  /** How many taps count toward the current estimate (0 after a pause). */
  readonly count: number;
  /** True while a count is in progress and not yet old. */
  pending(now: number): boolean;
}

export function createTapper(): Tapper {
  let taps: number[] = [];
  return {
    get count() {
      return taps.length;
    },
    pending: (now) => taps.length > 0 && taps.length < TAPS_NEEDED && now - taps[taps.length - 1]! < RESET_MS,
    tap(now) {
      const last = taps[taps.length - 1];
      if (last !== undefined && now - last < DEBOUNCE_MS) return null;
      if (last !== undefined && now - last > RESET_MS) taps = [];
      taps.push(now);
      if (taps.length > KEEP) taps.shift();
      if (taps.length < TAPS_NEEDED) return null;
      const gaps = taps.slice(1).map((t, i) => t - taps[i]!);
      return clampBpm(60000 / median(gaps));
    },
  };
}
