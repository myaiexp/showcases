// A text line and a fake pointer dot drawn over the globe
import type { Cartesian2 } from 'cesium';
import type { Stage } from './stage.ts';

export interface Overlay {
  /** Replaces the text in the corner (newlines allowed). */
  text(s: string): void;
  /** Moves the dot to a canvas position, or hides it. */
  dot(at: Cartesian2 | undefined): void;
}

/** Cards have no pointer, so scripted picks show where they "point" with a ring; full views use it for read-outs. */
export function overlay(stage: Stage): Overlay {
  const pre = document.createElement('pre');
  pre.style.cssText =
    'position:absolute;left:8px;top:6px;margin:0;padding:4px 8px;font:12px/1.35 monospace;color:#e8eef5;background:rgba(10,16,24,.72);border-radius:4px;pointer-events:none;white-space:pre';
  const ring = document.createElement('div');
  ring.style.cssText =
    'position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;border:2px solid #ffd166;border-radius:50%;pointer-events:none;display:none';
  stage.container.append(pre, ring);
  return {
    text: (s) => (pre.textContent = s),
    dot(at) {
      ring.style.display = at ? 'block' : 'none';
      if (at) {
        ring.style.left = `${at.x}px`;
        ring.style.top = `${at.y}px`;
      }
    },
  };
}
