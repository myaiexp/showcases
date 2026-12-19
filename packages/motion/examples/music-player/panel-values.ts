// The now-playing panel's motion values and the effects that render them (bound before any gesture)
import { mapValue, motionValue, styleEffect, transformValue, type MotionValue } from 'motion';
import type { Live } from '../../shared/live.ts';

/** Gap between the centre cover and its neighbours while paging. */
export const SEAM = 24;

export interface PanelValues {
  /** The cover drag's offset: x pages, y pulls the panel down. Written by the carousel's drag. */
  gx: MotionValue<number>;
  gy: MotionValue<number>;
  /** How present the panel is: 0 closed, 1 open. */
  po: MotionValue<number>;
  stageW: MotionValue<number>;
  seam(): number;
}

export interface PanelTargets {
  cur: HTMLElement;
  dim: HTMLElement;
  prev: HTMLElement;
  next: HTMLElement;
  bg: HTMLElement;
  info: HTMLElement;
  /** Chrome without a shared id: fades with the backdrop. */
  fading: HTMLElement[];
}

export function bindPanel(live: Live, t: PanelTargets): PanelValues {
  const gx = motionValue(0);
  const gy = motionValue(0);
  const po = motionValue(0);
  const stageW = motionValue(0);
  // Pulling the panel down moves the cover and the info with the pointer, shrinks them a little,
  // and fades the backdrop and the chrome out.
  const pull = transformValue(() => Math.max(0, gy.get()));
  const coverScale = mapValue(gy, [0, 360], [1, 0.66]);
  const infoScale = mapValue(gy, [0, 360], [1, 0.92]);
  const fade = mapValue(gy, [0, 320], [1, 0.1]);
  const veil = transformValue(() => po.get() * fade.get());
  const prevX = transformValue(() => gx.get() - stageW.get() - SEAM);
  const nextX = transformValue(() => gx.get() + stageW.get() + SEAM);
  for (const fx of [
    styleEffect(t.cur, { x: gx }),
    styleEffect(t.dim, { y: pull, scale: coverScale }),
    styleEffect(t.info, { y: pull, scale: infoScale }),
    styleEffect(t.prev, { x: prevX }),
    styleEffect(t.next, { x: nextX }),
    styleEffect(t.bg, { opacity: veil }),
    ...t.fading.map((el) => styleEffect(el, { opacity: veil })),
  ]) {
    live.onDispose(fx);
  }
  live.onDispose(() => [gx, gy, po, stageW, pull, coverScale, infoScale, fade, veil, prevX, nextX].forEach((v) => v.destroy()));
  return { gx, gy, po, stageW, seam: () => stageW.get() + SEAM };
}
