// Shared Tegaki stage: sized writing panes, caption, readout, controls and cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then its own
// `const engine = stage.own(new TegakiEngine(stage.pane(), { text, font, time, ... }))`,
// its font size on the pane, and `return stage.dispose`.
// Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';
import './setup.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

export interface StageOptions {
  /** Full-view scene height in CSS px (default 400). */
  height?: number;
  /** Full-view scene width cap in CSS px (default 760). */
  width?: number;
  /** Lay panes out side by side ('row', the default) or stacked ('column'). */
  direction?: 'row' | 'column';
  /** One line under the scene in the full view, such as "Drag the slider to scrub". */
  hint?: string;
}

export interface PaneOptions {
  /** A small tag in the pane's top-left corner, such as "pressure 0". */
  label?: string;
  /** Flex weight against the other panes (default 1). */
  grow?: number;
  /** Light paper with dark ink instead of the dark slate with light ink. */
  paper?: boolean;
  /** Where the writing sits vertically in the pane (default 'center'). */
  align?: 'start' | 'center' | 'end';
}

/** Anything the stage can free: an engine (`destroy`) or an element it should remove. */
export type Ownable = { destroy(): unknown } | Element;

export interface Stage extends Lifecycle {
  /** The scene box. Engines go in panes made with `pane()`. */
  root: HTMLDivElement;
  /** Scene size in CSS px: about 280×200 in a card. */
  width: number;
  height: number;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /**
   * A new writing pane in the scene: a full-width block with the pane's ink colour. Pass it to
   * `new TegakiEngine(...)` and set its `style.fontSize`. The pane's padding keeps ink off the edges.
   */
  pane(o?: PaneOptions): HTMLDivElement;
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
  color(label: string, o: Opts<controls.ColorOptions>): controls.Control<string, HTMLInputElement> | null;
}

/** Pane palettes: the ink colour is the pane's CSS `color`, which Tegaki reads. */
export const SLATE = { bg: '#161a22', ink: '#f2ead7' } as const;
export const PAPER = { bg: '#f5efe1', ink: '#1f2a44' } as const;

function free(thing: Ownable): void {
  if (thing instanceof Element) thing.remove();
  else thing.destroy();
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'tegaki', parent: ctx.signal });

  const avail = el.clientWidth || (preview ? 280 : 760);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 760));
  const height = preview ? 200 : (opts.height ?? 400);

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
      max-height:240px;overflow:auto;font:12px/1.5 ui-monospace,monospace;color:var(--fg-2);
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

  // Registered first, so it runs last: owned things go after every other cleanup.
  const owned: Ownable[] = [];
  life.onDispose(() => {
    for (const thing of owned.splice(0).reverse()) {
      try {
        free(thing);
      } catch (err) {
        console.error('tegaki: cleanup failed', err);
      }
    }
    wrap.remove();
  });
  const signal = life.signal;

  function pane(o: PaneOptions = {}): HTMLDivElement {
    const palette = o.paper ? PAPER : SLATE;
    // The cell is the sized flex child and scrolls nothing: long text is the example's to fit.
    const cell = document.createElement('div');
    const justify = o.align === 'start' ? 'flex-start' : o.align === 'end' ? 'flex-end' : 'center';
    cell.style.cssText = `position:relative;flex:${o.grow ?? 1} 1 0;min-width:0;min-height:0;overflow:hidden;
      display:flex;flex-direction:column;justify-content:${justify};background:${palette.bg};
      border-radius:${preview ? 0 : 6}px`;
    // Tegaki reads font-size, line-height, colour and letter-spacing from its container.
    const box = document.createElement('div');
    box.style.cssText = `box-sizing:border-box;width:100%;padding:${preview ? '4px 10px' : '10px 22px'};
      color:${palette.ink};line-height:normal;font-size:${preview ? 34 : 64}px`;
    cell.append(box);
    if (o.label) {
      const tag = document.createElement('div');
      tag.textContent = o.label;
      tag.style.cssText = `position:absolute;left:6px;top:5px;z-index:30;pointer-events:none;
        font:${preview ? 10 : 11}px/1.3 ui-monospace,monospace;padding:1px 6px;border-radius:4px;
        color:#f4f1e8;background:rgba(0,0,0,0.55)`;
      cell.append(tag);
    }
    root.insertBefore(cell, caption.parentElement === root ? caption : null);
    return box;
  }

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
    own(thing) {
      if (life.disposed) free(thing);
      else owned.push(thing);
      return thing;
    },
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
    color: (label, o) => (bar ? controls.color(bar, { ...o, label, signal }) : null),
  };
}
