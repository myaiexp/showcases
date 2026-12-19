// The card's scripted performance: two fingers and the settings as pure functions of time, shared by sound and picture
export const CARD_SECONDS = 9;
/** The performance is steered at this rate. */
export const FRAME_HZ = 20;
export const FINGERS = 2;

export interface Pose {
  down: boolean;
  x: number;
  y: number;
}

const TAU = Math.PI * 2;

/** Where scripted finger `i` is at time `t` (seconds into the loop). */
export function finger(i: number, t: number): Pose {
  const u = (TAU * t) / CARD_SECONDS;
  if (i === 0) {
    return { down: t >= 0.4 && t < 8.4, x: 0.5 - 0.34 * Math.cos(u), y: 0.5 + 0.3 * Math.sin(2 * u + 0.4) };
  }
  return { down: t >= 2.2 && t < 7.9, x: 0.5 + 0.3 * Math.cos(u * 1 + 0.5), y: 0.45 + 0.28 * Math.sin(3 * u + 2) };
}

export interface Mode {
  freeze: boolean;
  reverse: boolean;
  /** Index into PITCHES. */
  pitch: number;
  /** Index into DRIFTS. */
  drift: number;
}

/** The settings at time `t`: a fifth up from 3 s, a freeze from 4 s to 5.4 s, reverse from 6 s to 8 s. */
export function modeAt(t: number): Mode {
  return { freeze: t >= 4 && t < 5.4, reverse: t >= 6 && t < 8, pitch: t >= 3 ? 3 : 2, drift: 1 };
}
