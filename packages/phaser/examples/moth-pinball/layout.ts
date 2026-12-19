// Moth screen layout: fit the whole table, or follow the ball on a short screen
import { H, W } from './geometry.ts';

export interface Layout {
  /** True when the table is too small to read whole and the camera follows the ball. */
  follow: boolean;
  /** CSS pixels per table unit. */
  zoom: number;
  /** Where the table's left and right edges fall on screen, CSS pixels. */
  left: number;
  right: number;
}

const MARGIN = 14;

export function layoutFor(width: number, height: number): Layout {
  const fit = Math.min(width / (W + MARGIN * 2), height / (H + MARGIN * 2));
  const follow = fit < 0.7;
  const zoom = follow ? Math.max(0.8, Math.min(1, width / (W + 20))) : fit;
  const left = (width - W * zoom) / 2;
  return { follow, zoom, left, right: left + W * zoom };
}

/** The table y the camera centres on in follow mode: just below the lowest live ball. */
export function followY(ballY: number, vy: number, viewH: number): number {
  const want = ballY + viewH * 0.14 + vy * 5;
  return Math.max(viewH / 2 - 24, Math.min(H + 24 - viewH / 2, want));
}
