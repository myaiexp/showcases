// One press/move/release stream from textmode's mouse and touch events
import type { Textmodifier } from 'textmode.js';

export interface PointerPoint {
  /** Centred grid coordinates of the input grid (the topmost layer unless `t.inputGrid` says). */
  x: number;
  y: number;
  kind: 'mouse' | 'touch';
}

export interface PointerHandlers {
  down?: (p: PointerPoint) => void;
  /** While pressed; with `hover: true` also while the mouse moves unpressed. */
  move?: (p: PointerPoint, pressed: boolean) => void;
  up?: (p: PointerPoint) => void;
}

/**
 * textmode's touch handlers call preventDefault and mute mouse events for 600 ms after a touch,
 * so a touch never reaches mousePressed or mouseDragged. This registers both families and
 * follows only the first finger. Gestures (tap, swipe, pinch…) stay the piece's own to register.
 */
export function onPointer(t: Textmodifier, h: PointerHandlers, opts: { hover?: boolean } = {}): void {
  let finger: number | null = null;
  let pressed = false;
  const mouse = (pos: { x: number; y: number }): PointerPoint => ({ x: pos.x, y: pos.y, kind: 'mouse' });

  t.mousePressed((d) => {
    pressed = true;
    h.down?.(mouse(d.position));
  });
  t.mouseDragged((d) => h.move?.(mouse(d.position), true));
  if (opts.hover) t.mouseMoved((d) => h.move?.(mouse(d.position), false));
  t.mouseReleased((d) => {
    if (!pressed) return;
    pressed = false;
    h.up?.(mouse(d.position));
  });

  t.touchStarted((d) => {
    if (finger !== null) return;
    finger = d.touch.id;
    h.down?.({ x: d.touch.x, y: d.touch.y, kind: 'touch' });
  });
  t.touchMoved((d) => {
    const touch = d.touches.find((c) => c.id === finger);
    if (touch) h.move?.({ x: touch.x, y: touch.y, kind: 'touch' }, true);
  });
  const end = (d: { changedTouches: { id: number; x: number; y: number }[] }): void => {
    const touch = d.changedTouches.find((c) => c.id === finger);
    if (!touch) return;
    finger = null;
    h.up?.({ x: touch.x, y: touch.y, kind: 'touch' });
  };
  t.touchEnded(end);
  t.touchCancelled(end);
}
