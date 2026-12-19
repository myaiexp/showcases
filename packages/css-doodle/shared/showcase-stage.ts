// css-doodle showcase stage: a root filling the mount element, with layered doodles
//
// Reference examples use createStage (stage.ts): framed doodles, a caption, a control bar and a
// live editor. A showcase owns its whole mount element instead, so this stage has none of that
// chrome. The piece layers its doodles inside `stage.root`, draws its own controls over them
// (created only when `!stage.preview`) and lays out from `stage.width` / `stage.height`.
//
// Traps (add to this list):
// - Doodle code sizes itself `@grid: N / 100%` (or `NxM / 100%`): the layer fills the root.
//   A grid that should keep square cells works out its columns and rows from `stage.width` and
//   `stage.height` and is rewritten from `stage.onResize`.
// - Warnings are forwarded to console.warn, once per message, so `/dev/cards.html` reports
//   them; a piece that warns is not finished.
// - A card is a link, so clicks stop at the root in cards (the doodles' own handlers run first).
// - In the full view the root is focusable and takes touch drags (`touch-action: none`), so a
//   drag on the piece never scrolls the page. Key listeners go on `stage.root`, never document.
// - css-doodle sets `contain: content` on its host, which clips cells that a transform, scale
//   or rotation pushes past the host box. A layer whose cells overflow on purpose sets
//   `contain: none` (and `overflow: visible`) on the element.
// - css-doodle reads the pointer (`u_mouse`, `@ux`, `@udx`) from pointermove on the doodle
//   element itself: layers stacked above the input layer need `pointer-events: none`.
// - Typed text never goes into doodle code raw: quotes, `;`, braces, parens, `@` and `$` are
//   syntax there (an apostrophe once swallowed a whole crest). Put it in the DOM with
//   textContent, or reduce it to safe characters first (crest-forge's cleanName).
// - caxi's Chrome needs SwiftShader for @scene/@pattern/@shaders and the GPU addons:
//   CHROME_DEVTOOLS_AXI_CHROME_ARGS='--enable-unsafe-swiftshader --use-angle=swiftshader'.
import 'css-doodle';
import { createFillFrame } from '@/stage/fill.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import type { MountContext } from '@/types.ts';
import { dedent } from './stage.ts';
import type { CSSDoodle } from './types.ts';

export { dedent };
export { STOPPED } from '@/stage/lifecycle.ts';

export interface LayerOptions {
  /** Where to append the doodle: the root by default. */
  parent?: HTMLElement;
  /** Attributes to set before it connects, such as { seed: 'abc', 'click:update': '' }. */
  attrs?: Record<string, string>;
  /** Class names for the element, for the piece's own CSS. */
  className?: string;
  /** Stacking order among the root's layers (CSS z-index). */
  z?: number;
  /** Leave the element in normal flow instead of filling its parent. */
  inline?: boolean;
}

export interface ShowcaseStage extends Lifecycle {
  /** Fills the mount element. Layers and the piece's own controls go here. */
  root: HTMLDivElement;
  preview: boolean;
  /** Root size in CSS px; follows resizes. */
  readonly width: number;
  readonly height: number;
  /** Calls `fn(width, height)` after every resize of the mount element. */
  onResize(fn: (width: number, height: number) => void): void;
  /** Makes a `<css-doodle>` with `code` (dedented), filling its parent unless `inline`. */
  doodle(code: string, opts?: LayerOptions): CSSDoodle;
  /** Re-renders `doodle` with new code (a new seed unless one is fixed). */
  setCode(doodle: CSSDoodle, code: string): void;
  /**
   * Sends a synthetic `pointermove` to `target` every frame, at `path(seconds)` → [x, y] in
   * 0–1 of its box, so `u_mouse`, `@ux` and `@udx` move without a reader. In the full view it
   * stops for good at the first real pointer event on the root.
   */
  ghost(target: Element, path: (t: number) => readonly [number, number]): void;
}

export function createShowcaseStage(el: HTMLElement, ctx: MountContext): ShowcaseStage {
  const { preview } = ctx;
  const life = createLifecycle({
    label: 'css-doodle showcase',
    parent: ctx.signal,
    onError: (err, what) => console.error(`css-doodle showcase ${what} failed`, err),
  });
  const root = document.createElement('div');
  root.className = 'cd-show';
  root.style.cssText = 'overflow:hidden;isolation:isolate;font-family:var(--font)';
  const fill = createFillFrame(el, root);
  if (!preview) {
    root.tabIndex = 0;
    root.style.touchAction = 'none';
    root.style.outline = 'none';
    root.addEventListener('pointerdown', () => root.focus({ preventScroll: true }), { signal: life.signal });
  } else {
    root.addEventListener(
      'click',
      (e) => {
        e.preventDefault();
        e.stopPropagation();
      },
      { signal: life.signal },
    );
  }

  const seen = new Set<string>();
  root.addEventListener(
    'warn',
    (e) => {
      e.preventDefault();
      const { message } = (e as CustomEvent<{ message: string }>).detail;
      if (seen.has(message)) return;
      seen.add(message);
      console.warn(`css-doodle: ${message}`);
    },
    { signal: life.signal },
  );

  const resizers: ((w: number, h: number) => void)[] = [];
  fill.observe((w, h) => {
    for (const fn of resizers) {
      try {
        fn(w, h);
      } catch (err) {
        console.error('css-doodle showcase resize failed', err);
      }
    }
  });
  // Registered first, so it runs last: removing the root disconnects every doodle, which
  // stops its timers, animation loops and shader surfaces.
  life.onDispose(() => {
    fill.release();
    root.remove();
  });
  el.append(root);

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    preview,
    get width() {
      return fill.width;
    },
    get height() {
      return fill.height;
    },
    onResize(fn) {
      resizers.push(fn);
    },
    doodle(code, o = {}) {
      const d = document.createElement('css-doodle') as CSSDoodle;
      for (const [k, v] of Object.entries(o.attrs ?? {})) d.setAttribute(k, v);
      if (o.className) d.className = o.className;
      d.style.display = 'block';
      if (!o.inline) {
        d.style.position = 'absolute';
        d.style.inset = '0';
      }
      if (o.z !== undefined) d.style.zIndex = String(o.z);
      d.textContent = dedent(code);
      (o.parent ?? root).append(d);
      return d;
    },
    setCode(d, code) {
      d.update(dedent(code));
    },
    ghost(target, path) {
      let start: number | undefined;
      const stop = life.frame((now) => {
        start ??= now;
        const r = target.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const [x, y] = path((now - start) / 1000);
        target.dispatchEvent(
          new PointerEvent('pointermove', {
            bubbles: true,
            clientX: r.left + x * r.width,
            clientY: r.top + y * r.height,
          }),
        );
      });
      if (preview) return;
      const real = (e: Event): void => {
        if (e.isTrusted) stop();
      };
      for (const type of ['pointermove', 'pointerdown'] as const) {
        root.addEventListener(type, real, { signal: life.signal, capture: true });
      }
    },
  };
}
