// Shared A5 stage: scene box, caption, info panel, controls, lifecycle, cleanup
//
// Every example: `const stage = createStage(el, ctx)`, then a map from shared/map.ts
// (`createMap(stage, {...})`) or its own DOM in `stage.root`, its A5 calls, and `return stage.dispose`.
// Read shared/traps.md first, and add every trap you find to it.
import type { MountContext } from '@/types.ts';
import { createLifecycle, type Lifecycle } from '@/stage/lifecycle.ts';
import * as controls from '@/ui/controls.ts';

export { STOPPED } from '@/stage/lifecycle.ts';

type Omitted = 'label' | 'signal';
type Opts<O> = Omit<O, Omitted>;

export interface StageOptions {
  /** Full-view scene height in CSS px (default 440). */
  height?: number;
  /** Full-view scene width cap in CSS px (default 720). */
  width?: number;
  /** One line under the scene in the full view, such as "Click the map to index a point". */
  hint?: string;
}

export interface Stage extends Lifecycle {
  /** The scene box (a map canvas, or the example's own DOM). */
  root: HTMLDivElement;
  /** Scene size in CSS px: about 280×200 in a card. */
  width: number;
  height: number;
  /** Control bar under the scene, or null in a card (cards have no controls). */
  bar: HTMLDivElement | null;
  preview: boolean;
  /** Frees `thing` on cleanup (after every onDispose callback) and returns it. */
  own<T extends { destroy(): void }>(thing: T): T;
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

export function createStage(el: HTMLElement, ctx: MountContext, opts: StageOptions = {}): Stage {
  const { preview } = ctx;
  const life = createLifecycle({ label: 'a5-js', parent: ctx.signal });

  const avail = el.clientWidth || (preview ? 280 : 720);
  const width = Math.floor(preview ? avail : Math.min(avail, opts.width ?? 720));
  const height = preview ? 200 : (opts.height ?? 440);

  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;width:100%';
  const root = document.createElement('div');
  root.style.cssText = `position:relative;width:${width}px;height:${height}px;flex:none;overflow:hidden;
    background:#0b1220;border-radius:${preview ? 0 : 8}px`;
  const caption = document.createElement('div');
  caption.style.cssText = preview
    ? 'position:absolute;left:6px;right:6px;bottom:4px;font:11px/1.3 ui-monospace,monospace;color:#e5e9f0;pointer-events:none;text-shadow:0 0 3px #000,0 0 3px #000,0 0 2px #000'
    : 'font-size:14px;line-height:1.45;color:var(--fg-1);text-align:center;max-width:720px;min-height:1.45em';
  wrap.append(root);
  if (preview) root.append(caption);
  else wrap.append(caption);

  let panel: HTMLPreElement | null = null;
  if (!preview) {
    panel = document.createElement('pre');
    panel.style.cssText = `margin:0;padding:8px 12px;max-width:${width}px;width:100%;box-sizing:border-box;
      font:12px/1.5 ui-monospace,monospace;color:var(--fg-2);background:var(--bg-surface);border-radius:6px;
      white-space:pre-wrap;overflow-wrap:anywhere;display:none`;
    wrap.append(panel);
  }
  if (!preview && opts.hint) {
    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:13px;color:var(--fg-3);text-align:center;max-width:720px';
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
  const owned: { destroy(): void }[] = [];
  life.onDispose(() => {
    for (const thing of owned.splice(0).reverse()) {
      try {
        thing.destroy();
      } catch (err) {
        console.error('a5-js: cleanup failed', err);
      }
    }
    wrap.remove();
  });
  const signal = life.signal;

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
    own(thing) {
      if (life.disposed) thing.destroy();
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
  };
}
