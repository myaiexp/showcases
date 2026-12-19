// Authored copy, palette and presets for Checkout Lines
import { LONG_WAIT, type SoFar } from './run.ts';

export const TITLE = 'Why one queue is faster';
export const SNAKE = { key: 'snake', name: 'One snake queue', color: '#5ccfe6' } as const;
export const LINES = { key: 'lines', name: 'A line per till', color: '#f4b942' } as const;
export const SHOPS = [SNAKE, LINES] as const;
/** Dots that have waited past LONG_WAIT minutes. */
export const LONG_COLOR = '#f06eb8';

export const DEFAULTS = { tills: 4, rho: 0.85, speed: 15, seed: 23 };
export const CARD = { tills: 4, rho: 0.85, speed: 22, seed: 23 };
export const TILLS = [2, 3, 4, 5, 6];
export const SPEEDS = [
  { label: 'Slow', value: 6 },
  { label: 'Normal', value: 15 },
  { label: 'Fast', value: 40 },
];
/** Utilisations the "how waits rise" curve is drawn at, as fractions. */
export const RHOS = Array.from({ length: 30 }, (_, k) => 0.4 + (k * 0.58) / 29);

/** The curve averages these afternoons (each as long as the live one, starting empty) at every point. */
export const CURVE_SEEDS = Array.from({ length: 24 }, (_, k) => 1000 + k);

export const fmtMin = (x: number): string => (x < 10 ? x.toFixed(1) : String(Math.round(x)));

function share(s: SoFar): string {
  if (s.over === 0) return 'nobody';
  const k = Math.round(s.n / s.over);
  return k <= 1 ? 'nearly everyone' : `1 in ${k}`;
}

/** The sentence under the title: both means, the gap, and the long waits, from the numbers so far. */
export function sentence(snake: SoFar, lines: SoFar, rho: number): string {
  if (Math.min(snake.n, lines.n) < 8) return 'The doors have just opened. The same customers walk into both shops: watch the waits build.';
  const long = lines.over === 0 ? `and nobody waited over ${LONG_WAIT} minutes` : `and ${share(lines)} waited over ${LONG_WAIT} minutes`;
  const head = `One snake queue: ${fmtMin(snake.mean)} min average wait. A line per till: ${fmtMin(lines.mean)} min, ${long}.`;
  const gap = lines.mean - snake.mean;
  if (gap < 0.15) return `${head} With tills to spare, the two shops are level: nobody waits long either way.`;
  const tail =
    rho >= 0.9
      ? `The snake saves ${fmtMin(gap)} min each, and near full every extra customer stretches both waits sharply.`
      : `The snake saves ${fmtMin(gap)} min each: no till sits idle while someone waits in another line.`;
  return `${head} ${tail}`;
}

/** The one line a card carries under the shops. */
export function cardLine(snake: SoFar, lines: SoFar, rho: number, tills: number): string {
  const base = `${Math.round(rho * 100)}% busy, ${tills} tills, same customers in both shops`;
  if (Math.min(snake.n, lines.n) < 8) return base;
  return `${base}: the snake queue saves ${fmtMin(lines.mean - snake.mean)} min each`;
}
