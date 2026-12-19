// Scripted mouse for cards: moves, clicks or drags over a sketch's canvas
import type { Textmodifier } from 'textmode.js';
import type { Lifecycle } from '@/stage/lifecycle.ts';

/** A point on the canvas as fractions of its width and height (0..1). */
export type GhostPath = (seconds: number) => [number, number];

export interface GhostOptions {
  /** Where the scripted mouse is at each moment (default: a slow figure of eight). */
  path?: GhostPath;
  /** Click (mousedown, mouseup, click) every `ms` at the current spot; 0 = never (default). */
  clickEvery?: number;
  /** Hold the button down while moving, so mouseDragged fires (default false). */
  drag?: boolean;
}

const figureEight: GhostPath = (s) => [0.5 + 0.36 * Math.sin(s * 0.9), 0.5 + 0.3 * Math.sin(s * 1.8)];

/** Starts a ghost on `t`'s canvas, drawing its dot in `root`; everything stops with `life`. */
export function runGhost(life: Lifecycle, root: HTMLElement, t: Textmodifier, o: GhostOptions = {}): void {
  const path = o.path ?? figureEight;
  const canvas = t.canvas;
  const dot = document.createElement('div');
  dot.style.cssText =
    'position:absolute;z-index:30;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff;opacity:.7;pointer-events:none;box-shadow:0 0 6px #fff';
  root.append(dot);
  let x = 0;
  let y = 0;
  // Non-bubbling, sent to the canvas only: textmode listens there for mouse input, and other
  // cards' sketches (and the window) never see these.
  const send = (type: string, buttons = 0): void => {
    const r = canvas.getBoundingClientRect();
    canvas.dispatchEvent(new MouseEvent(type, { clientX: r.left + x, clientY: r.top + y, buttons, bubbles: false }));
  };
  const start = performance.now();
  if (o.drag) life.after(50, () => send('mousedown', 1));
  life.frame((now) => {
    const [fx, fy] = path((now - start) / 1000);
    x = fx * canvas.clientWidth;
    y = fy * canvas.clientHeight;
    dot.style.left = `${canvas.offsetLeft + x}px`;
    dot.style.top = `${canvas.offsetTop + y}px`;
    send('mousemove', o.drag ? 1 : 0);
  });
  if (o.clickEvery) {
    life.every(o.clickEvery, () => {
      send('mousedown', 1);
      send('mouseup');
      send('click');
      dot.animate([{ transform: 'scale(2.6)' }, { transform: 'scale(1)' }], 260);
    });
  }
}
