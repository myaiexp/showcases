// The lightbox's motion values and the effects that render them (bound before any gesture)
import { mapValue, motionValue, styleEffect, transformValue, type MotionValue } from 'motion';
import type { Live } from '../../shared/live.ts';

const SEAM = 24;
const FAR = 99999;

export interface Values {
  /** The photo's pan and zoom, written by drag and pinch. */
  gx: MotionValue<number>;
  gy: MotionValue<number>;
  gs: MotionValue<number>;
  /** The backdrop's own fade, 0 closed to 1 open. */
  bd: MotionValue<number>;
  stageW: MotionValue<number>;
  zoomed(): boolean;
  /** How far a neighbour sits from the centre photo. */
  seam(): number;
}

export interface Targets {
  cur: HTMLElement;
  dim: HTMLElement;
  prev: HTMLElement;
  next: HTMLElement;
  fading: HTMLElement[];
}

export function bindValues(live: Live, t: Targets): Values {
  const gx = motionValue(0);
  const gy = motionValue(0);
  const gs = motionValue(1);
  const bd = motionValue(0);
  const stageW = motionValue(0);
  const zoomed = (): boolean => gs.get() > 1.02;
  // Dragging down shrinks the photo and fades the backdrop, and the chrome with it.
  const shrink = mapValue(gy, [0, 360], [1, 0.62]);
  const fade = mapValue(gy, [0, 360], [1, 0.12]);
  const dimScale = transformValue(() => (zoomed() ? 1 : shrink.get()));
  const veil = transformValue(() => bd.get() * (zoomed() ? 1 : fade.get()));
  // Neighbours follow the photo while it pages, and step aside while it is zoomed.
  const prevX = transformValue(() => (zoomed() ? -FAR : gx.get() - stageW.get() - SEAM));
  const nextX = transformValue(() => (zoomed() ? FAR : gx.get() + stageW.get() + SEAM));
  for (const fx of [
    styleEffect(t.cur, { x: gx, y: gy, scale: gs }),
    styleEffect(t.dim, { scale: dimScale }),
    styleEffect(t.prev, { x: prevX }),
    styleEffect(t.next, { x: nextX }),
    ...t.fading.map((el) => styleEffect(el, { opacity: veil })),
  ]) {
    live.onDispose(fx);
  }
  live.onDispose(() => [gx, gy, gs, bd, stageW, shrink, fade, dimScale, veil, prevX, nextX].forEach((v) => v.destroy()));
  return { gx, gy, gs, bd, stageW, zoomed, seam: () => stageW.get() + SEAM };
}
