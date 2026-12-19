// Showcase stage sizing: a clipped, painted frame that fills the mount element as it resizes
import { createFillFrame as fillRoot, type FillFrame as RootFrame } from '@/stage/fill.ts';

export interface FillFrame extends RootFrame {
  /** The div the view's canvas goes into: absolute, inset 0, clipped, painted `background`. */
  frame: HTMLDivElement;
}

/** The shared fill frame (src/stage/fill.ts) around a frame div of Paper.js's own. */
export function createFillFrame(el: HTMLElement, background: string): FillFrame {
  const frame = document.createElement('div');
  frame.style.cssText = `overflow:hidden;background:${background}`;
  // The same object, not a copy: observe() keeps its width and height current.
  const fill = Object.assign(fillRoot(el, frame), { frame });
  el.append(frame);
  return fill;
}
