// The panel's pure maths: thermostat stepping, drag position to value, thermostat mode, hold ring, summaries
export interface RoomState {
  /** Light brightness, 0 (off) to 1. */
  light: number;
  /** Thermostat setpoint in degrees C. */
  temp: number;
  /** How far the blinds are open, 0 (closed) to 1. */
  open: number;
  locked: boolean;
}

export const TEMP_MIN = 14;
export const TEMP_MAX = 28;
/** The press hold before a held thermostat button starts repeating, and the gap between repeats. */
export const HOLD_BEFORE_REPEAT = 0.35;
export const REPEAT_EVERY = 0.11;
/** How long the lock-all button must be held. */
export const LOCK_HOLD = 1.2;

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
export const clamp01 = (v: number): number => clamp(v, 0, 1);

/** Degrees per step: one tap is half a degree, a long hold speeds up to two degrees a repeat. */
export function stepSize(repeats: number): number {
  if (repeats < 4) return 0.5;
  if (repeats < 10) return 1;
  return 2;
}

/** The setpoint after a press (`repeats` 0) or its nth repeat, snapped to half degrees and kept in range. */
export function nextTemp(temp: number, dir: 1 | -1, repeats: number): number {
  const stepped = temp + dir * stepSize(repeats);
  return clamp(Math.round(stepped * 2) / 2, TEMP_MIN, TEMP_MAX);
}

/** 0 at the coldest setpoint, 1 at the warmest: the arc's drawn fraction. */
export function arcProgress(temp: number): number {
  return clamp01((temp - TEMP_MIN) / (TEMP_MAX - TEMP_MIN));
}

export type Mode = 'heating' | 'cooling' | 'holding';

/** Heating when the setpoint is clearly above the room's own temperature, cooling when below. */
export function thermoMode(setpoint: number, ambient: number): Mode {
  if (setpoint > ambient + 0.4) return 'heating';
  if (setpoint < ambient - 0.4) return 'cooling';
  return 'holding';
}

/** A slider's value from its handle's pixel position along a track `range` long: 1 at the top. */
export function levelFromY(y: number, range: number): number {
  return range <= 0 ? 0 : 1 - clamp01(y / range);
}

/** The handle's pixel position for a value: the inverse of `levelFromY`. */
export function yFromLevel(level: number, range: number): number {
  return (1 - clamp01(level)) * Math.max(0, range);
}

/** A slider's value from where the drag started and how far the pointer has moved (up is more). */
export function levelFromOffset(start: number, offsetY: number, range: number): number {
  return range <= 0 ? clamp01(start) : clamp01(start - offsetY / range);
}

/** The lock ring's fill while holding: it fills to lock, and drains to unlock. */
export function ringFill(progress: number, locked: boolean): number {
  const p = clamp01(progress);
  return locked ? 1 - p : p;
}

/** Whether a hold ended past its time, or the press is only a click that never charged the ring. */
export function holdCompleted(progress: number): boolean {
  return progress >= 1;
}

export const allLocked = (states: readonly boolean[]): boolean => states.length > 0 && states.every(Boolean);

export const pct = (v: number): string => `${Math.round(clamp01(v) * 100)}%`;

/** The line under a room's name: lights, temperature, blinds, door. */
export function summary(s: RoomState): string {
  const light = s.light < 0.03 ? 'Lights off' : `Lights ${pct(s.light)}`;
  return `${light} · ${s.temp.toFixed(1)}°`;
}
