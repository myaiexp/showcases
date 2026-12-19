// Showcase stage: a root that fills the mount element, resizing sketches with it
import type { Textmodifier } from 'textmode.js';
import type { MountContext } from '@/types.ts';
import type { Lifecycle } from '@/stage/lifecycle.ts';
import { createFillFrame } from '@/stage/fill.ts';
import { runGhost } from './ghost.ts';
import { onPointer } from './pointer.ts';
import type { Stage, StageSize } from './stage.ts';

/**
 * Fill mode (`createStage(el, ctx, { fill: true })`): no caption, hint or bar, so `say` does
 * nothing and the control factories return null; a showcase puts its own controls in `root`.
 */
export function createFillStage(el: HTMLElement, ctx: MountContext, life: Lifecycle): Stage {
  const { preview } = ctx;
  const root = document.createElement('div');
  root.style.cssText = 'overflow:hidden;background:#000';
  const fill = createFillFrame(el, root);
  if (!preview) {
    // Keys reach a focused root only (textmode's own key events are window-wide, so showcases
    // listen here). textmode sets touch-action: none on its canvas itself.
    root.tabIndex = 0;
    root.style.outline = 'none';
    root.addEventListener('pointerdown', () => root.focus({ preventScroll: true }), { signal: life.signal });
  }
  el.append(root);

  const size: StageSize = {
    get width() {
      return fill.width;
    },
    get height() {
      return fill.height;
    },
    pixelDensity: preview ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    frameRate: preview ? 30 : 60,
  };

  // Registered first, so it runs last: sketches are destroyed after every other cleanup.
  const sketches: Textmodifier[] = [];
  life.onDispose(() => {
    for (const t of sketches.splice(0).reverse()) {
      try {
        t.destroy();
      } catch (err) {
        console.error('textmode.js: destroy failed', err);
      }
    }
    fill.release();
    root.remove();
  });

  const resized: ((w: number, h: number) => void)[] = [];
  fill.observe((w, h) => {
    for (const t of sketches) {
      t.resizeCanvas(w, h);
      pin(t, w, h);
    }
    for (const fn of resized) fn(w, h);
  });

  const none = (): null => null;
  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    bar: null,
    preview,
    size,
    own(t) {
      pin(t, fill.width, fill.height);
      root.append(t.canvas);
      if (life.disposed) t.destroy();
      else sketches.push(t);
      return t;
    },
    ghost(t, o) {
      if (preview) runGhost(life, root, t, o);
    },
    pointer: onPointer,
    fontSize: (px) => Math.round(px * size.pixelDensity),
    onResize(fn) {
      resized.push(fn);
    },
    say() {},
    button: none,
    slider: none,
    toggle: none,
    select: none,
    color: none,
    text: none,
  };
}

/** Keeps the canvas's CSS box at the stage's logical size, whatever the backing density. */
function pin(t: Textmodifier, w: number, h: number): void {
  const s = t.canvas.style;
  s.display = 'block';
  s.width = `${w}px`;
  s.height = `${h}px`;
}
