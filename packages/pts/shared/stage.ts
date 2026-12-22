// Shared Pts stage: sized scene panes, caption, readout, controls and cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then its own
// `const space = stage.own(new CanvasSpace(stage.pane()).setup({...}))`, its players and form
// calls, `space.bindMouse().bindTouch().play()`, and `return stage.dispose`.
// Read shared/traps.md first, and add every trap you find to it. Showcases pass `fill: true`:
// the root fills the whole mount element and follows its resizes (see src/stage/fill.ts).
import type { MountContext } from '@/types.ts';
import { createChrome, createScene } from '@/stage/chrome.ts';
import { createFillFrame } from '@/stage/fill.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import { createOwnership } from '@/stage/ownership.ts';
import { createCell } from '@/stage/pane.ts';
import { boundControls, type BoundControls } from '@/ui/bound-controls.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

export interface StageOptions {
  /** Full-view scene height in CSS px (default 440). */
  height?: number;
  /** Full-view scene width cap in CSS px (default 760). */
  width?: number;
  /** Lay panes out side by side ('row', the default) or stacked ('column'). */
  direction?: 'row' | 'column';
  /** One line under the scene in the full view, such as "Move the pointer over the canvas". */
  hint?: string;
  /**
   * Showcases: the root fills the mount element (card or full view) and follows its resizes,
   * with no caption, readout, hint or control bar; the piece draws its own controls over the
   * panes. In the full view the root is focusable and takes touch drags (`touch-action: none`).
   */
  fill?: boolean;
}

export interface PaneOptions {
  /** A small tag in the pane's top-left corner, such as "canvas" or "svg". */
  label?: string;
  /** Flex weight against the other panes (default 1). */
  grow?: number;
  /** Make the pane an `<svg>` element instead of a `<div>` (for SVGSpace). */
  svg?: boolean;
}

/** Anything the stage can free: a Space (`dispose`) or a helper with `destroy`. */
export type Ownable = { dispose(): unknown } | { destroy(): unknown };

export interface Stage extends Lifecycle, BoundControls {
  /** The scene box. Spaces go in panes made with `pane()`; other DOM may go here directly. */
  root: HTMLDivElement;
  /** Scene size in CSS px: about 280×200 in a card; in fill mode it follows resizes. */
  readonly width: number;
  readonly height: number;
  /** Control bar under the scene, or null in a card and in fill mode. */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** A new sized container in the scene box: pass it to `new CanvasSpace(...)`. */
  pane(o?: PaneOptions & { svg?: false }): HTMLDivElement;
  pane(o: PaneOptions & { svg: true }): SVGSVGElement;
  /** Frees `thing` on cleanup (after every onDispose callback) and returns it. */
  own<T extends Ownable>(thing: T): T;
  /** Sets the plain-English line under the scene (a small overlay line in cards). */
  say(text: string): void;
  /** Sets the monospaced readout under the scene in the full view (cards have none). */
  info(text: string): void;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function free(thing: Ownable): void {
  if ('dispose' in thing) thing.dispose();
  else thing.destroy();
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'pts', parent: ctx.signal });

  if (opts.fill) return createFillStage(el, ctx, opts, life);

  const { root, width, height } = createScene(el, { preview, width: opts.width ?? 760, height: opts.height ?? 440 });
  root.style.display = 'flex';
  root.style.flexDirection = opts.direction ?? 'row';
  root.style.gap = `${preview ? 3 : 8}px`;
  const { box, bar, caption, say, info } = createChrome(el, root, {
    preview,
    caption: 'prose',
    panel: width,
    hint: opts.hint,
  });
  const { own } = createOwnership<Ownable>(life, free, () => box.remove());

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    ...boundControls(bar, life.signal),
    root,
    width,
    height,
    bar,
    preview,
    pane: paneMaker(root, preview, caption),
    own,
    say,
    info,
  };
}

/** Fill mode: the root fills `el`, with no caption, readout, hint or bar (see StageOptions.fill). */
function createFillStage(el: HTMLElement, ctx: MountContext, opts: StageOptions, life: Lifecycle): Stage {
  const { preview } = ctx;
  const root = document.createElement('div');
  root.style.cssText = `overflow:hidden;display:flex;flex-direction:${opts.direction ?? 'row'}`;
  const fill = createFillFrame(el, root);
  if (!preview) {
    // Keys reach a focused root only; a drag on the piece must never scroll the page.
    root.tabIndex = 0;
    root.style.touchAction = 'none';
    root.style.outline = 'none';
    root.addEventListener('pointerdown', () => root.focus({ preventScroll: true }), { signal: life.signal });
  }
  el.append(root);

  const { own } = createOwnership<Ownable>(life, free, () => {
    fill.release();
    root.remove();
  });
  fill.observe(() => {});

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    ...boundControls(null, life.signal),
    root,
    get width() {
      return fill.width;
    },
    get height() {
      return fill.height;
    },
    bar: null,
    preview,
    pane: paneMaker(root, true, null),
    own,
    say() {},
    info() {},
  };
}

/** Makes `pane()`: a cell in `root` holding the element a space is built on. */
function paneMaker(root: HTMLElement, flat: boolean, before: HTMLElement | null): Stage['pane'] {
  function pane(o: PaneOptions = {}): HTMLDivElement | SVGSVGElement {
    // CanvasSpace sizes its canvas to its container's box, so the cell is the sized flex
    // child and the space's container is an absolutely filled box inside it.
    const cell = createCell(root, { flat, before, label: o.label, grow: o.grow });
    const box = o.svg ? document.createElementNS(SVG_NS, 'svg') : document.createElement('div');
    box.setAttribute('style', 'position:absolute;inset:0;width:100%;height:100%;display:block');
    cell.prepend(box);
    return box;
  }
  return pane as Stage['pane'];
}
