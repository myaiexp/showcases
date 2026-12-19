// Thermals: the camera's view in scene space, shared by the scenery layers

/** Scene x is model x minus `base`, so numbers handed to the GPU stay small however far you fly. */
export interface View {
  /** Visible world rectangle in scene coordinates. */
  left: number;
  top: number;
  width: number;
  height: number;
  zoom: number;
  /** Model x of scene x = 0. */
  base: number;
  /** Distance flown this round, px. */
  dist: number;
  /** Scene clock, ms. */
  time: number;
  /** Seconds of the last frame. */
  dt: number;
  seed: number;
  preview: boolean;
}

/** 0 at take-off (sunset), 1 once night has fallen. */
export function nightness(dist: number): number {
  const t = Math.min(1, Math.max(0, dist / 10500));
  return t * t * (3 - 2 * t);
}

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Blends two 0xrrggbb colours. */
export function mix(a: number, b: number, t: number): number {
  const ch = (s: number): number => Math.round(lerp((a >> s) & 255, (b >> s) & 255, t));
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
