// Shared Univer stage: sized editor panes, caption, readout, controls and cleanup
//
// Every example is `export default univerExample(import.meta.url, async (stage) => {…})`
// (shared/example.ts) and writes its own
// `const { univerAPI } = stage.own(createUniver({ …, presets: [UniverSheetsCorePreset({ container: stage.pane(), … })] }))`.
// Read shared/traps.md first, and add every trap you find to it.
import type { FUniver } from '@univerjs/presets';
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';
import './setup.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

export interface StageOptions {
  /** Full-view scene height in CSS px (default 460). */
  height?: number;
  /** Full-view scene width cap in CSS px (default 900). */
  width?: number;
  /** Lay panes out side by side ('row', the default) or stacked ('column'). */
  direction?: 'row' | 'column';
  /** One line under the scene in the full view, such as "Type a number into B2". */
  hint?: string;
}

export interface PaneOptions {
  /** A small tag in the pane's top-right corner, such as "Docs". */
  label?: string;
  /** Flex weight against the other panes (default 1). */
  grow?: number;
}

/**
 * What the stage can free: what `createUniver` returns (its `univer` is disposed), anything
 * with `dispose()` (a Univer instance, a Facade disposable), or an element it should remove.
 */
export type Ownable = { univer: { dispose(): void } } | { dispose(): unknown } | Element;

export interface Stage extends Lifecycle {
  /** The scene box. Editors go in panes made with `pane()`. */
  root: HTMLDivElement;
  /** Scene size in CSS px: about 280×200 in a card. */
  width: number;
  height: number;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** A new sized container in the scene for one Univer editor (`container: stage.pane()`). */
  pane(o?: PaneOptions): HTMLDivElement;
  /** Frees `thing` on cleanup (after every onDispose callback) and returns it. */
  own<T extends Ownable>(thing: T): T;
  /**
   * Resolves once Univer reaches the Rendered lifecycle stage (at once if it already has).
   * Calls that need the rendered UI (header sizes, scrolling, popups, selections) go after it.
   * Never resolves when the stage is disposed first.
   */
  rendered(univerAPI: FUniver): Promise<void>;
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

function free(thing: Ownable): void {
  if (thing instanceof Element) thing.remove();
  else if ('univer' in thing) thing.univer.dispose();
  else thing.dispose();
}

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'univer', parent: ctx.signal });

  const avail = el.clientWidth || (preview ? 280 : 900);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 900));
  const height = preview ? 200 : (opts.height ?? 460);

  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  const root = document.createElement('div');
  root.style.cssText = `position:relative;width:${width}px;height:${height}px;flex:none;overflow:hidden;
    display:flex;flex-direction:${opts.direction ?? 'row'};gap:${preview ? 2 : 8}px;
    border-radius:${preview ? 0 : 8}px;background:#14161b`;
  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;right:6px;bottom:4px;z-index:40;font:11px/1.3 ui-monospace,monospace;color:#f4f1e8;pointer-events:none;text-shadow:0 0 3px #000,0 0 3px #000,0 0 2px #000'
    : 'font-size:14px;line-height:1.45;color:var(--fg-1);text-align:center;max-width:900px;min-height:1.45em';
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
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:900px';
    hint.textContent = opts.hint;
    wrap.append(hint);
  }
  const bar = preview ? null : document.createElement('div');
  if (bar) {
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;max-width:900px';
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
        console.error('univer: cleanup failed', err);
      }
    }
    wrap.remove();
  });
  const signal = life.signal;

  function pane(o: PaneOptions = {}): HTMLDivElement {
    // Univer fills its container, so the container needs a definite size: a flex cell.
    const cell = document.createElement('div');
    cell.style.cssText = `position:relative;flex:${o.grow ?? 1} 1 0;min-width:0;min-height:0;overflow:hidden;
      display:flex;border-radius:${preview ? 0 : 6}px`;
    const box = document.createElement('div');
    box.style.cssText = 'position:relative;flex:1 1 auto;min-width:0;min-height:0;height:100%';
    cell.append(box);
    if (o.label) {
      const tag = document.createElement('div');
      tag.textContent = o.label;
      tag.style.cssText = `position:absolute;right:6px;top:5px;z-index:30;pointer-events:none;
        font:${preview ? 10 : 11}px/1.3 ui-monospace,monospace;padding:1px 6px;border-radius:4px;
        color:#f4f1e8;background:rgba(0,0,0,0.6)`;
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
    rendered(univerAPI) {
      const { Rendered } = univerAPI.Enum.LifecycleStages;
      if (univerAPI.getCurrentLifecycleStage() >= Rendered) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const sub = univerAPI.addEvent(univerAPI.Event.LifeCycleChanged, ({ stage: now }) => {
          if (now < Rendered) return;
          sub.dispose();
          if (!life.disposed) resolve();
        });
        life.onDispose(() => sub.dispose());
      });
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
