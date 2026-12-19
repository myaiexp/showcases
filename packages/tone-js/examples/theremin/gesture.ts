// The card's scripted fingers: positions as pure functions of time, shared by sound and picture
export const CARD_SECONDS = 8;
/** Scripted fingers are sampled and automated at this rate. */
export const FRAME_HZ = 20;

export interface Finger {
  /** 0..1 across the field, 0..1 down it. */
  x: number;
  y: number;
  down: boolean;
}

interface Path {
  from: number;
  to: number;
  ax: number;
  fx: number;
  px: number;
  ay: number;
  fy: number;
  py: number;
  cx: number;
  cy: number;
}

// Whole numbers of cycles over CARD_SECONDS, so the loop closes on itself.
const PATHS: readonly Path[] = [
  { from: 0.4, to: 7.3, cx: 0.5, ax: 0.36, fx: 2, px: 0.6, cy: 0.5, ay: 0.3, fy: 3, py: 1.0 },
  { from: 1.5, to: 6.8, cx: 0.5, ax: 0.34, fx: 3, px: 2.4, cy: 0.42, ay: 0.3, fy: 2, py: 0 },
];
export const FINGERS = PATHS.length;

/** Where scripted finger `i` is at time `t` (seconds into the loop). */
export function finger(i: number, t: number): Finger {
  const p = PATHS[i]!;
  const u = (2 * Math.PI * t) / CARD_SECONDS;
  return {
    x: p.cx + p.ax * Math.sin(u * p.fx + p.px),
    y: p.cy + p.ay * Math.sin(u * p.fy + p.py),
    down: t >= p.from && t < p.to,
  };
}

/** When scripted finger `i` touches down and lifts. */
export function span(i: number): { from: number; to: number } {
  const p = PATHS[i]!;
  return { from: p.from, to: p.to };
}
