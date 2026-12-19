// Hedgerow's screen layout: the HUD bar, then the garden with the tray beside it (landscape) or below it (portrait)
import type { Rect, Screen } from '../../shared/game/view.ts';
import { GARDEN } from './garden.ts';

export interface Layout {
  /** Height of the HUD bar at the top, CSS px. */
  bar: number;
  /** True when the tray sits beside the garden. */
  landscape: boolean;
  /** The world rectangle that must always show: the garden plus the tray. */
  rect: Rect;
  /** The tray in world units. */
  tray: Rect;
  /** Camera zoom this layout gives (CSS px per world unit). */
  zoom: number;
  /** The space under the bar, CSS px. */
  view: { width: number; height: number };
}

/** The HUD bar's height: a score strip in a card, one row on a wide screen, two on a narrow one. */
export const barHeight = (width: number, preview: boolean): number => (preview ? 30 : width < 560 ? 96 : 56);

const TRAY_SIDE = 132;
const TRAY_BELOW = 124;
const GAP = 8;

export function layoutOf(screen: Pick<Screen, 'width' | 'height'>, preview: boolean): Layout {
  const bar = barHeight(screen.width, preview);
  const view = { width: screen.width, height: Math.max(40, screen.height - bar) };
  const { width: gw, height: gh } = GARDEN;
  const side: Rect = { x: gw + GAP, y: 0, width: TRAY_SIDE, height: gh };
  const below: Rect = { x: 0, y: gh + GAP, width: gw, height: TRAY_BELOW };
  const sideRect: Rect = { x: 0, y: 0, width: gw + GAP + TRAY_SIDE, height: gh };
  const belowRect: Rect = { x: 0, y: 0, width: gw, height: gh + GAP + TRAY_BELOW };
  const zoomOf = (r: Rect): number => Math.min(view.width / r.width, view.height / r.height);
  const landscape = zoomOf(sideRect) >= zoomOf(belowRect);
  const rect = landscape ? sideRect : belowRect;
  return { bar, landscape, rect, tray: landscape ? side : below, zoom: zoomOf(rect), view };
}
