// Shared Pts stage: sized scene panes, caption, readout, controls and cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then its own
// `const space = stage.own(new CanvasSpace(stage.pane()).setup({...}))`, its players and form
// calls, `space.bindMouse().bindTouch().play()`, and `return stage.dispose`.
// Read shared/traps.md first, and add every trap you find to it. Showcases pass `fill: true`:
// the root fills the whole mount element and follows its resizes (see src/stage/fill.ts).
import type { MountContext } from '@/types.ts';
import { createFillFrame } from '@/stage/fill.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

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

export interface Stage extends Lifecycle {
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
  button(label: string, o: Opts<controls.ButtonOptions>): HTMLButtonElement | null;
  slider(label: string, o: Opts<controls.SliderOptions>): controls.Control<number, HTMLInputElement> | null;
  toggle(label: string, o: Opts<controls.ToggleOptions>): controls.Control<boolean, HTMLInputElement> | null;
  select<T>(label: string, o: Opts<controls.SelectOptions<T>>): controls.Control<T, HTMLSelectElement> | null;
  text(label: string, o: Opts<controls.TextOptions>): controls.Control<string, HTMLInputElement> | null;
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

  const avail = el.clientWidth || (preview ? 280 : 760);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 760));
  const height = preview ? 200 : (opts.height ?? 440);

  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  const root = document.createElement('div');
  root.style.cssText = `position:relative;width:${width}px;height:${height}px;flex:none;overflow:hidden;
    display:flex;flex-direction:${opts.direction ?? 'row'};gap:${preview ? 3 : 8}px;
    border-radius:${preview ? 0 : 8}px`;
  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;right:6px;bottom:4px;z-index:40;font:11px/1.3 ui-monospace,monospace;color:#f4f1e8;pointer-events:none;text-shadow:0 0 3px #000,0 0 3px #000,0 0 2px #000'
    : 'font-size:14px;line-height:1.45;color:var(--fg-1);text-align:center;max-width:760px;min-height:1.45em';
  wrap.append(root);
  if (preview) root.append(caption);
  else wrap.append(caption);

  let panel: HTMLPreElement | null = null;
  if (!preview) {
    panel = document.createElement('pre');
    panel.style.cssText = `margin:0;padding:8px 12px;max-width:${width}px;width:100%;box-sizing:border-box;
      max-height:220px;overflow:auto;font:12px/1.5 ui-monospace,monospace;color:var(--fg-2);
      background:var(--bg-surface);border-radius:6px;white-space:pre-wrap;overflow-wrap:anywhere;display:none`;
    wrap.append(panel);
  }
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:760px';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:760px';
    wrap.append(bar);
  }
  el.append(wrap);

  const owned = ownership(life, () => wrap.remove());
  const signal = life.signal;
  const pane = paneMaker(root, preview, () => (caption.parentElement === root ? caption : null));

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    width,
    height,
    bar,
    preview,
    pane,
    own: owned,
    say(text) {
      caption.textContent = text;
    },
    info(text) {
      if (!panel) return;
      panel.textContent = text;
      panel.style.display = text ? 'block' : 'none';
    },
    button: (label, o) => (bar ? controls.button(bar, { ...o, label, signal }) : null),
    slider: (label, o) => (bar ? controls.slider(bar, { ...o, label, signal }) : null),
    toggle: (label, o) => (bar ? controls.toggle(bar, { ...o, label, signal }) : null),
    select: (label, o) => (bar ? controls.select(bar, { ...o, label, signal }) : null),
    text: (label, o) => (bar ? controls.text(bar, { ...o, label, signal }) : null),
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

  const own = ownership(life, () => {
    fill.release();
    root.remove();
  });
  fill.observe(() => {});
  const none = (): null => null;

  return {
    ...life,
    get disposed() {
      return life.disposed;
    },
    root,
    get width() {
      return fill.width;
    },
    get height() {
      return fill.height;
    },
    bar: null,
    preview,
    pane: paneMaker(root, true, () => null),
    own,
    say() {},
    info() {},
    button: none,
    slider: none,
    toggle: none,
    select: none,
    text: none,
  };
}

/**
 * The stage's `own`: frees each owned thing on dispose, newest first, then runs `after`.
 * Registered before any other cleanup, so it runs last.
 */
function ownership(life: Lifecycle, after: () => void): Stage['own'] {
  const owned: Ownable[] = [];
  life.onDispose(() => {
    for (const thing of owned.splice(0).reverse()) {
      try {
        free(thing);
      } catch (err) {
        console.error('pts: cleanup failed', err);
      }
    }
    after();
  });
  return (thing) => {
    if (life.disposed) free(thing);
    else owned.push(thing);
    return thing;
  };
}

/** Makes `pane()`: a sized flex cell in `root`, inserted before `before()`. `flat` drops the radius. */
function paneMaker(root: HTMLElement, flat: boolean, before: () => Node | null): Stage['pane'] {
  function pane(o: PaneOptions = {}): HTMLDivElement | SVGSVGElement {
    // CanvasSpace sizes its canvas to its container's box, so the pane is the sized flex
    // child and the space's container is an absolutely filled box inside it.
    const cell = document.createElement('div');
    cell.style.cssText = `position:relative;flex:${o.grow ?? 1} 1 0;min-width:0;min-height:0;
      border-radius:${flat ? 0 : 6}px;overflow:hidden`;
    const box = o.svg ? document.createElementNS(SVG_NS, 'svg') : document.createElement('div');
    box.setAttribute('style', 'position:absolute;inset:0;width:100%;height:100%;display:block');
    cell.append(box);
    if (o.label) {
      const tag = document.createElement('div');
      tag.textContent = o.label;
      tag.style.cssText = `position:absolute;left:6px;top:5px;z-index:30;pointer-events:none;
        font:${flat ? 10 : 11}px/1.3 ui-monospace,monospace;padding:1px 6px;border-radius:4px;
        color:#f4f1e8;background:rgba(0,0,0,0.55)`;
      cell.append(tag);
    }
    root.insertBefore(cell, before());
    return box;
  }
  return pane as Stage['pane'];
}
