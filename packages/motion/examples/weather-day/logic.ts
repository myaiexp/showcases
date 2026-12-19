// Pure maths: hour and strip offset, sun and moon arcs, page projection, pull progress, cloud drift

/** Width of one hour cell in the strip, in px. */
export const CELL = 64;
/** The strip's last hour; the hour motion value runs 0 to LAST_HOUR. */
export const LAST_HOUR = 23;
export const SUNRISE = 6.2;
export const SUNSET = 19.6;
/** Pull distance (px) past which a release refreshes. */
export const PULL_THRESHOLD = 64;

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** The strip's x offset (0 at hour 0, negative as it moves left) as an hour. */
export function hourFromOffset(x: number, cell = CELL): number {
  return clamp(-x / cell, 0, LAST_HOUR);
}

/** The strip offset that puts `hour` under the lens. */
export function offsetFromHour(hour: number, cell = CELL): number {
  return -clamp(hour, 0, LAST_HOUR) * cell;
}

/** The offset of the whole hour nearest to `x`, for the snap after a coast. */
export function snapOffset(x: number, cell = CELL): number {
  return offsetFromHour(Math.round(hourFromOffset(x, cell)), cell);
}

export interface Arc {
  /** Across the sky: 0 at one horizon, 1 at the other, outside 0..1 once below it. */
  across: number;
  /** Height above the horizon, 0 to 1 at the top of the arc, negative below it. */
  elevation: number;
}

/** A body that is up from `rise` to `set` (hours, `set` may be earlier than `rise` the next day). */
export function arcAt(hour: number, rise: number, set: number): Arc {
  const span = (((set - rise) % 24) + 24) % 24;
  const since = (((hour - rise) % 24) + 24) % 24;
  // Hours before the rise count as negative, so the body climbs from below the horizon.
  const t = (since > span + (24 - span) / 2 ? since - 24 : since) / span;
  return { across: t, elevation: Math.sin(Math.PI * t) };
}

export const sunAt = (hour: number): Arc => arcAt(hour, SUNRISE, SUNSET);
/** The moon is up while the sun is down. */
export const moonAt = (hour: number): Arc => arcAt(hour, SUNSET, SUNRISE + 24);

/**
 * The page a swipe settles on: where the release would carry the row in `lookahead` seconds,
 * rounded to a page, and never more than one page from where the swipe began.
 */
export function projectPage(x: number, velocity: number, width: number, pages: number, from: number, lookahead = 0.18): number {
  if (width <= 0) return from;
  const landing = -(x + velocity * lookahead) / width;
  return clamp(Math.round(clamp(landing, from - 1, from + 1)), 0, pages - 1);
}

/** 0 to 1 over the pull distance. */
export const pullProgress = (y: number, threshold = PULL_THRESHOLD): number => clamp(y / threshold, 0, 1);

/**
 * A cloud's x in px: it loops across the scene at `speed` loops per drift cycle, offset by
 * `start` (0 to 1), and shifts by `shift` (the parallax from swiping), `depth` of it.
 */
export function cloudX(phase: number, speed: number, start: number, width: number, cloudWidth: number, shift: number, depth: number): number {
  const p = (((phase * speed + start) % 1) + 1) % 1;
  return p * (width + cloudWidth * 2) - cloudWidth + shift * depth;
}

export const pad2 = (n: number): string => String(n).padStart(2, '0');

/** `hour` (0 to 24) as HH:MM. */
export function clockText(hour: number): string {
  const total = Math.round(hour * 60) % (24 * 60);
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}
